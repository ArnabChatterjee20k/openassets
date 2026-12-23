// Appwrite-backed search + lookup used by the MCP tools.
import { Client, Embeddings, EmbeddingModel, Query, VectorsDB } from 'node-appwrite';
import { createHash } from 'node:crypto';
import { fuse, queryTerms } from './hybrid.js';

/** Cosine distance above which a hit is considered unrelated and dropped. */
// Measured on the live index: on-topic hits sit at ≤0.36, unrelated queries at ≥0.42.
const MAX_DISTANCE = Number(process.env.MAX_DISTANCE ?? 0.4);
/** Small boost per query word that exactly matches a tag or the kind. */
const TAG_BONUS = 0.02;
/** Most ids per `equal('$id', …)` filter: 100 × 35 chars stays under the 4096-char query cap. */
const MAX_ID_FILTER = 100;

export const docId = (assetId) => createHash('sha1').update(assetId).digest('hex').slice(0, 32);

export function createBackend({ endpoint, projectId, apiKey, databaseId, collectionId, siteUrl, sourceBase }) {
  const client = new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey);
  const vdb = new VectorsDB(client);
  const embeddings = new Embeddings(client);
  const site = siteUrl.replace(/\/?$/, '/');
  const editorUrl = (id) => `${site}#/asset/${id}`;

  const shape = (m) => ({
    id: m.id,
    name: m.name,
    kind: m.kind,
    ...(m.category ? { category: m.category } : {}),
    description: m.description,
    tags: m.tags,
    kit: { date: m.date, theme: m.theme, palette: m.palette },
    fields: m.fields,
    variants: m.variants,
    ...(m.video ? { video: m.video } : {}),
    ...(m.scene ? { scene: m.scene } : {}),
    ...(m.widget ? { widget: m.widget } : {}),
    editor_url: editorUrl(m.id),
  });

  async function search({ query, kind, since, limit }) {
    const emb = await embeddings.createTextEmbeddings({
      texts: [`search_query: ${query}`],
      model: EmbeddingModel.Nomicembedtext,
    });
    const e = emb.embeddings[0];
    if (e.error) throw new Error(`embedding failed: ${e.error}`);
    const queries = [Query.vectorCosine('embeddings', e.embedding), Query.select(['$id', 'metadata']), Query.limit(limit * 2)];
    if (kind) queries.push(Query.equal('metadata.kind', kind));
    if (since) queries.push(Query.greaterThanEqual('metadata.date', since));
    const res = await vdb.createQuery({ databaseId, collectionId, queries, total: false });

    const words = new Set(query.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2));
    const ranked = res.documents
      .map((d) => {
        const m = d.metadata ?? {};
        const distance = Number(d.$distance ?? 1);
        const hits = [...(m.tags ?? []), m.kind].filter((t) => words.has(String(t).toLowerCase())).length;
        return { m, distance, rank: distance - Math.min(3, hits) * TAG_BONUS };
      })
      .sort((a, b) => a.rank - b.rank);
    const out = (rs, weak) =>
      rs.map((r) => ({ score: Math.round((1 - r.distance) * 1000) / 1000, ...(weak ? { weak_match: true } : {}), ...shape(r.m) }));
    const strong = ranked.filter((r) => r.distance <= MAX_DISTANCE).slice(0, limit);
    // Nothing relevant: hand back the closest few, flagged, so the caller can say "no good match".
    return strong.length ? out(strong, false) : out(ranked.slice(0, Math.min(3, limit)), true);
  }

  /**
   * Hybrid search for the site: vector similarity and exact metadata matches
   * run in parallel and are fused by rank. One side failing degrades to the
   * other; both failing throws. Returns ids + scores only (the site has the
   * rest locally).
   */
  async function hybridSearch({ query, kind, limit, ids, detail = false }) {
    const terms = queryTerms(query);
    // Gallery search: only these asset ids. Up to 100 go into the query as
    // 32-char doc ids (one query string is capped at 4096 chars); beyond that
    // fetch wider and filter afterwards.
    const only = ids ? new Set(ids) : null;
    if (only && !only.size) return { mode: 'hybrid', results: [] };
    const inDb = only && only.size <= MAX_ID_FILTER;
    const kindFilter = [
      ...(kind ? [Query.equal('metadata.kind', [kind])] : []),
      ...(inDb ? [Query.equal('$id', [...only].map(docId))] : []),
    ];
    const width = only && !inDb ? 200 : 100;
    const select = Query.select(['$id', 'metadata']);

    const vectorSide = async () => {
      const emb = await embeddings.createTextEmbeddings({ texts: [`search_query: ${query}`], model: EmbeddingModel.Nomicembedtext });
      const e = emb.embeddings[0];
      if (e.error) throw new Error(`embedding failed: ${e.error}`);
      const res = await vdb.createQuery({
        databaseId, collectionId, total: false,
        queries: [Query.vectorCosine('embeddings', e.embedding), ...kindFilter, select, Query.limit(only && !inDb ? width : Math.max(limit * 2, 24))],
      });
      return res.documents
        .map((d) => ({ m: d.metadata ?? {}, distance: Number(d.$distance ?? 1) }))
        .filter((h) => !only || only.has(h.m.id));
    };

    // `equal` is exact on scalars. `contains` on the tags array is a substring
    // match and only honours its first value, so: one value per contains, and
    // exactScore() later keeps only true tag hits ("rain" ≠ "training").
    const metaSide = async () => {
      if (!terms.tokens.length) return [];
      const res = await vdb.listDocuments({
        databaseId, collectionId, total: false,
        queries: [
          ...kindFilter,
          Query.or([
            Query.equal('metadata.slug', terms.slugs),
            Query.equal('metadata.category', terms.categories),
            ...terms.tagTerms.map((t) => Query.contains('metadata.tags', [t])),
          ]),
          select,
          Query.limit(width),
        ],
      });
      return res.documents.map((d) => ({ m: d.metadata ?? {} })).filter((d) => !only || only.has(d.m.id));
    };

    const [v, k] = await Promise.allSettled([vectorSide(), metaSide()]);
    if (v.status === 'rejected' && k.status === 'rejected') throw v.reason;
    const degraded = v.status === 'rejected' ? 'metadata-only' : k.status === 'rejected' ? 'vector-only' : undefined;
    const fused = fuse(v.value ?? [], k.value ?? [], terms, { maxDistance: MAX_DISTANCE, limit });
    const closest = fused.length > 0 && fused.every((r) => r.weak);
    return {
      mode: degraded ?? 'hybrid',
      // 'closest': nothing cleared the relevance bar; these are just the nearest few.
      match: closest ? 'closest' : 'strong',
      ...(degraded ? { error: String((v.reason ?? k.reason)?.message ?? 'search side failed') } : {}),
      results: fused.map((r) => ({
        id: r.m.id,
        score: Math.round(r.score * 10000) / 10000,
        ...(r.distance !== undefined ? { distance: r.distance } : {}),
        ...(r.exact ? { exact: r.exact } : {}),
        ...(r.weak ? { weak: true } : {}),
        ...(detail ? shape(r.m) : {}),
      })),
    };
  }

  /** Full details for these asset ids, in the given order (missing ones skipped). */
  async function describe(ids, { kind } = {}) {
    const byId = new Map();
    for (let i = 0; i < ids.length; i += MAX_ID_FILTER) {
      const chunk = ids.slice(i, i + MAX_ID_FILTER);
      const res = await vdb.listDocuments({
        databaseId, collectionId, total: false,
        queries: [
          Query.equal('$id', chunk.map(docId)),
          ...(kind ? [Query.equal('metadata.kind', [kind])] : []),
          Query.select(['$id', 'metadata']),
          Query.limit(MAX_ID_FILTER),
        ],
      });
      for (const d of res.documents) if (d.metadata?.id) byId.set(d.metadata.id, d.metadata);
    }
    return ids.filter((id) => byId.has(id)).map((id) => shape(byId.get(id)));
  }

  async function getAsset(id) {
    let doc;
    try {
      doc = await vdb.getDocument({ databaseId, collectionId, documentId: docId(id), queries: [Query.select(['$id', 'metadata'])] });
    } catch (e) {
      if (e?.code === 404) return null;
      throw e;
    }
    let source = null;
    const r = await fetch(`${sourceBase.replace(/\/?$/, '/')}drops/${id}/index.tsx`, { signal: AbortSignal.timeout(8000) });
    if (r.ok) source = await r.text();
    return { ...shape(doc.metadata), source_path: `drops/${id}/index.tsx`, source };
  }

  return { search, hybridSearch, describe, getAsset };
}

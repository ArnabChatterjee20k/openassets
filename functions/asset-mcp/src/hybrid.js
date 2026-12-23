// Pure ranking helpers for hybrid search: exact metadata matching plus
// reciprocal-rank fusion with the vector results. No I/O, so it's unit-tested.
//
// The vector side handles meaning ("cozy autumn banner"); the metadata side
// rewards exact hits on the asset's own vocabulary: tags, slug, category, kind.

const STOP = new Set(['a', 'an', 'and', 'the', 'for', 'of', 'to', 'in', 'on', 'with', 'my', 'me', 'some', 'that', 'this', 'asset', 'assets']);

const KIND_WORDS = {
  icon: 'icon', icons: 'icon', sticker: 'sticker', stickers: 'sticker', doodle: 'sticker',
  icon3d: 'icon3d', '3d': 'icon3d', card: 'card3d', cards: 'card3d', card3d: 'card3d',
  banner: 'banner', banners: 'banner', video: 'video', videos: 'video', scene: 'scene', scenes: 'scene',
  widget: 'widget', widgets: 'widget',
};

/** Lowercased search tokens: deduped, stop words dropped, at most 6. */
export const tokenize = (q) =>
  [...new Set(String(q).toLowerCase().split(/[^a-z0-9/]+/).filter((w) => w.length > 1 && !STOP.has(w)))].slice(0, 6);

/**
 * Exact-match terms for a query: single tokens, adjacent pairs (multi-word
 * tags like "landing page", categories like "thank-you"), and the whole
 * query as a slug. Only kinds named in the query go into `kinds`.
 */
export function queryTerms(q) {
  const tokens = tokenize(q);
  const pairs = tokens.slice(1).map((t, i) => `${tokens[i]} ${t}`);
  const kebab = (s) => s.replace(/\s+/g, '-');
  // Kind words ("banner", "sticker") are tagged on nearly every asset of that
  // kind, so on their own they only count as a kind bonus, never a tag/slug hit.
  const subject = tokens.filter((t) => !KIND_WORDS[t]);
  const slugs = [...new Set([tokens.join('-'), ...pairs.map(kebab), ...subject])].filter(Boolean);
  const kinds = [...new Set(tokens.map((t) => KIND_WORDS[t]).filter(Boolean))];
  return { tokens, tagTerms: [...pairs, ...subject], slugs, categories: [...subject, ...pairs.map(kebab)], kinds };
}

/**
 * Exact metadata score for one asset (0 = no exact hit). The DB query only
 * finds candidates; tag candidates come from a substring match, so this is
 * where "rain" stops matching a "training" tag.
 */
export function exactScore(m, terms) {
  if (!m) return 0;
  const tags = new Set((m.tags ?? []).map((t) => String(t).toLowerCase()));
  const slug = String(m.slug ?? '');
  let s = 0;
  if (terms.slugs[0] && slug === terms.slugs[0]) s += 4; // whole query is the asset's slug
  else if (terms.slugs.includes(slug)) s += 3;
  for (const t of terms.tagTerms) if (tags.has(t)) s += t.includes(' ') ? 3 : 2;
  if (m.category && terms.categories.includes(m.category)) s += 1.5;
  // Naming the kind only sharpens a real hit; on its own it matches every asset of that kind.
  if (s > 0 && terms.kinds.includes(m.kind)) s += 1;
  return s;
}

const RRF_K = 60;

/**
 * Fuse vector hits ({ m, distance }, best first) and metadata candidates
 * ({ m }) by reciprocal rank. Candidates without an exact hit are dropped.
 * Vector hits past `maxDistance` only survive when they also matched
 * exactly, so unrelated nearest neighbours don't pad the list.
 *
 * When that leaves nothing, the closest `fallbackLimit` vector hits come back
 * flagged `weak`. Distance can't tell "related" from "unrelated" past the
 * cutoff (gibberish lands about as close as a real but loose query), so the
 * caller gets the nearest few and can present them as closest matches
 * rather than an empty page.
 * Returns [{ m, score, distance?, exact?, weak? }] best first.
 */
export function fuse(vectorHits, metaDocs, terms, { maxDistance = 0.4, limit = 24, fallbackLimit = 6 } = {}) {
  const byId = new Map();
  const entry = (m) => {
    if (!byId.has(m.id)) byId.set(m.id, { m, score: 0 });
    return byId.get(m.id);
  };

  const exact = metaDocs
    .map((d) => ({ m: d.m, x: exactScore(d.m, terms) }))
    .filter((d) => d.x > 0)
    .sort((a, b) => b.x - a.x);
  exact.forEach((d, i) => {
    const e = entry(d.m);
    e.exact = d.x;
    e.score += 1 / (RRF_K + i + 1) + Math.min(d.x, 8) * 0.001;
  });

  vectorHits.forEach((h, i) => {
    if (h.distance > maxDistance && !byId.has(h.m.id)) return;
    const e = entry(h.m);
    e.distance = Math.round(h.distance * 1000) / 1000;
    e.score += 1 / (RRF_K + i + 1);
  });

  if (!byId.size) {
    return vectorHits.slice(0, Math.min(fallbackLimit, limit)).map((h, i) => ({
      m: h.m,
      score: 1 / (RRF_K + i + 1),
      distance: Math.round(h.distance * 1000) / 1000,
      weak: true,
    }));
  }

  return [...byId.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

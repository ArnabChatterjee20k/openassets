// Plain JSON search endpoint for the site: GET /search?q=&kind=&limit=
// Transport-agnostic like mcp.js: takes the query params, returns { status, body, headers }.
import { normalizeKind, KINDS } from './mcp.js';

export const MAX_QUERY = 200;
export const MAX_LIMIT = 48;

const bad = (message) => ({ status: 400, body: { error: message }, headers: {} });

export async function handleSearch(params, deps) {
  const query = String(params.q ?? '').trim().replace(/\s+/g, ' ');
  if (!query) return bad('`q` is required.');
  if (query.length > MAX_QUERY) return bad(`\`q\` is too long (max ${MAX_QUERY} chars).`);
  let kind;
  if (params.kind && params.kind !== 'all') {
    kind = normalizeKind(params.kind);
    if (!kind) return bad(`Unknown kind "${params.kind}". Use one of: ${KINDS.join(', ')}.`);
  }
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(params.limit ?? 24, 10) || 24));

  try {
    const out = await deps.hybridSearch({ query, kind, limit });
    // Same query → same answer until the next drop is indexed; let browsers/proxies reuse it.
    return { status: 200, body: { query, ...(kind ? { kind } : {}), ...out }, headers: { 'Cache-Control': 'public, max-age=300' } };
  } catch (e) {
    deps.logError?.(e);
    return { status: 502, body: { error: 'Search backend unavailable.' }, headers: { 'Cache-Control': 'no-store' } };
  }
}

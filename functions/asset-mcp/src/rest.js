// Plain JSON endpoints for the site. Transport-agnostic like mcp.js: each
// takes parsed input plus deps and returns { status, body, headers }.
//
//   GET  /search?q=&kind=&limit=[&scope=gallery]   (gallery needs the user's JWT)
//   POST /tokens { name }                          (user's JWT; mints a personal MCP token)
import { normalizeKind, KINDS } from './mcp.js';

export const MAX_QUERY = 200;
export const MAX_LIMIT = 48;

const json = (status, body, headers = {}) => ({ status, body, headers });
const bad = (message) => json(400, { error: message });
const NEEDS_LOGIN = json(401, { error: 'Sign in to use your gallery.' }, { 'Cache-Control': 'no-store' });

/**
 * Query-string value as text. The Appwrite runtime hands `req.query` over
 * still URL-encoded ("rain%20cloud", "rain+cloud"), so decode it here. A
 * value that is already decoded, or isn't valid encoding, is used as is.
 */
export function queryValue(v) {
  if (v === undefined || v === null) return undefined;
  const s = String(Array.isArray(v) ? v[0] : v).replace(/\+/g, ' ');
  if (!/%[0-9a-f]{2}/i.test(s)) return s;
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

export async function handleSearch(raw, deps) {
  const params = Object.fromEntries(Object.entries(raw ?? {}).map(([k, v]) => [k, queryValue(v)]));
  const query = String(params.q ?? '').trim().replace(/\s+/g, ' ');
  if (!query) return bad('`q` is required.');
  if (query.length > MAX_QUERY) return bad(`\`q\` is too long (max ${MAX_QUERY} chars).`);
  let kind;
  if (params.kind && params.kind !== 'all') {
    kind = normalizeKind(params.kind);
    if (!kind) return bad(`Unknown kind "${params.kind}". Use one of: ${KINDS.join(', ')}.`);
  }
  const limit = Math.min(MAX_LIMIT, Math.max(1, Number.parseInt(params.limit ?? 24, 10) || 24));
  const gallery = params.scope === 'gallery';
  if (params.scope && !gallery) return bad('`scope` must be "gallery" when given.');

  try {
    let ids;
    if (gallery) {
      const user = await deps.siteUser();
      if (!user) return NEEDS_LOGIN;
      ids = await deps.savedIds(user.id);
    }
    const out = await deps.hybridSearch({ query, kind, limit, ids });
    // Public results are the same for everyone until the next drop is indexed; gallery results are private.
    const cache = gallery ? 'private, no-store' : 'public, max-age=300';
    return json(200, { query, ...(kind ? { kind } : {}), ...(gallery ? { scope: 'gallery' } : {}), ...out }, { 'Cache-Control': cache });
  } catch (e) {
    deps.logError?.(e);
    return json(502, { error: 'Search backend unavailable.' }, { 'Cache-Control': 'no-store' });
  }
}

export async function handleCreateToken(body, deps) {
  const name = String(body?.name ?? '').trim().replace(/\s+/g, ' ').slice(0, 64) || 'MCP client';
  try {
    const user = await deps.siteUser();
    if (!user) return NEEDS_LOGIN;
    const created = await deps.createToken(user.id, name);
    return json(201, created, { 'Cache-Control': 'no-store' });
  } catch (e) {
    if (e?.status === 409) return json(409, { error: e.message }, { 'Cache-Control': 'no-store' });
    deps.logError?.(e);
    return json(502, { error: 'Could not create a token.' }, { 'Cache-Control': 'no-store' });
  }
}

// Appwrite Function entrypoint: OpenAssets MCP server (Streamable HTTP, stateless).
// Connect with: claude mcp add --transport http openassets https://<function-domain>/
import { timingSafeEqual } from 'node:crypto';
import { handleMcp, SERVER_INFO } from './mcp.js';
import { createBackend } from './search.js';
import { handleCreateToken, handleSearch } from './rest.js';
import { bearer, createGallery, TOKEN_RE } from './gallery.js';

const env = (k, d) => process.env[k] || d;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID',
};

const tokenOk = (header, token) => {
  const got = Buffer.from(String(header ?? '').replace(/^Bearer\s+/i, ''));
  const want = Buffer.from(token);
  return got.length === want.length && timingSafeEqual(got, want);
};

const appwrite = (key) => ({
  endpoint: env('APPWRITE_FUNCTION_API_ENDPOINT', 'https://sgp.cloud.appwrite.io/v1'),
  projectId: env('APPWRITE_FUNCTION_PROJECT_ID'),
  apiKey: key || env('APPWRITE_API_KEY'),
});

/** Search backend + gallery, with who-is-asking resolvers for the site (JWT) and MCP (personal token). */
const deps = (req, error) => {
  const key = req.headers['x-appwrite-key'];
  const gallery = createGallery({ ...appwrite(key), databaseId: env('APPWRITE_GALLERY_DB_ID', 'openassets') });
  const auth = bearer(req.headers['authorization']);
  let mcpUser;
  return {
    ...backend(key),
    ...gallery,
    siteUser: () => gallery.userFromJwt(auth),
    mcpUser: () => (mcpUser ??= gallery.userFromToken(auth)),
    logError: (e) => error(String(e?.stack ?? e)),
  };
};

const backend = (key) =>
  createBackend({
    ...appwrite(key),
    databaseId: env('APPWRITE_VECTORS_DB_ID', '6b0916d1002167a51011'),
    collectionId: env('APPWRITE_VECTORS_COLLECTION_ID', 'assets'),
    siteUrl: env('SITE_URL', 'https://arnabchatterjee20k.github.io/openassets/'),
    sourceBase: env('SOURCE_BASE_URL', 'https://raw.githubusercontent.com/ArnabChatterjee20k/openassets/main/'),
  });

export default async ({ req, res, log, error }) => {
  if (req.method === 'OPTIONS') return res.text('', 204, CORS);

  const path = String(req.path ?? '/').replace(/\/+$/, '') || '/';

  // Site routes. Public search; gallery search and token minting check the user's JWT.
  if (req.method === 'GET' && path === '/search') {
    const out = await handleSearch(req.query ?? {}, deps(req, error));
    return res.json(out.body, out.status, { ...CORS, ...out.headers });
  }
  if (req.method === 'POST' && path === '/tokens') {
    let body = {};
    try {
      body = req.bodyJson ?? JSON.parse(req.bodyText || req.body || '{}');
    } catch {
      return res.json({ error: 'Invalid JSON body.' }, 400, CORS);
    }
    const out = await handleCreateToken(body, deps(req, error));
    return res.json(out.body, out.status, { ...CORS, ...out.headers });
  }

  // Optional server-wide gate (MCP_TOKEN). Personal tokens are checked per gallery tool instead.
  const token = env('MCP_TOKEN');
  if (token && !tokenOk(req.headers['authorization'], token) && !TOKEN_RE.test(bearer(req.headers['authorization']))) {
    return res.json({ jsonrpc: '2.0', id: null, error: { code: -32001, message: 'Unauthorized' } }, 401, CORS);
  }

  // Stateless server: no SSE stream to resume and no session to delete.
  if (req.method === 'GET') {
    if (String(req.headers['accept'] ?? '').includes('text/event-stream')) return res.text('', 405, { ...CORS, Allow: 'POST' });
    return res.json({ ...SERVER_INFO, transport: 'streamable-http', endpoint: 'POST /' }, 200, CORS);
  }
  if (req.method === 'DELETE') return res.text('', 405, { ...CORS, Allow: 'POST' });
  if (req.method !== 'POST') return res.text('', 405, { ...CORS, Allow: 'POST' });

  let body;
  try {
    body = req.bodyJson ?? JSON.parse(req.bodyText || req.body || '');
  } catch {
    return res.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400, CORS);
  }

  const out = await handleMcp(body, deps(req, error));
  if (out.status === 202) return res.text('', 202, CORS);
  return res.json(out.body, out.status, CORS);
};

// Galleries: each signed-in user's saved assets (TablesDB `saves`), and the
// personal tokens that let an MCP client read them (TablesDB `mcp_tokens`).
//
// Who is asking:
// - the site sends the user's Appwrite JWT (account.createJWT()), checked by
//   calling account.get() with it;
// - an MCP client sends a personal token `oa_…`; only its SHA-256 is stored.
import { Account, Client, ID, Permission, Query, Role, TablesDB } from 'node-appwrite';
import { createHash, randomBytes } from 'node:crypto';

export const TOKEN_RE = /^oa_[A-Za-z0-9_-]{32}$/;
export const MAX_TOKENS_PER_USER = 10;
const MAX_SAVES_READ = 2000;
const TOUCH_EVERY_MS = 60 * 60 * 1000;

export const hashToken = (token) => createHash('sha256').update(token).digest('hex');
export const newToken = () => `oa_${randomBytes(24).toString('base64url')}`;
export const bearer = (header) => String(header ?? '').replace(/^Bearer\s+/i, '').trim();

/**
 * A saves row only counts for `userId` if that user can read it. A client can
 * only grant permissions to itself, so this stops user A writing rows with
 * `userId: B` into B's gallery.
 */
export const ownsRow = (row, userId) => (row.$permissions ?? []).includes(`read("user:${userId}")`);

export function createGallery({ endpoint, projectId, apiKey, databaseId = 'openassets' }) {
  const admin = new TablesDB(new Client().setEndpoint(endpoint).setProject(projectId).setKey(apiKey));

  /** The Appwrite user behind a JWT, or null if it's missing, expired or forged. */
  async function userFromJwt(jwt) {
    if (!jwt || TOKEN_RE.test(jwt)) return null;
    try {
      const u = await new Account(new Client().setEndpoint(endpoint).setProject(projectId).setJWT(jwt)).get();
      return { id: u.$id, name: u.name, email: u.email };
    } catch {
      return null;
    }
  }

  /** The user behind a personal MCP token, or null. */
  async function userFromToken(token) {
    if (!TOKEN_RE.test(token ?? '')) return null;
    const res = await admin.listRows({
      databaseId,
      tableId: 'mcp_tokens',
      queries: [Query.equal('hash', [hashToken(token)]), Query.limit(1)],
      total: false,
    });
    const row = res.rows[0];
    if (!row) return null;
    // Best effort, at most hourly: "last used" shown on the site.
    if (!row.lastUsedAt || Date.now() - Date.parse(row.lastUsedAt) > TOUCH_EVERY_MS) {
      admin
        .updateRow({ databaseId, tableId: 'mcp_tokens', rowId: row.$id, data: { lastUsedAt: new Date().toISOString() } })
        .catch(() => {});
    }
    return { id: row.userId };
  }

  /** Asset ids in the user's gallery, newest save first. */
  async function savedIds(userId) {
    const out = [];
    let cursor;
    while (out.length < MAX_SAVES_READ) {
      const res = await admin.listRows({
        databaseId,
        tableId: 'saves',
        queries: [
          Query.equal('userId', [userId]),
          Query.orderDesc('$createdAt'),
          Query.limit(100),
          ...(cursor ? [Query.cursorAfter(cursor)] : []),
        ],
        total: false,
      });
      for (const r of res.rows) if (ownsRow(r, userId)) out.push(r.assetId);
      if (res.rows.length < 100) break;
      cursor = res.rows.at(-1).$id;
    }
    return [...new Set(out)];
  }

  /** Mint a token for the user. The plain token is returned once and never stored. */
  async function createToken(userId, name) {
    const existing = await admin.listRows({
      databaseId,
      tableId: 'mcp_tokens',
      queries: [Query.equal('userId', [userId]), Query.limit(MAX_TOKENS_PER_USER + 1)],
      total: false,
    });
    if (existing.rows.length >= MAX_TOKENS_PER_USER) {
      const err = new Error(`You already have ${MAX_TOKENS_PER_USER} tokens. Revoke one first.`);
      err.status = 409;
      throw err;
    }
    const token = newToken();
    const row = await admin.createRow({
      databaseId,
      tableId: 'mcp_tokens',
      rowId: ID.unique(),
      data: { userId, hash: hashToken(token), name, preview: token.slice(0, 10) },
      // The owner can list and revoke it from the site; only this function creates them.
      permissions: [Permission.read(Role.user(userId)), Permission.delete(Role.user(userId))],
    });
    return { id: row.$id, name, preview: row.preview, token };
  }

  return { userFromJwt, userFromToken, savedIds, createToken };
}

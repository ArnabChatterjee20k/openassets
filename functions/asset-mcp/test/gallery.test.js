import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bearer, hashToken, newToken, ownsRow, TOKEN_RE } from '../src/gallery.js';
import { handleMcp } from '../src/mcp.js';
import { handleCreateToken, handleSearch } from '../src/rest.js';

const SAVED = ['2026-10-29/stickers/rain-cloud', '2026-10-29/stickers/umbrella'];
const calls = [];
const base = {
  savedIds: async (uid) => (calls.push(['savedIds', uid]), SAVED),
  describe: async (ids, opts) => (calls.push(['describe', ids, opts]), ids.map((id) => ({ id }))),
  hybridSearch: async (a) => (calls.push(['hybrid', a]), { mode: 'hybrid', results: (a.ids ?? ['x']).slice(0, 1).map((id) => ({ id, score: 1 })) }),
  createToken: async (uid, name) => ({ id: 't1', name, preview: 'oa_abcdefg', token: 'oa_' + 'x'.repeat(32) }),
};
const signedIn = { ...base, siteUser: async () => ({ id: 'u1' }), mcpUser: async () => ({ id: 'u1' }) };
const signedOut = { ...base, siteUser: async () => null, mcpUser: async () => null };
const call = (deps, name, args) => handleMcp({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }, deps);

test('tokens: format, hashing, bearer parsing', () => {
  const t = newToken();
  assert.match(t, TOKEN_RE);
  assert.notEqual(newToken(), t);
  assert.equal(hashToken(t).length, 64);
  assert.notEqual(hashToken(t), t);
  assert.equal(bearer('Bearer  abc '), 'abc');
  assert.equal(bearer(undefined), '');
});

test('ownsRow: a row only counts for a user who can read it', () => {
  assert.ok(ownsRow({ $permissions: ['read("user:u1")', 'delete("user:u1")'] }, 'u1'));
  // Written by someone else with userId: u1: permissions name the writer, not u1.
  assert.ok(!ownsRow({ userId: 'u1', $permissions: ['read("user:evil")'] }, 'u1'));
  assert.ok(!ownsRow({}, 'u1'));
});

test('gallery MCP tools refuse without a personal token', async () => {
  for (const [name, args] of [['list_gallery', {}], ['search_gallery', { query: 'rain' }]]) {
    const r = await call(signedOut, name, args);
    assert.equal(r.body.result.isError, true, name);
    assert.match(r.body.result.content[0].text, /personal OpenAssets token/);
  }
});

test('list_gallery returns saved assets in order', async () => {
  const r = await call(signedIn, 'list_gallery', { kind: 'stickers' });
  const out = r.body.result.structuredContent;
  assert.equal(out.saved, 2);
  assert.deepEqual(out.results.map((x) => x.id), SAVED);
  assert.deepEqual(calls.findLast((c) => c[0] === 'describe')[2], { kind: 'sticker' });
});

test('search_gallery restricts hybrid search to saved ids, with details', async () => {
  const r = await call(signedIn, 'search_gallery', { query: ' rain ' });
  assert.equal(r.body.result.isError, undefined);
  const a = calls.findLast((c) => c[0] === 'hybrid')[1];
  assert.deepEqual(a.ids, SAVED);
  assert.equal(a.detail, true);
  assert.equal(a.query, 'rain');
  assert.equal((await call(signedIn, 'search_gallery', {})).body.result.isError, true);
});

test('public search_assets still works without a token', async () => {
  const deps = { ...signedOut, search: async () => [{ id: 'a', score: 0.9 }] };
  const r = await call(deps, 'search_assets', { query: 'rain' });
  assert.equal(r.body.result.isError, undefined);
});

test('GET /search?scope=gallery needs a signed-in user and passes saved ids', async () => {
  assert.equal((await handleSearch({ q: 'rain', scope: 'gallery' }, signedOut)).status, 401);
  const r = await handleSearch({ q: 'rain', scope: 'gallery' }, signedIn);
  assert.equal(r.status, 200);
  assert.equal(r.body.scope, 'gallery');
  assert.deepEqual(calls.findLast((c) => c[0] === 'hybrid')[1].ids, SAVED);
  assert.match(r.headers['Cache-Control'], /no-store/);
  assert.equal((await handleSearch({ q: 'rain', scope: 'nope' }, signedIn)).status, 400);
  // Public search never asks who you are.
  const pub = await handleSearch({ q: 'rain' }, signedOut);
  assert.equal(pub.status, 200);
  assert.equal(calls.findLast((c) => c[0] === 'hybrid')[1].ids, undefined);
});

test('POST /tokens: signed in only; returns the token once; caps per user', async () => {
  assert.equal((await handleCreateToken({ name: 'x' }, signedOut)).status, 401);
  const r = await handleCreateToken({ name: '  Claude   Code ' }, signedIn);
  assert.equal(r.status, 201);
  assert.equal(r.body.name, 'Claude Code');
  assert.match(r.body.token, TOKEN_RE);
  const capped = { ...signedIn, createToken: async () => { throw Object.assign(new Error('You already have 10 tokens.'), { status: 409 }); } };
  assert.equal((await handleCreateToken({}, capped)).status, 409);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exactScore, fuse, queryTerms, tokenize } from '../src/hybrid.js';
import { handleSearch } from '../src/rest.js';

const A = (id, extra = {}) => ({ id, slug: id.split('/').at(-1), kind: 'sticker', category: '', tags: [], ...extra });
const rainCloud = A('d/stickers/rain-cloud', { tags: ['weather', 'cloud', 'rain', 'doodle'] });
const umbrella = A('d/stickers/umbrella', { tags: ['weather', 'rain', 'umbrella'] });
const training = A('d/stickers/accuracy-curve', { tags: ['chart', 'training'] });
const landing = A('d/banners/hero', { kind: 'banner', tags: ['landing page'] });

test('tokenize drops stop words, dedupes, caps at 6', () => {
  assert.deepEqual(tokenize('A Rain cloud for the rain!'), ['rain', 'cloud']);
  assert.equal(tokenize('one two three four five six seven').length, 6);
});

test('queryTerms builds pairs, slugs and kinds', () => {
  const t = queryTerms('rain cloud sticker');
  assert.deepEqual(t.tagTerms, ['rain cloud', 'cloud sticker', 'rain', 'cloud']);
  assert.equal(t.slugs[0], 'rain-cloud-sticker');
  assert.ok(t.slugs.includes('rain-cloud'));
  assert.ok(!t.slugs.includes('sticker'));
  assert.deepEqual(t.kinds, ['sticker']);
});

test('kind words alone are not tag hits', () => {
  const banner = A('d/banners/promo', { kind: 'banner', tags: ['banner', 'promo'] });
  const mug = A('d/stickers/coffee-mug', { tags: ['coffee', 'cozy'] });
  const t = queryTerms('cozy autumn banner for a coffee shop');
  assert.equal(exactScore(banner, t), 0);
  assert.ok(exactScore(mug, t) > 0);
});

test('exactScore: tags must match exactly, not as substrings', () => {
  const t = queryTerms('rain');
  assert.ok(exactScore(umbrella, t) > 0);
  assert.equal(exactScore(training, t), 0); // "training" contains "rain"
});

test('exactScore: kind alone is not a hit', () => {
  assert.equal(exactScore(training, queryTerms('rain sticker')), 0);
  assert.ok(exactScore(rainCloud, queryTerms('rain sticker')) > exactScore(rainCloud, queryTerms('rain')));
});

test('exactScore: slug and multi-word tags', () => {
  assert.ok(exactScore(rainCloud, queryTerms('rain cloud')) > exactScore(umbrella, queryTerms('rain cloud')));
  assert.ok(exactScore(landing, queryTerms('landing page')) > 0);
});

test('fuse: hits in both lists win; far vector-only hits are dropped', () => {
  const vec = [
    { m: umbrella, distance: 0.3 },
    { m: rainCloud, distance: 0.32 },
    { m: landing, distance: 0.6 }, // unrelated, no exact hit
  ];
  const out = fuse(vec, [{ m: rainCloud }, { m: training }], queryTerms('rain cloud'));
  assert.deepEqual(out.map((r) => r.m.id), [rainCloud.id, umbrella.id]);
  assert.equal(out[0].exact > 0 && out[0].distance, 0.32);
});

test('fuse: far vector hit survives when it also matched exactly', () => {
  const out = fuse([{ m: landing, distance: 0.6 }], [{ m: landing }], queryTerms('landing page'));
  assert.equal(out.length, 1);
});

test('fuse: either side alone still ranks', () => {
  assert.equal(fuse([], [{ m: rainCloud }], queryTerms('rain')).length, 1);
  assert.equal(fuse([{ m: rainCloud, distance: 0.2 }], [], queryTerms('rain')).length, 1);
});

test('handleSearch validates and normalises', async () => {
  const calls = [];
  const deps = { hybridSearch: async (a) => (calls.push(a), { mode: 'hybrid', results: [{ id: 'x', score: 1 }] }) };
  const r = await handleSearch({ q: '  rain   cloud ', kind: 'stickers', limit: '999' }, deps);
  assert.equal(r.status, 200);
  assert.deepEqual(calls.at(-1), { query: 'rain cloud', kind: 'sticker', limit: 48, ids: undefined });
  assert.match(r.headers['Cache-Control'], /max-age/);
  assert.equal((await handleSearch({ q: 'x', kind: 'all' }, deps), calls.at(-1).kind), undefined);
  assert.equal((await handleSearch({}, deps)).status, 400);
  assert.equal((await handleSearch({ q: 'x'.repeat(201) }, deps)).status, 400);
  assert.equal((await handleSearch({ q: 'x', kind: 'gif' }, deps)).status, 400);
});

test('handleSearch: backend failure is a 502, not a throw', async () => {
  const r = await handleSearch({ q: 'rain' }, { hybridSearch: async () => { throw new Error('down'); } });
  assert.equal(r.status, 502);
  assert.equal(r.headers['Cache-Control'], 'no-store');
});

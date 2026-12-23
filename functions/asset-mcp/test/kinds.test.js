import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeKind } from '../src/mcp.js';
import { queryTerms } from '../src/hybrid.js';

test('pixel widgets are a searchable kind', () => {
  assert.equal(normalizeKind('widgets'), 'widget');
  assert.equal(normalizeKind('pixel-widget'), 'widget');
  assert.deepEqual(queryTerms('order tracker widget').kinds, ['widget']);
});

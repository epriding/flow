import assert from 'node:assert/strict';
import { test } from 'node:test';
import { summary } from '../src/ui/summary.js';

test('shows what a customer owes', () => {
  assert.equal(summary('Ada'), 'Ada owes 12.00');
});

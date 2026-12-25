import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepIndex, stepZoom, ZOOMS } from './gallery.js';

test('photos go round in both directions', () => {
  assert.equal(stepIndex(2, 1, 3), 0);
  assert.equal(stepIndex(0, -1, 3), 2);
  assert.equal(stepIndex(0, 1, 1), 0);
});

test('zoom stays between the smallest and the biggest level', () => {
  assert.equal(stepZoom(0, -1), 0);
  assert.equal(stepZoom(0, 1), 1);
  assert.equal(stepZoom(ZOOMS.length - 1, 1), ZOOMS.length - 1);
});

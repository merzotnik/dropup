import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFlakes, flakeCount, moveFlake } from './flakes.js';

test('narrow screens get fewer flakes, wide screens are capped', () => {
  assert.ok(flakeCount(360) < flakeCount(1280));
  assert.equal(flakeCount(5000), 90);
});

test('flakes start inside the screen', () => {
  for (const flake of createFlakes(50, 300, 600)) {
    assert.ok(flake.x >= 0 && flake.x <= 300);
    assert.ok(flake.y >= 0 && flake.y <= 600);
    assert.ok(flake.speed > 0);
  }
});

test('a flake falls and comes back from the top after leaving the screen', () => {
  const flake = { x: 10, y: 100, size: 3, speed: 50, drift: 0, phase: 0 };

  assert.equal(moveFlake(flake, 1, 300, 600).y, 150);
  assert.equal(moveFlake({ ...flake, y: 610 }, 1, 300, 600).y, -3);
});

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withBase } from '../src/lib/with-base.ts';

const BASE = '/rust-from-scratch-to-pro/';

test('withBase prefixes a path with a leading slash', () => {
  assert.equal(withBase('/lessons/ownership-moves/', BASE), '/rust-from-scratch-to-pro/lessons/ownership-moves/');
});

test('withBase prefixes a path without a leading slash', () => {
  assert.equal(withBase('lessons/ownership-moves/', BASE), '/rust-from-scratch-to-pro/lessons/ownership-moves/');
});

test('withBase("/") returns the base itself', () => {
  assert.equal(withBase('/', BASE), '/rust-from-scratch-to-pro/');
});

test('withBase handles a base without a trailing slash', () => {
  assert.equal(withBase('/dashboard.html', '/rust-from-scratch-to-pro'), '/rust-from-scratch-to-pro/dashboard.html');
});

test('withBase preserves a query string', () => {
  assert.equal(withBase('/lesson.html?id=ownership-moves', BASE), '/rust-from-scratch-to-pro/lesson.html?id=ownership-moves');
});

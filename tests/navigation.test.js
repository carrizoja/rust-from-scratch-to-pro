import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findLesson, lessonNeighbors } from '../js/domain/navigation.js';

const curriculum = [
  { id: 'a', title: 'A', lessons: [{ id: 'one', title: 'One' }, { id: 'two', title: 'Two' }] },
  { id: 'b', title: 'B', lessons: [{ id: 'three', title: 'Three' }] },
];

test('first lesson has no previous and continues into the next', () => {
  assert.deepEqual(lessonNeighbors(curriculum, 'one'), { previous: null, next: { id: 'two', title: 'Two' } });
});

test('neighbors cross level boundaries and the last lesson has no next', () => {
  assert.deepEqual(lessonNeighbors(curriculum, 'two').next, { id: 'three', title: 'Three' });
  assert.deepEqual(lessonNeighbors(curriculum, 'three'), { previous: { id: 'two', title: 'Two' }, next: null });
});

test('findLesson returns the entry with its level, or null for unknown ids', () => {
  assert.equal(findLesson(curriculum, 'three').level.id, 'b');
  assert.equal(findLesson(curriculum, 'missing'), null);
  assert.equal(findLesson(curriculum, '__proto__'), null);
});

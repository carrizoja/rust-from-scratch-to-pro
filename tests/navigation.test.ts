import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findLesson, lessonNeighbors, lessonPosition } from '../src/domain/navigation.ts';
import type { Curriculum } from '../src/domain/types.ts';

const curriculum = [
  { id: 'a', title: 'A', description: 'Level A.', lessons: [{ id: 'one', title: 'One', description: 'Lesson one.' }, { id: 'two', title: 'Two', description: 'Lesson two.' }] },
  { id: 'b', title: 'B', description: 'Level B.', lessons: [{ id: 'three', title: 'Three', description: 'Lesson three.' }] },
] as Curriculum;

test('first lesson has no previous and continues into the next', () => {
  assert.deepEqual(lessonNeighbors(curriculum, 'one'), { previous: null, next: { id: 'two', title: 'Two' } });
});

test('neighbors cross level boundaries and the last lesson has no next', () => {
  assert.deepEqual(lessonNeighbors(curriculum, 'two').next, { id: 'three', title: 'Three' });
  assert.deepEqual(lessonNeighbors(curriculum, 'three'), { previous: { id: 'two', title: 'Two' }, next: null });
});

test('findLesson returns the entry with its level, or null for unknown ids', () => {
  assert.equal(findLesson(curriculum, 'three')?.level.id, 'b');
  assert.equal(findLesson(curriculum, 'missing'), null);
  assert.equal(findLesson(curriculum, '__proto__'), null);
});

test('lessonPosition numbers lessons across levels and returns null for unknown ids', () => {
  const minimal = [
    { id: 'a', title: 'A', description: 'Level A.', lessons: [{ id: 'a', title: 'A', description: 'Lesson a.' }, { id: 'b', title: 'B', description: 'Lesson b.' }] },
    { id: 'b', title: 'B', description: 'Level B.', lessons: [{ id: 'c', title: 'C', description: 'Lesson c.' }] },
  ] as Curriculum;
  assert.deepEqual(lessonPosition(minimal, 'a'), { number: 1, total: 3 });
  assert.deepEqual(lessonPosition(minimal, 'c'), { number: 3, total: 3 });
  assert.equal(lessonPosition(minimal, 'zzz'), null);
});

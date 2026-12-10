import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { test } from 'node:test';
import curriculumModule from '../src/content/curriculum.ts';
import { createLessonLoader, LESSON_KEY_PREFIX } from '../src/legacy/lesson-loader.js';
import type { Curriculum } from '../src/domain/types.ts';

const curriculum = curriculumModule as unknown as Curriculum;

// Build the same map Vite's import.meta.glob('../content/lessons/*.ts') produces in the
// browser bundle: module-relative keys mapped to lazy loaders.
async function lessonModules() {
  const directory = new URL('../src/content/lessons/', import.meta.url);
  const files = (await readdir(directory)).filter(file => file.endsWith('.ts'));
  return Object.fromEntries(files.map(file =>
    [`${LESSON_KEY_PREFIX}${file}`, () => import(new URL(file, directory).href)]));
}

test('every curriculum lesson resolves to a module and unknown ids resolve to none', async () => {
  const { loadLesson } = createLessonLoader(curriculum, await lessonModules());
  const ids = curriculum.flatMap(level => level.lessons).filter(entry => !entry.planned).map(entry => entry.id);
  assert.ok(ids.length > 0, 'the curriculum has authored lessons');
  for (const id of ids) {
    assert.equal((await loadLesson(id))?.id, id, `lesson ${id} loads and exports its own id`);
  }
  assert.equal(await loadLesson('does-not-exist'), null);
  assert.equal(await loadLesson('../curriculum'), null);
});

test('a curriculum lesson with no module resolves to none', async () => {
  const { loadLesson } = createLessonLoader(curriculum, {});
  assert.equal(await loadLesson('ownership-moves'), null);
});

test('loadAvailableLessons returns every authored lesson in curriculum order', async () => {
  const { loadAvailableLessons } = createLessonLoader(curriculum, await lessonModules());
  const ids = curriculum.flatMap(level => level.lessons).filter(entry => !entry.planned).map(entry => entry.id);
  assert.deepEqual((await loadAvailableLessons()).map(lesson => lesson.id), ids);
});

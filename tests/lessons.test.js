import assert from 'node:assert/strict';
import { test } from 'node:test';
import curriculum from '../src/content/curriculum.js';
import { findLesson } from '../src/domain/navigation.js';

test('every curriculum lesson resolves to a module and unknown ids resolve to none', async () => {
  const lessons = curriculum.flatMap(level => level.lessons).filter(entry => !entry.planned);
  assert.ok(lessons.length > 0, 'the curriculum has authored lessons');
  const directory = new URL('../src/content/lessons/', import.meta.url);
  for (const entry of lessons) {
    const module = await import(new URL(`${entry.id}.js`, directory));
    assert.equal(module.default.id, entry.id, `lesson ${entry.id} loads and exports its own id`);
  }
  assert.equal(findLesson(curriculum, 'does-not-exist'), null);
  assert.equal(findLesson(curriculum, 'ownership-moves').lesson.id, 'ownership-moves');
});

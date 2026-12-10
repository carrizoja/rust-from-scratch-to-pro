import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createProgressStorage, STORAGE_KEY } from '../src/adapters/storage.ts';
import type { StorageLike } from '../src/adapters/storage.ts';
import { completeBlock, getDraft, isLessonComplete, lessonProgress, lessonStatusLabel, lessonStatuses, nextLesson, progressReport, saveDraft, summarize, resetProgress } from '../src/domain/progress.ts';
import type { ProgressState } from '../src/domain/progress.ts';
import type { Curriculum, Lesson } from '../src/domain/types.ts';

const exercise = { id: 'practice', blocks: [{ type: 'text', key: 'intro' }, { type: 'mcq', key: 'question' }, { type: 'code', key: 'exercise' }] } as unknown as Lesson;
const backing = (): StorageLike => {
  const values = new Map<string, string>();
  return {
    getItem: k => values.get(k) ?? null,
    setItem: (k, v) => { values.set(k, v); },
    removeItem: k => { values.delete(k); },
  };
};
const emptyState = (): ProgressState => ({ version: 1, completedBlocks: {}, drafts: {} });
const lesson = (id: string): Lesson => ({ id, blocks: [{ type: 'mcq', key: 'q' }] } as unknown as Lesson);

test('question and passing exercise complete the lesson only after the last activity', () => {
  const storage = createProgressStorage(backing());
  const question = completeBlock(storage.load(), 'practice#question');
  assert.equal(isLessonComplete(exercise, question), false);
  const completed = completeBlock(question, 'practice#exercise');
  assert.equal(completed.completedBlocks['practice#exercise'], true);
  assert.equal(isLessonComplete(exercise, completed), true);
});

test('reload restores completion and per-exercise drafts, including empty code', () => {
  const data = backing();
  const storage = createProgressStorage(data);
  let state = completeBlock(completeBlock(storage.load(), 'practice#question'), 'practice#exercise');
  state = saveDraft(saveDraft(state, 'practice#exercise', 'fn main() {}'), 'other#exercise', '');
  storage.save(state);
  assert.equal(JSON.parse(data.getItem(STORAGE_KEY)!).version, 1);
  const reloaded = createProgressStorage(data).load();
  assert.equal(isLessonComplete(exercise, reloaded), true);
  assert.equal(getDraft(reloaded, 'practice#exercise'), 'fn main() {}');
  assert.equal(getDraft(reloaded, 'other#exercise'), '');
});

test('lesson status labels name every status', () => {
  assert.equal(lessonStatusLabel('done'), 'Completed');
  assert.equal(lessonStatusLabel('next'), 'Up next');
  assert.equal(lessonStatusLabel('todo'), 'Not started');
});

test('summary counts three of six and includes an unshipped lesson in the total', () => {
  const lessons = Array.from({ length: 6 }, (_, id) => ({ id: String(id), blocks: [{ type: 'code', key: 'run' }] } as unknown as Lesson));
  const curriculum = [{ id: 'beginner', lessons }, { id: 'core', lessons: [{ id: 'planned' }] }] as unknown as Curriculum;
  let state = createProgressStorage(null).load();
  for (const id of [0, 1, 2]) state = completeBlock(state, id + '#run');
  assert.deepEqual(summarize(curriculum, lessons, state), {
    levels: [{ id: 'beginner', completed: 3, total: 6 }, { id: 'core', completed: 0, total: 1 }],
    overall: { completed: 3, total: 7 },
  });
});

test('cancelled reset changes nothing; confirmed reset clears both maps without deleting unrelated storage', () => {
  const data = backing();
  data.setItem('unrelated', 'keep');
  const storage = createProgressStorage(data);
  storage.save(saveDraft(completeBlock(storage.load(), 'practice#question'), 'practice#exercise', 'draft'));
  const before = storage.load();
  assert.equal(resetProgress(storage, false), false);
  assert.deepEqual(storage.load(), before);
  assert.equal(resetProgress(storage, true), true);
  assert.deepEqual(createProgressStorage(data).load(), { version: 1, drafts: {}, completedBlocks: {} });
  assert.equal(data.getItem(STORAGE_KEY), null);
  assert.equal(data.getItem('unrelated'), 'keep');
});

test('corrupt or unavailable storage starts empty and allows in-memory updates', () => {
  const data = backing();
  for (const invalid of ['{', '{"version":2}', '{"version":1,"completedBlocks":[],"drafts":{}}']) {
    data.setItem(STORAGE_KEY, invalid);
    assert.deepEqual(createProgressStorage(data).load(), { version: 1, drafts: {}, completedBlocks: {} });
  }
  const blocked = () => { throw Error('denied'); };
  const storage = createProgressStorage({ getItem: blocked, setItem: blocked, removeItem: blocked });
  storage.save(completeBlock(storage.load(), 'practice#exercise'));
  assert.equal(storage.load().completedBlocks['practice#exercise'], true);
  resetProgress(storage, true);
  assert.deepEqual(storage.load().completedBlocks, {});
});

test('nextLesson returns the first incomplete lesson in curriculum order, or null when all are done', () => {
  const lessons = [lesson('a'), lesson('b'), lesson('c')];
  const curriculum = [
    { id: 'one', lessons: [{ id: 'a', title: 'A' }, { id: 'missing', title: 'Missing' }] },
    { id: 'two', lessons: [{ id: 'b', title: 'B' }, { id: 'c', title: 'C' }] },
  ] as unknown as Curriculum;
  let state = emptyState();
  assert.deepEqual(nextLesson(curriculum, lessons, state), { id: 'a', title: 'A' });
  state = completeBlock(state, 'a#q');
  assert.deepEqual(nextLesson(curriculum, lessons, state), { id: 'b', title: 'B' });
  state = completeBlock(completeBlock(state, 'c#q'), 'b#q');
  assert.equal(nextLesson(curriculum, lessons, state), null);
});

test('lessonStatuses marks completed lessons done, the first incomplete one next, and the rest todo', () => {
  const lessons = [lesson('a'), lesson('b'), lesson('c'), lesson('d')];
  const curriculum = [
    { id: 'one', lessons: [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }] },
    { id: 'two', lessons: [{ id: 'c', title: 'C' }, { id: 'd', title: 'D' }] },
  ] as unknown as Curriculum;
  const fresh = emptyState();
  assert.deepEqual(Object.fromEntries(lessonStatuses(curriculum, lessons, fresh)), { a: 'next', b: 'todo', c: 'todo', d: 'todo' });
  const skipped = completeBlock(completeBlock(fresh, 'a#q'), 'c#q');
  assert.deepEqual(Object.fromEntries(lessonStatuses(curriculum, lessons, skipped)), { a: 'done', b: 'next', c: 'done', d: 'todo' });
  const all = ['a', 'b', 'c', 'd'].reduce((state, id) => completeBlock(state, `${id}#q`), fresh);
  assert.deepEqual([...lessonStatuses(curriculum, lessons, all).values()], ['done', 'done', 'done', 'done']);
});

test('lessonProgress counts completed activities and skips text blocks', () => {
  const state = emptyState();
  assert.deepEqual(lessonProgress(exercise, state), { completed: 0, total: 2 });
  const one = completeBlock(state, 'practice#question');
  assert.deepEqual(lessonProgress(exercise, one), { completed: 1, total: 2 });
  assert.deepEqual(lessonProgress(exercise, completeBlock(one, 'practice#exercise')), { completed: 2, total: 2 });
  assert.deepEqual(lessonProgress(exercise, completeBlock(state, 'other#question')), { completed: 0, total: 2 });
});

test('progress report counts lessons, activities and activity types, per level and lesson', () => {
  const lessons = [
    { id: 'one', blocks: [{ type: 'text', key: 'intro' }, { type: 'mcq', key: 'q' }, { type: 'fill', key: 'f', answers: [['x']] }, { type: 'code', key: 'c' }] },
    { id: 'two', blocks: [{ type: 'mcq', key: 'q' }, { type: 'code', key: 'fix', kind: 'fix-error', instructions: 'error[E0382]' }] },
  ] as unknown as Lesson[];
  const curriculum = [
    { id: 'beginner', title: 'Beginner', lessons: [{ id: 'one', title: 'One' }, { id: 'two', title: 'Two' }] },
    { id: 'core', title: 'Core', lessons: [{ id: 'later', title: 'Later' }] },
  ] as unknown as Curriculum;
  let state = createProgressStorage(null).load();
  for (const id of ['one#q', 'one#f', 'one#c', 'two#q']) state = completeBlock(state, id);
  assert.deepEqual(progressReport(curriculum, lessons, state), {
    lessons: { completed: 1, total: 3 },
    activities: { completed: 4, total: 5 },
    kinds: [
      { kind: 'quiz', completed: 2, total: 2 },
      { kind: 'fill', completed: 1, total: 1 },
      { kind: 'code', completed: 1, total: 1 },
      { kind: 'fix-error', completed: 0, total: 1 },
    ],
    levels: [
      { id: 'beginner', title: 'Beginner', completed: 1, total: 2, lessons: [
        { id: 'one', title: 'One', status: 'done', completed: 3, total: 3 },
        { id: 'two', title: 'Two', status: 'next', completed: 1, total: 2 },
      ] },
      { id: 'core', title: 'Core', completed: 0, total: 1, lessons: [
        { id: 'later', title: 'Later', status: 'todo', completed: 0, total: 0 },
      ] },
    ],
    next: { id: 'two', title: 'Two' },
  });
});

test('progress report leaves out activity types the course does not use', () => {
  const lessons = [{ id: 'one', blocks: [{ type: 'mcq', key: 'q' }] }] as unknown as Lesson[];
  const curriculum = [{ id: 'beginner', title: 'Beginner', lessons: [{ id: 'one', title: 'One' }] }] as unknown as Curriculum;
  const report = progressReport(curriculum, lessons, createProgressStorage(null).load());
  assert.deepEqual(report.kinds, [{ kind: 'quiz', completed: 0, total: 1 }]);
  assert.deepEqual(report.activities, { completed: 0, total: 1 });
});

test('checkpoints count as activities and appear in the progress report', () => {
  const lesson = { id: 'ship', blocks: [{ type: 'mcq', key: 'q' }, { type: 'checkpoint', key: 'done' }] } as unknown as Lesson;
  const curriculum = [{ id: 'capstone', title: 'Capstone', lessons: [{ id: 'ship', title: 'Ship' }] }] as unknown as Curriculum;
  const fresh = emptyState();
  const mcqDone = completeBlock(fresh, 'ship#q');
  assert.deepEqual(lessonProgress(lesson, mcqDone), { completed: 1, total: 2 });
  assert.equal(isLessonComplete(lesson, mcqDone), false);
  const allDone = completeBlock(mcqDone, 'ship#done');
  assert.equal(isLessonComplete(lesson, allDone), true);
  const kinds = progressReport(curriculum, [lesson], allDone).kinds;
  assert.deepEqual(kinds[kinds.length - 1], { kind: 'checkpoint', completed: 1, total: 1 });
});

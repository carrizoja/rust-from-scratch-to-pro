import { blockId, isActivity } from './content.js';

export const PROGRESS_VERSION = 1;
export const emptyProgress = () => ({ version: PROGRESS_VERSION, completedBlocks: {}, drafts: {} });

export function completeBlock(state, id) {
  return { ...state, completedBlocks: { ...state.completedBlocks, [id]: true } };
}

export function saveDraft(state, id, code) {
  return { ...state, drafts: { ...state.drafts, [id]: code } };
}

export function getDraft(state, id) {
  return Object.hasOwn(state.drafts, id) ? state.drafts[id] : undefined;
}

export function isLessonComplete(lesson, state) {
  const activities = lesson.blocks.filter(isActivity);
  return activities.length > 0 &&
    activities.every(block => state.completedBlocks[blockId(lesson.id, block)] === true);
}

export function lessonProgress(lesson, state) {
  const activities = lesson.blocks.filter(isActivity);
  return {
    completed: activities.filter(block => state.completedBlocks[blockId(lesson.id, block)] === true).length,
    total: activities.length,
  };
}

export function summarize(curriculum, lessons, state) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const levels = curriculum.map(level => ({
    id: level.id,
    completed: level.lessons.filter(({ id }) => byId.has(id) && isLessonComplete(byId.get(id), state)).length,
    total: level.lessons.length,
  }));
  const overall = levels.reduce((totals, level) => ({
    completed: totals.completed + level.completed,
    total: totals.total + level.total,
  }), { completed: 0, total: 0 });
  return { levels, overall };
}

// The first lesson, in curriculum order, that is loaded but not yet complete.
export function nextLesson(curriculum, lessons, state) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  for (const level of curriculum) {
    for (const entry of level.lessons) {
      const lesson = byId.get(entry.id);
      if (lesson && !isLessonComplete(lesson, state)) return { id: entry.id, title: entry.title };
    }
  }
  return null;
}

// Map of lesson id to 'done', 'next' (the first incomplete lesson) or 'todo', in curriculum order.
export function lessonStatuses(curriculum, lessons, state) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const next = nextLesson(curriculum, lessons, state)?.id;
  const statuses = new Map();
  for (const { lessons: entries } of curriculum) {
    for (const { id } of entries) {
      const lesson = byId.get(id);
      statuses.set(id, lesson && isLessonComplete(lesson, state) ? 'done' : id === next ? 'next' : 'todo');
    }
  }
  return statuses;
}

export function resetProgress(storage, confirmed) {
  if (confirmed !== true) return false;
  storage.clear();
  return true;
}

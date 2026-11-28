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

export function resetProgress(storage, confirmed) {
  if (confirmed !== true) return false;
  storage.clear();
  return true;
}

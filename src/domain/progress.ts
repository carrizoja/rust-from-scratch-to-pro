import { blockId, exerciseHeading, isActivity } from './content.ts';
import type { Curriculum, Lesson } from './types.ts';

export const PROGRESS_VERSION = 1;

export interface ProgressState {
  version: number;
  completedBlocks: Record<string, boolean>;
  drafts: Record<string, string>;
}

export const emptyProgress = (): ProgressState =>
  ({ version: PROGRESS_VERSION, completedBlocks: {}, drafts: {} });

export function completeBlock(state: ProgressState, id: string): ProgressState {
  return { ...state, completedBlocks: { ...state.completedBlocks, [id]: true } };
}

export function saveDraft(state: ProgressState, id: string, code: string): ProgressState {
  return { ...state, drafts: { ...state.drafts, [id]: code } };
}

export function getDraft(state: ProgressState, id: string): string | undefined {
  return Object.hasOwn(state.drafts, id) ? state.drafts[id] : undefined;
}

export function isLessonComplete(lesson: Lesson, state: ProgressState): boolean {
  const activities = lesson.blocks.filter(isActivity);
  return activities.length > 0 &&
    activities.every(block => state.completedBlocks[blockId(lesson.id, block)] === true);
}

export function lessonProgress(lesson: Lesson, state: ProgressState): { completed: number; total: number } {
  const activities = lesson.blocks.filter(isActivity);
  return {
    completed: activities.filter(block => state.completedBlocks[blockId(lesson.id, block)] === true).length,
    total: activities.length,
  };
}

export function summarize(curriculum: Curriculum, lessons: Lesson[], state: ProgressState) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const levels = curriculum.map(level => ({
    id: level.id,
    completed: level.lessons.filter(({ id }) => byId.has(id) && isLessonComplete(byId.get(id)!, state)).length,
    total: level.lessons.length,
  }));
  const overall = levels.reduce((totals, level) => ({
    completed: totals.completed + level.completed,
    total: totals.total + level.total,
  }), { completed: 0, total: 0 });
  return { levels, overall };
}

// The first lesson, in curriculum order, that is loaded but not yet complete.
export function nextLesson(curriculum: Curriculum, lessons: Lesson[], state: ProgressState): { id: string; title: string } | null {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  for (const level of curriculum) {
    for (const entry of level.lessons) {
      const lesson = byId.get(entry.id);
      if (lesson && !isLessonComplete(lesson, state)) return { id: entry.id, title: entry.title };
    }
  }
  return null;
}

export type LessonStatus = 'done' | 'next' | 'todo';

// The status word shown on the course map beside each lesson (task 4.3 islands
// and the legacy map script both name statuses with this).
export function lessonStatusLabel(status: LessonStatus): string {
  return status === 'done' ? 'Completed' : status === 'next' ? 'Up next' : 'Not started';
}

// Map of lesson id to 'done', 'next' (the first incomplete lesson) or 'todo', in curriculum order.
export function lessonStatuses(curriculum: Curriculum, lessons: Lesson[], state: ProgressState): Map<string, LessonStatus> {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const next = nextLesson(curriculum, lessons, state)?.id;
  const statuses = new Map<string, LessonStatus>();
  for (const { lessons: entries } of curriculum) {
    for (const { id } of entries) {
      const lesson = byId.get(id);
      statuses.set(id, lesson && isLessonComplete(lesson, state) ? 'done' : id === next ? 'next' : 'todo');
    }
  }
  return statuses;
}

const KIND_ORDER = ['quiz', 'fill', 'code', 'fix-error', 'checkpoint'];

// Everything the learner dashboard shows, read from saved progress: lessons and activities
// completed overall, per activity type (only types the course uses), per level and per lesson.
export function progressReport(curriculum: Curriculum, lessons: Lesson[], state: ProgressState) {
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const statuses = lessonStatuses(curriculum, lessons, state);
  const kinds = new Map(KIND_ORDER.map(kind => [kind, { kind, completed: 0, total: 0 }]));
  const activities = { completed: 0, total: 0 };
  const levels = curriculum.map(level => {
    const entries = level.lessons.map(({ id, title }) => {
      const lesson = byId.get(id);
      for (const block of lesson ? lesson.blocks.filter(isActivity) : []) {
        const tally = kinds.get(exerciseHeading(block).kind)!;
        const done = state.completedBlocks[blockId(id, block)] === true ? 1 : 0;
        tally.total += 1;
        tally.completed += done;
        activities.total += 1;
        activities.completed += done;
      }
      const counts = lesson ? lessonProgress(lesson, state) : { completed: 0, total: 0 };
      return { id, title, status: statuses.get(id), ...counts };
    });
    return {
      id: level.id, title: level.title,
      completed: entries.filter(entry => entry.status === 'done').length, total: entries.length,
      lessons: entries,
    };
  });
  return {
    lessons: levels.reduce((sum, level) => ({ completed: sum.completed + level.completed, total: sum.total + level.total }), { completed: 0, total: 0 }),
    activities,
    kinds: [...kinds.values()].filter(tally => tally.total > 0),
    levels,
    next: nextLesson(curriculum, lessons, state),
  };
}

export function resetProgress(storage: { clear(): void }, confirmed: boolean): boolean {
  if (confirmed !== true) return false;
  storage.clear();
  return true;
}

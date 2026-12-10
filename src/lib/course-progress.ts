import curriculum from '../content/curriculum.ts';
import { createProgressStorage } from '../adapters/storage.ts';
import { lessonStatuses, nextLesson, summarize } from '../domain/progress.ts';
import type { LessonStatus } from '../domain/progress.ts';
import type { Curriculum, Lesson } from '../domain/types.ts';

// The curriculum module's inferred entry type has no `planned` field; view it
// through the domain type so planned filtering type-checks.
const course: Curriculum = curriculum;

export { course as curriculum };

// One storage module shared by every course-map island (design D7), so all
// islands see the same in-memory progress. Islands subscribe here instead of
// using React context, which cannot cross island roots; the reset island
// notifies after clearing so every indicator refreshes.
export const progressStorage = createProgressStorage();

const listeners = new Set<() => void>();

export function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyProgressChanged(): void {
  for (const listener of listeners) listener();
}

type LessonModule = () => Promise<{ default: Lesson }>;
const modules = import.meta.glob('../content/lessons/*.ts') as Record<string, LessonModule>;

let lessonsPromise: Promise<Lesson[]> | undefined;

// Same loading rules as the legacy lesson loader: only ids declared in the
// curriculum, in curriculum order, planned lessons skipped. Vite bundles
// every lesson module into the map islands' chunk.
export function loadLessons(): Promise<Lesson[]> {
  lessonsPromise ??= (async () => {
    const ids = course
      .flatMap(level => level.lessons)
      .filter(lesson => !lesson.planned)
      .map(lesson => lesson.id);
    const loaded = await Promise.all(ids.map(async id => {
      const loader = modules[`../content/lessons/${id}.ts`];
      return loader ? (await loader()).default : null;
    }));
    return loaded.filter((lesson): lesson is Lesson => lesson !== null);
  })();
  return lessonsPromise;
}

export async function getStatuses(): Promise<Map<string, LessonStatus>> {
  return lessonStatuses(course, await loadLessons(), progressStorage.load());
}

export async function getSummary() {
  return summarize(course, await loadLessons(), progressStorage.load());
}

export async function getNextLesson() {
  return nextLesson(course, await loadLessons(), progressStorage.load());
}

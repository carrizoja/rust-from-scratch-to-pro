import { findLesson } from '../domain/navigation.ts';

// Keys of the import.meta.glob map in lessons.js start with this prefix. The glob pattern
// there must be a string literal, so keep the two in step.
export const LESSON_KEY_PREFIX = '../content/lessons/';

// `modules` maps `${LESSON_KEY_PREFIX}<id>.ts` to a function that imports that lesson module.
export function createLessonLoader(curriculum, modules) {
  // Only ids declared in the curriculum are ever imported, so a crafted ?id= cannot load arbitrary paths.
  async function loadLesson(id) {
    const entry = findLesson(curriculum, id);
    if (!entry || entry.lesson.planned) return null;
    const loader = modules[`${LESSON_KEY_PREFIX}${id}.ts`];
    return loader ? (await loader()).default : null;
  }

  async function loadAvailableLessons() {
    const ids = curriculum.flatMap(level => level.lessons).filter(lesson => !lesson.planned).map(lesson => lesson.id);
    return (await Promise.all(ids.map(loadLesson))).filter(Boolean);
  }

  return { loadLesson, loadAvailableLessons };
}

import curriculum from '../../content/curriculum.js';
import { findLesson } from '../domain/navigation.js';

export { curriculum };

// Only ids declared in the curriculum are ever imported, so a crafted ?id= cannot load arbitrary paths.
export async function loadLesson(id) {
  const entry = findLesson(curriculum, id);
  if (!entry || entry.lesson.planned) return null;
  const module = await import(new URL(`../../content/lessons/${entry.lesson.id}.js`, import.meta.url));
  return module.default;
}

export async function loadAvailableLessons() {
  const ids = curriculum.flatMap(level => level.lessons).filter(lesson => !lesson.planned).map(lesson => lesson.id);
  return (await Promise.all(ids.map(loadLesson))).filter(Boolean);
}

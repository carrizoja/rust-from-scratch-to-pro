import curriculum from '../content/curriculum.js';
import { findLesson } from '../domain/navigation.js';

export { curriculum };

// Vite turns this glob into a static map of every lesson module at build time, so the
// browser bundle includes them all. Keys are the module-relative paths.
const lessonLoaders = import.meta.glob('../content/lessons/*.js');

// Only ids declared in the curriculum are ever imported, so a crafted ?id= cannot load arbitrary paths.
export async function loadLesson(id) {
  const entry = findLesson(curriculum, id);
  if (!entry || entry.lesson.planned) return null;
  const loader = lessonLoaders[`../content/lessons/${id}.js`];
  return loader ? (await loader()).default : null;
}

export async function loadAvailableLessons() {
  const ids = curriculum.flatMap(level => level.lessons).filter(lesson => !lesson.planned).map(lesson => lesson.id);
  return (await Promise.all(ids.map(loadLesson))).filter(Boolean);
}

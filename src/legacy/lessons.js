import curriculum from '../content/curriculum.ts';
import { createLessonLoader } from './lesson-loader.js';

export { curriculum };

// Vite turns this glob into a static map of every lesson module at build time, so the
// browser bundle includes them all. Its keys must start with LESSON_KEY_PREFIX.
export const { loadLesson, loadAvailableLessons } =
  createLessonLoader(curriculum, import.meta.glob('../content/lessons/*.ts'));

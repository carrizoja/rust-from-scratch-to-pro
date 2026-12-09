import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateContent } from '../public/js/domain/content.js';

const [directory] = process.argv.slice(2);
const root = directory ? pathToFileURL(resolve(directory) + '/') : new URL('../public/content/', import.meta.url);
const lessonDirectory = new URL('lessons/', root);

try {
  const { default: curriculum } = await import(new URL('curriculum.js', root));
  const files = (await readdir(lessonDirectory)).filter(file => file.endsWith('.js')).sort();
  const lessons = [];
  const errors = [];
  for (const file of files) {
    const id = file.slice(0, -3);
    try {
      const { default: lesson } = await import(new URL(encodeURIComponent(file), lessonDirectory));
      if (lesson?.id !== id) errors.push(`Lesson ${id}: module must export a lesson with the matching id`);
      lessons.push(lesson);
    } catch (error) {
      errors.push(`Lesson ${id}: could not load module: ${error.message}`);
    }
  }
  errors.push(...validateContent(curriculum, lessons));
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exitCode = 1;
  } else {
    const planned = curriculum.flatMap(level => level.lessons)
      .filter(entry => entry.planned && !lessons.some(lesson => lesson.id === entry.id)).length;
    console.log(`Validated ${lessons.length} lesson module(s); ${planned} planned lesson(s) not yet authored.`);
  }
} catch (error) {
  console.error(`Could not validate content: ${error.message}`);
  process.exitCode = 1;
}

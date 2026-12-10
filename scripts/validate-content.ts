import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateContent } from '../src/domain/content.ts';
import type { Curriculum, Lesson } from '../src/domain/types.ts';

const [directory] = process.argv.slice(2);
const root = directory ? pathToFileURL(resolve(directory) + '/') : new URL('../src/content/', import.meta.url);
const lessonDirectory = new URL('lessons/', root);

const message = (error: unknown): string => error instanceof Error ? error.message : String(error);

try {
  const { default: curriculum } = await import(new URL('curriculum.js', root).href) as { default: Curriculum };
  const files = (await readdir(lessonDirectory)).filter(file => file.endsWith('.js')).sort();
  const lessons: Lesson[] = [];
  const errors: string[] = [];
  for (const file of files) {
    const id = file.slice(0, -3);
    try {
      const { default: lesson } = await import(new URL(encodeURIComponent(file), lessonDirectory).href) as { default: Lesson };
      if (lesson?.id !== id) errors.push(`Lesson ${id}: module must export a lesson with the matching id`);
      lessons.push(lesson);
    } catch (error) {
      errors.push(`Lesson ${id}: could not load module: ${message(error)}`);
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
  console.error(`Could not validate content: ${message(error)}`);
  process.exitCode = 1;
}

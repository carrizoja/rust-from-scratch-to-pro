import type { Curriculum, LessonEntry, Level } from './types.ts';

interface Entry {
  lesson: LessonEntry;
  level: Level;
}

const flatten = (curriculum: Curriculum): Entry[] =>
  curriculum.flatMap(level => level.lessons.map(lesson => ({ lesson, level })));

const summary = (entry: Entry | undefined): { id: string; title: string } | null =>
  entry ? { id: entry.lesson.id, title: entry.lesson.title } : null;

export function findLesson(curriculum: Curriculum, id: string): Entry | null {
  return flatten(curriculum).find(entry => entry.lesson.id === id) ?? null;
}

export function lessonNeighbors(curriculum: Curriculum, id: string):
  { previous: { id: string; title: string } | null; next: { id: string; title: string } | null } {
  const entries = flatten(curriculum);
  const index = entries.findIndex(entry => entry.lesson.id === id);
  if (index === -1) return { previous: null, next: null };
  return { previous: summary(entries[index - 1]), next: summary(entries[index + 1]) };
}

export function lessonPosition(curriculum: Curriculum, id: string):
  { number: number; total: number } | null {
  const entries = flatten(curriculum);
  const index = entries.findIndex(entry => entry.lesson.id === id);
  return index === -1 ? null : { number: index + 1, total: entries.length };
}

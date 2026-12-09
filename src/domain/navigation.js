const flatten = curriculum => curriculum.flatMap(level => level.lessons.map(lesson => ({ lesson, level })));
const summary = entry => entry ? { id: entry.lesson.id, title: entry.lesson.title } : null;

export function findLesson(curriculum, id) {
  return flatten(curriculum).find(entry => entry.lesson.id === id) ?? null;
}

export function lessonNeighbors(curriculum, id) {
  const entries = flatten(curriculum);
  const index = entries.findIndex(entry => entry.lesson.id === id);
  if (index === -1) return { previous: null, next: null };
  return { previous: summary(entries[index - 1]), next: summary(entries[index + 1]) };
}

export function lessonPosition(curriculum, id) {
  const entries = flatten(curriculum);
  const index = entries.findIndex(entry => entry.lesson.id === id);
  return index === -1 ? null : { number: index + 1, total: entries.length };
}

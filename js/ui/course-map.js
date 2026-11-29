import { createProgressStorage } from '../adapters/storage.js';
import { isLessonComplete, resetProgress, summarize } from '../domain/progress.js';
import { h } from './dom.js';
import { curriculum, loadAvailableLessons } from './lessons.js';

const storage = createProgressStorage();
const root = document.querySelector('#course-map');
const lessons = await loadAvailableLessons();
const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));

function status(entry, state) {
  if (entry.planned) return { label: 'Coming soon', className: 'planned' };
  return isLessonComplete(byId.get(entry.id), state)
    ? { label: 'Completed', className: 'completed' }
    : { label: 'Not completed', className: 'pending' };
}

function render() {
  const state = storage.load();
  const { levels, overall } = summarize(curriculum, lessons, state);
  root.replaceChildren(
    h('p', { class: 'progress-overall' }, 'Course progress: ', h('strong', {}, `${overall.completed} / ${overall.total}`), ' lessons'),
    ...curriculum.map((level, index) => {
      const counts = levels[index];
      const headingId = `level-${level.id}`;
      return h('section', { class: 'level', 'aria-labelledby': headingId },
        h('header', { class: 'level-header' },
          h('h2', { id: headingId }, `Level ${index + 1}: ${level.title}`),
          h('p', { class: 'level-count' }, h('span', { class: 'visually-hidden' }, 'Completed lessons: '), `${counts.completed} / ${counts.total}`)),
        h('p', {}, level.description),
        h('ol', { class: 'lesson-list' }, level.lessons.map(entry => {
          const { label, className } = status(entry, state);
          return h('li', { class: `lesson-item ${className}` },
            h('a', { href: `./lesson.html?id=${encodeURIComponent(entry.id)}` }, entry.title),
            h('span', { class: 'lesson-status' }, label),
            h('p', { class: 'lesson-description' }, entry.description));
        })));
    }),
  );
}

const dialog = document.querySelector('#reset-dialog');
dialog.addEventListener('close', () => {
  if (resetProgress(storage, dialog.returnValue === 'reset')) {
    render();
    document.querySelector('#reset-status').textContent = 'Progress reset. No lessons are completed.';
  }
  dialog.returnValue = '';
});
document.querySelector('#reset-progress').addEventListener('click', () => dialog.showModal());

render();

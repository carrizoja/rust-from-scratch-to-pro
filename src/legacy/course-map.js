import { createProgressStorage } from '../adapters/storage.ts';
import { lessonStatuses, nextLesson, resetProgress, summarize } from '../domain/progress.ts';
import { h } from './dom.js';
import { icon } from './icons.js';
import { curriculum, loadAvailableLessons } from './lessons.js';

const storage = createProgressStorage();
const root = document.querySelector('#course-map');
const resume = document.querySelector('#course-resume');
const resetSection = document.querySelector('.reset');
const lessons = await loadAvailableLessons();
const STATUS_TEXT = { done: 'Completed', next: 'Up next', todo: 'Not started' };

function lessonItem(entry, number, status) {
  const marker = status === 'done'
    ? h('span', { class: 'lesson-marker', 'aria-hidden': 'true', html: icon('check') })
    : h('span', { class: 'lesson-marker', 'aria-hidden': 'true' }, String(number));
  return h('li', { class: `lesson-item is-${status}`, 'aria-current': status === 'next' ? 'step' : null },
    marker,
    h('div', { class: 'lesson-body' },
      h('a', { href: `./lesson.html?id=${encodeURIComponent(entry.id)}` },
        h('span', { class: 'visually-hidden' }, `Lesson ${number}: `), entry.title),
      h('p', { class: 'lesson-description' }, entry.description)),
    h('span', { class: `lesson-status${status === 'todo' ? ' visually-hidden' : ''}` }, STATUS_TEXT[status]));
}

function renderResume(state, overall) {
  const next = nextLesson(curriculum, lessons, state);
  const verb = overall.completed === 0 ? 'Start' : 'Continue';
  resume.replaceChildren(
    h('p', { class: 'progress-overall' }, h('strong', {}, `${overall.completed} of ${overall.total}`), ' lessons complete'),
    next
      ? h('a', { class: 'button button-large', href: `./lesson.html?id=${encodeURIComponent(next.id)}` }, `${verb}: ${next.title}`)
      : h('p', { class: 'course-done' }, 'You have finished every lesson.'));
}

function render() {
  const state = storage.load();
  const { levels, overall } = summarize(curriculum, lessons, state);
  renderResume(state, overall);
  const statuses = lessonStatuses(curriculum, lessons, state);
  let number = 0;
  root.replaceChildren(
    ...curriculum.map((level, index) => {
      const counts = levels[index];
      const headingId = `level-${level.id}`;
      return h('section', { class: 'level', 'aria-labelledby': headingId },
        h('header', { class: 'level-header' },
          h('h2', { id: headingId }, `Level ${index + 1}: ${level.title}`),
          h('p', { class: 'level-count' }, h('span', { class: 'visually-hidden' }, 'Completed lessons: '), `${counts.completed} / ${counts.total}`)),
        h('div', { class: 'level-bar', 'aria-hidden': 'true', style: `--done: ${counts.total ? counts.completed / counts.total : 0}` }),
        h('p', { class: 'level-description' }, level.description),
        h('ol', { class: 'lesson-list', start: String(number + 1) },
          level.lessons.map(entry => lessonItem(entry, ++number, statuses.get(entry.id)))));
    }),
  );
  // Shown only once the map is in place, so the map does not push it out of view as it loads.
  resetSection.hidden = false;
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

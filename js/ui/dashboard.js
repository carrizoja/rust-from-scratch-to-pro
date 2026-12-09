import { createProgressStorage } from '../adapters/storage.js';
import { progressReport } from '../domain/progress.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { curriculum, loadAvailableLessons } from './lessons.js';

const KIND_LABELS = { quiz: 'Quizzes', fill: 'Fill in the blanks', code: 'Code exercises', 'fix-error': 'Compiler error fixes', checkpoint: 'Checkpoints' };
const STATUS_TEXT = { done: 'Completed', next: 'Up next', todo: 'Not started' };

const lessonUrl = id => `./lesson.html?id=${encodeURIComponent(id)}`;
const share = ({ completed, total }) => (total ? completed / total : 0);
// A filled line showing a share; the numbers beside it carry the meaning, so it is decorative.
const bar = counts => h('div', { class: 'level-bar', 'aria-hidden': 'true', style: `--done: ${share(counts)}` });
const count = ({ completed, total }) => `${completed} / ${total}`;

function summary(report) {
  const { lessons, activities, next } = report;
  const started = activities.completed > 0;
  const text = started
    ? ['You have completed ', h('strong', {}, `${lessons.completed} of ${lessons.total}`), ' lessons and ',
      h('strong', {}, `${activities.completed} of ${activities.total}`), ' activities.']
    : [`You have not completed any activities yet. The course has ${lessons.total} lessons and ${activities.total} activities.`];
  return [
    h('p', { class: 'progress-overall' }, ...text),
    next
      ? h('a', { class: 'button button-large', href: lessonUrl(next.id) }, `${started ? 'Continue' : 'Start'}: ${next.title}`)
      : h('p', { class: 'course-done' }, 'You have finished every lesson.'),
  ];
}

function kindsSection(kinds) {
  return h('section', { class: 'dashboard-section', 'aria-labelledby': 'kinds-heading' },
    h('h2', { id: 'kinds-heading' }, 'By activity type'),
    h('ul', { class: 'kind-list' }, kinds.map(tally => h('li', { class: 'kind-item' },
      h('span', { class: 'kind-icon', 'aria-hidden': 'true', html: icon(tally.kind) }),
      h('span', { class: 'kind-label' }, KIND_LABELS[tally.kind]),
      h('span', { class: 'kind-count' }, h('span', { class: 'visually-hidden' }, 'completed: '), count(tally)),
      bar(tally)))));
}

function levelTable(level, index) {
  const headingId = `progress-level-${level.id}`;
  return h('section', { class: 'dashboard-level', 'aria-labelledby': headingId },
    h('header', { class: 'level-header' },
      h('h3', { id: headingId }, `Level ${index + 1}: ${level.title}`),
      h('p', { class: 'level-count' }, h('span', { class: 'visually-hidden' }, 'Completed lessons: '), count(level))),
    h('table', { class: 'lesson-table' },
      h('thead', {}, h('tr', {},
        h('th', { scope: 'col' }, 'Lesson'),
        h('th', { scope: 'col', class: 'is-numeric' }, 'Activities done'),
        h('th', { scope: 'col' }, 'Status'))),
      h('tbody', {}, level.lessons.map(lesson => h('tr', { class: `is-${lesson.status}` },
        h('th', { scope: 'row' }, h('a', { href: lessonUrl(lesson.id) }, lesson.title)),
        h('td', { class: 'is-numeric' }, h('span', { class: 'lesson-activities' }, count(lesson), bar(lesson))),
        h('td', { class: 'lesson-table-status' }, STATUS_TEXT[lesson.status]))))));
}

const storage = createProgressStorage();
const lessons = await loadAvailableLessons();
const report = progressReport(curriculum, lessons, storage.load());

document.querySelector('#dashboard-summary').replaceChildren(...summary(report));
document.querySelector('#dashboard').replaceChildren(
  kindsSection(report.kinds),
  h('section', { class: 'dashboard-section', 'aria-labelledby': 'lessons-heading' },
    h('h2', { id: 'lessons-heading' }, 'By lesson'),
    report.levels.map(levelTable)));

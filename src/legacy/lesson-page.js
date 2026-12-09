import { createProgressStorage } from '../adapters/storage.ts';
import { activityNames, blockId } from '../domain/content.ts';
import { findLesson, lessonNeighbors, lessonPosition } from '../domain/navigation.ts';
import { completeBlock, getDraft, lessonProgress, saveDraft } from '../domain/progress.ts';
import { renderCheckpoint } from './blocks/checkpoint.js';
import { renderCode } from './blocks/code.js';
import { renderDiagram } from './blocks/diagram.js';
import { renderFill } from './blocks/fill.js';
import { renderMcq } from './blocks/mcq.js';
import { renderText } from './blocks/text.js';
import { h } from './dom.js';
import { curriculum, loadLesson } from './lessons.js';

const renderers = { text: renderText, diagram: renderDiagram, mcq: renderMcq, fill: renderFill, code: renderCode, checkpoint: renderCheckpoint };
const storage = createProgressStorage();
const root = document.querySelector('#lesson');
const id = new URLSearchParams(location.search).get('id') ?? '';
const progressText = document.querySelector('#lesson-progress');
const progressBar = document.querySelector('.masthead-bar');
const mapLink = () => h('a', { href: './index.html' }, 'Course map');

function navigation(lessonId) {
  const { previous, next } = lessonNeighbors(curriculum, lessonId);
  const link = (target, rel, label) => target &&
    h('a', { class: `lesson-nav-${rel}`, rel, href: `./lesson.html?id=${encodeURIComponent(target.id)}` },
      h('span', { class: 'lesson-nav-label' }, label), target.title);
  return h('nav', { class: 'lesson-nav', 'aria-label': 'Lesson navigation' },
    link(previous, 'prev', 'Previous lesson'), mapLink(), link(next, 'next', 'Next lesson'));
}

function header(entry, title) {
  const levelNumber = curriculum.indexOf(entry.level) + 1;
  const position = lessonPosition(curriculum, entry.lesson.id);
  return h('header', { class: 'lesson-header' },
    h('h1', {}, title),
    h('p', { class: 'lesson-meta' }, `Level ${levelNumber}: ${entry.level.title} · Lesson ${position.number} of ${position.total}`));
}

function showProgress(lesson) {
  const { completed, total } = lessonProgress(lesson, storage.load());
  if (!total) return;
  const done = completed === total;
  progressText.textContent = done ? 'Lesson complete' : `${completed} of ${total} activities done`;
  progressText.classList.toggle('is-complete', done);
  progressText.hidden = false;
  progressBar.style.setProperty('--done', String(completed / total));
}

function notFound() {
  document.title = 'Lesson not found · Rust from Scratch';
  root.replaceChildren(h('section', { class: 'course-intro' },
    h('h1', {}, 'Lesson not found'),
    h('p', {}, 'There is no lesson with that address.'),
    h('p', {}, h('a', { href: './index.html' }, 'Back to the course map'))));
}

async function render() {
  const entry = findLesson(curriculum, id);
  if (!entry) return notFound();
  const lesson = await loadLesson(id);
  document.title = `${entry.lesson.title} · Rust from Scratch`;
  if (!lesson) {
    root.replaceChildren(header(entry, entry.lesson.title),
      h('p', { class: 'note' }, 'This lesson is coming soon.'), navigation(id));
    return;
  }
  const state = storage.load();
  const names = activityNames(lesson.blocks);
  const blocks = lesson.blocks.map((block, index) => {
    const key = blockId(lesson.id, block);
    return renderers[block.type](block, {
      name: names[index],
      isComplete: state.completedBlocks[key] === true,
      markComplete: () => {
        storage.save(completeBlock(storage.load(), key));
        showProgress(lesson);
      },
      getDraft: () => getDraft(storage.load(), key),
      saveDraft: code => storage.save(saveDraft(storage.load(), key, code)),
    });
  });
  root.replaceChildren(header(entry, lesson.title), h('div', { class: 'lesson-blocks' }, blocks), navigation(lesson.id));
  showProgress(lesson);
}

render().catch(() => {
  root.replaceChildren(h('p', { class: 'note' }, 'This lesson could not be loaded. '), mapLink());
});

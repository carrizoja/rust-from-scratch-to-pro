import { renderMarkdown } from '../../domain/markdown.ts';
import { h, uniqueId } from '../dom.js';
import { blockHeader, completedBadge, createFeedback } from './feedback.js';

// A self-reported milestone: the learner does local work, copies the given files into
// their project, runs the command, then reports it done. Completion is the learner's call.
export function renderCheckpoint(block, context) {
  const id = uniqueId('checkpoint');
  const feedback = createFeedback(`${id}-feedback`);
  const badge = completedBadge(context.isComplete);
  const header = blockHeader(block, badge, context.name);

  const copyText = file => {
    if (!navigator.clipboard?.writeText) {
      feedback.note('Could not copy. Select the text and copy it yourself.');
      return;
    }
    navigator.clipboard.writeText(file.contents).then(
      () => feedback.note(`Copied ${file.path}.`),
      () => feedback.note('Could not copy. Select the text and copy it yourself.'));
  };

  const files = (block.files ?? []).map(file => {
    const copyButton = h('button', { type: 'button', class: 'button button-quiet' }, `Copy ${file.path}`);
    copyButton.addEventListener('click', () => copyText(file));
    return h('figure', { class: 'checkpoint-file' },
      h('figcaption', {}, h('code', {}, file.path), copyButton),
      h('pre', { tabindex: '0' }, h('code', {}, file.contents)));
  });

  const doneButton = h('button', { type: 'button', class: 'button' },
    context.isComplete ? 'Done' : "I've done this");
  // aria-disabled instead of disabled: a disabled button loses keyboard focus the moment
  // it is pressed, which would drop the learner back at the top of the page.
  if (context.isComplete) doneButton.setAttribute('aria-disabled', 'true');
  doneButton.addEventListener('click', () => {
    if (doneButton.getAttribute('aria-disabled') === 'true') return;
    context.markComplete();
    badge.hidden = false;
    doneButton.setAttribute('aria-disabled', 'true');
    doneButton.textContent = 'Done';
    feedback.note('Checkpoint marked as done.');
  });

  return h('section', { class: 'block block-activity block-checkpoint', 'aria-label': header.name },
    header.element,
    h('div', { class: 'prose', html: renderMarkdown(block.instructions) }),
    ...files,
    h('pre', { class: 'checkpoint-command', tabindex: '0' }, h('code', {}, block.command)),
    doneButton,
    feedback.element);
}

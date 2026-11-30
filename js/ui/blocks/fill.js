import { checkFill } from '../../domain/answers.js';
import { renderInline } from '../../domain/markdown.js';
import { h, uniqueId } from '../dom.js';
import { blockHeader, completedBadge, createFeedback } from './feedback.js';

export function renderFill(block, context) {
  const id = uniqueId('fill');
  const feedback = createFeedback(`${id}-feedback`);
  const badge = completedBadge(context.isComplete);
  const header = blockHeader(block, badge, context.name);
  const inputs = block.answers.map((accepted, index) => h('input', {
    type: 'text', class: 'blank', 'aria-label': `Blank ${index + 1} of ${block.answers.length}`,
    'aria-invalid': 'false', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    size: Math.max(4, ...accepted.map(answer => answer.length)) + 2,
  }));
  // Render the whole prompt first, so a blank can sit inside a code span, then swap each
  // {{blank}} marker for its input in document order.
  const prompt = h('p', { class: 'fill-prompt', html: renderInline(block.prompt) });
  const walker = document.createTreeWalker(prompt, NodeFilter.SHOW_TEXT);
  const markers = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.data.includes('{{blank}}')) markers.push(node);
  }
  let next = 0;
  for (const node of markers) {
    node.replaceWith(...node.data.split('{{blank}}').flatMap((text, index) => index ? [inputs[next++], text] : [text]));
  }

  function submit(event) {
    event.preventDefault();
    const { correct, blanks } = checkFill(block, inputs.map(input => input.value));
    blanks.forEach((ok, index) => {
      inputs[index].setAttribute('aria-invalid', String(!ok));
      inputs[index].classList.toggle('is-incorrect', !ok);
    });
    if (correct) {
      feedback.show(true, block.answers.length > 1 ? 'Every blank is right.' : 'The blank is right.', block.explanation);
      context.markComplete();
      badge.hidden = false;
      return;
    }
    const wrong = blanks.filter(ok => !ok).length;
    feedback.show(false, `${wrong} of ${blanks.length} ${blanks.length === 1 ? 'blank is' : 'blanks are'} incorrect. ` +
      'Edit the highlighted blanks and check again.');
    inputs[blanks.indexOf(false)].focus();
  }

  for (const input of inputs) input.setAttribute('aria-describedby', feedback.element.id);
  const form = h('form', { class: 'question', onsubmit: submit },
    prompt,
    h('button', { type: 'submit', class: 'button' }, 'Check answer'));
  return h('section', { class: 'block block-activity block-fill', 'aria-label': header.name }, header.element, form, feedback.element);
}

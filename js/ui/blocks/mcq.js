import { checkMcq } from '../../domain/answers.js';
import { renderInline } from '../../domain/markdown.js';
import { h, uniqueId } from '../dom.js';
import { completedBadge, createFeedback } from './feedback.js';

export function renderMcq(block, context) {
  const name = uniqueId('mcq');
  const feedback = createFeedback(`${name}-feedback`);
  const badge = completedBadge(context.isComplete);
  const options = block.options.map((option, index) => h('label', { class: 'option' },
    h('input', { type: 'radio', name, value: String(index) }),
    h('span', { html: renderInline(option.text) })));

  function submit(event) {
    event.preventDefault();
    const selected = form.querySelector(`input[name="${name}"]:checked`);
    if (!selected) {
      feedback.note('Select an option, then check your answer.');
      return;
    }
    const { correct } = checkMcq(block, Number(selected.value));
    for (const option of options) option.classList.remove('is-correct', 'is-incorrect');
    selected.closest('label').classList.add(correct ? 'is-correct' : 'is-incorrect');
    feedback.show(correct, correct ? 'That is the right answer.' : 'That option is incorrect. Choose another option to try again.',
      block.explanation);
    if (correct) {
      context.markComplete();
      badge.hidden = false;
    }
  }

  const form = h('form', { class: 'question', onsubmit: submit, 'aria-describedby': feedback.element.id },
    h('fieldset', {},
      h('legend', { html: renderInline(block.prompt) }),
      h('div', { class: 'options' }, options)),
    h('button', { type: 'submit', class: 'button' }, 'Check answer'));
  return h('section', { class: 'block block-mcq', 'aria-label': 'Multiple-choice question' }, badge, form, feedback.element);
}

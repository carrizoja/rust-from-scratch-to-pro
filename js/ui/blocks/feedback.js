import { renderInline } from '../../domain/markdown.js';
import { h } from '../dom.js';

// One polite live region per question; replacing its children announces the new result.
export function createFeedback(id) {
  const element = h('div', { class: 'feedback', id, role: 'status' });
  return {
    element,
    show(correct, message, explanation) {
      element.className = `feedback ${correct ? 'is-correct' : 'is-incorrect'}`;
      element.replaceChildren(
        h('p', { class: 'feedback-result' }, h('strong', {}, correct ? 'Correct. ' : 'Not quite. '), message),
        ...(explanation ? [h('p', { class: 'feedback-explanation', html: renderInline(explanation) })] : []));
    },
    note(message) {
      element.className = 'feedback';
      element.replaceChildren(h('p', {}, message));
    },
  };
}

export const completedBadge = done => h('p', { class: 'completed-badge', hidden: !done }, 'Completed');

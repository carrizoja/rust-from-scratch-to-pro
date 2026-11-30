import { renderInline } from '../../domain/markdown.js';
import { exerciseHeading } from '../../domain/content.js';
import { h } from '../dom.js';
import { icon } from '../icons.js';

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

export const completedBadge = done =>
  h('p', { class: 'completed-badge', hidden: !done }, h('span', { html: icon('check') }), 'Completed');

// Header shared by every activity block: an icon and label for the kind of task, an
// optional detail (such as a compiler error code) and the completed badge.
// `name` is the section's accessible name from activityNames; it is numbered when a kind repeats.
export function blockHeader(block, badge, name) {
  const heading = exerciseHeading(block);
  const element = h('header', { class: 'block-header' },
    h('span', { class: 'block-icon', html: icon(heading.kind) }),
    h('p', { class: 'block-title' }, heading.label,
      heading.detail && h('code', { class: 'block-detail' }, heading.detail)),
    badge);
  return { element, kind: heading.kind, name };
}

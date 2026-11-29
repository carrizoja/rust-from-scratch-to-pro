import { renderMarkdown } from '../../domain/markdown.js';
import { h } from '../dom.js';
import { completedBadge } from './feedback.js';

// Read-only preview until the code runner (task group 5) replaces it. Hidden tests are never rendered.
export function renderCode(block, context) {
  return h('section', { class: 'block block-code', 'aria-label': block.kind === 'fix-error' ? 'Fix the compiler error' : 'Code exercise' },
    completedBadge(context.isComplete),
    h('div', { class: 'prose', html: renderMarkdown(block.instructions) }),
    h('pre', { class: 'code-preview' }, h('code', { class: 'language-rust' }, block.starter)),
    h('p', { class: 'note' }, 'Running and checking code is not available yet.'));
}

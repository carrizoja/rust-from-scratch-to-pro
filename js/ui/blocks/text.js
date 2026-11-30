import { renderMarkdown } from '../../domain/markdown.js';
import { h } from '../dom.js';

function normalizeHeadingOrder(container) {
  let previousLevel = 1;
  for (const heading of container.querySelectorAll('h2, h3, h4')) {
    const level = Number(heading.tagName.slice(1));
    const normalizedLevel = Math.min(level, previousLevel + 1);
    if (normalizedLevel !== level) {
      const replacement = h(`h${normalizedLevel}`);
      replacement.append(...heading.childNodes);
      heading.replaceWith(replacement);
    }
    previousLevel = normalizedLevel;
  }
}

// A code sample that scrolls sideways (long lines on a phone) must take keyboard focus,
// or keyboard users cannot reach the hidden part. Samples that fit stay out of the tab order.
const scrollFocus = typeof ResizeObserver === 'function' ? new ResizeObserver(entries => {
  for (const { target } of entries) {
    if (target.scrollWidth > target.clientWidth) target.setAttribute('tabindex', '0');
    else target.removeAttribute('tabindex');
  }
}) : null;

export function renderText(block) {
  const element = h('div', { class: 'block block-text prose', html: renderMarkdown(block.markdown) });
  normalizeHeadingOrder(element);
  for (const pre of element.querySelectorAll('pre')) {
    if (scrollFocus) scrollFocus.observe(pre);
    else pre.setAttribute('tabindex', '0');
  }
  return element;
}

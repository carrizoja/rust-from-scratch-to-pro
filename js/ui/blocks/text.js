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

export function renderText(block) {
  const element = h('div', { class: 'block block-text prose', html: renderMarkdown(block.markdown) });
  normalizeHeadingOrder(element);
  return element;
}

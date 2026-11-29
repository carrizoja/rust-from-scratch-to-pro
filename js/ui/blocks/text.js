import { renderMarkdown } from '../../domain/markdown.js';
import { h } from '../dom.js';

export const renderText = block => h('div', { class: 'block block-text prose', html: renderMarkdown(block.markdown) });

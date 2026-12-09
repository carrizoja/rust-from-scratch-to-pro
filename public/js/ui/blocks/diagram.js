import { renderInline } from '../../domain/markdown.js';
import { h, uniqueId } from '../dom.js';
import { diagrams } from '../diagrams.js';

export function renderDiagram(block) {
  const diagram = Object.hasOwn(diagrams, block.diagramId) ? diagrams[block.diagramId] : null;
  const caption = h('figcaption', { html: renderInline(block.caption) });
  if (!diagram) {
    return h('figure', { class: 'block block-diagram' }, h('p', { class: 'note' }, 'This diagram is unavailable.'), caption);
  }

  const id = uniqueId('diagram');
  const canvas = h('div', { class: 'diagram-canvas' });
  const description = h('p', { class: 'diagram-step', id: `${id}-step`, 'aria-live': 'polite' });
  const steps = diagram.steps;
  let current = 0;

  const show = index => {
    current = index;
    const step = steps[current];
    // Diagram SVG is authored in js/ui/diagrams.js, never taken from lesson content.
    // A step may add a narrow layout; CSS shows exactly one of the two by the column's width.
    canvas.innerHTML = step.svg + (step.narrowSvg ?? '');
    const svgs = canvas.querySelectorAll(':scope > svg');
    for (const svg of svgs) {
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-labelledby', description.id);
    }
    if (step.narrowSvg) {
      svgs[0].classList.add('diagram-wide');
      svgs[1].classList.add('diagram-narrow');
    }
    if (steps.length > 1) {
      description.replaceChildren(
        h('span', { class: 'diagram-step-count' }, `Step ${current + 1} of ${steps.length}:`), ' ',
        h('span', { html: renderInline(step.description) }));
    } else {
      description.replaceChildren(h('span', { html: renderInline(step.description) }));
    }
    if (controls) {
      previous.disabled = current === 0;
      next.disabled = current === steps.length - 1;
    }
  };

  const previous = h('button', { type: 'button', class: 'button button-secondary', onclick: () => show(current - 1) }, 'Previous step');
  const next = h('button', { type: 'button', class: 'button', onclick: () => show(current + 1) }, 'Next step');
  const controls = steps.length > 1 ? h('div', { class: 'diagram-controls' }, previous, next) : null;
  show(0);
  return h('figure', { class: 'block block-diagram' }, canvas, description, controls, caption);
}

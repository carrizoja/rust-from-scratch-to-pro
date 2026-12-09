import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagrams } from '../public/js/ui/diagrams.js';

const viewBox = svg => svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
const activeLabels = svg => [...svg.matchAll(/class="node is-active">.*?<text[^>]*>([^<]+)</gs)].map(match => match[1]);
const markerIds = svg => [...svg.matchAll(/<marker id="([^"]+)"/g)].map(match => match[1]);

test('every diagram has a stacked version for narrow screens that tracks the same step', () => {
  for (const step of Object.values(diagrams).flatMap(diagram => diagram.steps)) {
    assert.ok(step.narrowSvg, 'every step has a narrow SVG');
    const [width, height] = viewBox(step.narrowSvg);
    assert.ok(height > width, 'the narrow SVG is taller than wide');
    assert.deepEqual(activeLabels(step.narrowSvg), activeLabels(step.svg));
    for (const id of markerIds(step.narrowSvg)) assert.ok(!markerIds(step.svg).includes(id), `marker id ${id} is unique`);
  }
});

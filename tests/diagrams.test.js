import assert from 'node:assert/strict';
import { test } from 'node:test';
import { diagrams } from '../js/ui/diagrams.js';

const viewBox = svg => svg.match(/viewBox="0 0 (\d+) (\d+)"/).slice(1).map(Number);
const activeLabel = svg => svg.match(/class="node is-active">.*?<text[^>]*>([^<]+)</s)[1];
const markerIds = svg => [...svg.matchAll(/<marker id="([^"]+)"/g)].map(match => match[1]);

test('the cargo flow has a stacked version for narrow screens that tracks the same step', () => {
  for (const step of diagrams['cargo-run-flow'].steps) {
    assert.ok(step.narrowSvg, 'every step has a narrow SVG');
    const [width, height] = viewBox(step.narrowSvg);
    assert.ok(height > width, 'the narrow SVG is taller than wide');
    assert.equal(activeLabel(step.narrowSvg), activeLabel(step.svg));
    for (const id of markerIds(step.narrowSvg)) assert.ok(!markerIds(step.svg).includes(id), `marker id ${id} is unique`);
  }
});

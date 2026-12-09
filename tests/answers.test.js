import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkFill, checkMcq } from '../public/js/domain/answers.js';

const mcq = { options: [{ text: 'mut', correct: true }, { text: 'const', correct: false }] };
const fill = { answers: [['run'], ['build', 'b']] };

test('mcq reports the correct option as correct', () => {
  assert.deepEqual(checkMcq(mcq, 0), { correct: true });
});

test('mcq reports a wrong or missing option as incorrect', () => {
  assert.deepEqual(checkMcq(mcq, 1), { correct: false });
  assert.deepEqual(checkMcq(mcq, 5), { correct: false });
});

test('fill ignores leading and trailing whitespace and accepts any listed answer', () => {
  assert.deepEqual(checkFill(fill, ['  run ', '\tb\n']), { correct: true, blanks: [true, true] });
});

test('fill flags each wrong blank and keeps case and inner spaces significant', () => {
  assert.deepEqual(checkFill(fill, ['Run', 'bu ild']), { correct: false, blanks: [false, false] });
  assert.deepEqual(checkFill(fill, ['run', '']), { correct: false, blanks: [true, false] });
});

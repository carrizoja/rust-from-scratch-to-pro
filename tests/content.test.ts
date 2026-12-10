import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activityNames, exerciseHeading, validateContent } from '../src/domain/content.ts';
import type { Block, Curriculum, Lesson } from '../src/domain/types.ts';

const lesson = (blocks: unknown[] = [{ type: 'text', key: 'intro', markdown: 'Hello' }]): Lesson =>
  ({ id: 'hello', title: 'Hello', description: 'Start here.', blocks: blocks as Block[] });
const curriculum = [{ id: 'first', title: 'First', description: 'Start here.', lessons: [
  { id: 'hello', title: 'Hello', description: 'Start here.' },
  { id: 'next', title: 'Next', description: 'Continue.', planned: true },
] }] as Curriculum;

test('preserves declared order and allows explicitly planned lessons', () => {
  assert.deepEqual(validateContent(curriculum, [lesson()]), []);
  assert.deepEqual(curriculum[0].lessons.map(({ id }) => id), ['hello', 'next']);
});

test('rejects duplicate lesson IDs and missing required modules', () => {
  assert.match(validateContent(curriculum, [lesson(), lesson()]).join(), /Duplicate lesson.*hello/);
  assert.match(validateContent(curriculum, []).join(), /hello.*missing/);
});

test('reports unknown block types and duplicate keys with the block position', () => {
  assert.match(validateContent(curriculum, [lesson([{ type: 'unknown', key: 'a' }])]).join(), /hello block 1.*type/);
  const block = lesson().blocks[0];
  assert.match(validateContent(curriculum, [lesson([block, block])]).join(), /hello block 2.*Duplicate/);
});

test('MCQ requires exactly one correct option', () => {
  for (const flags of [[false, false], [true, true]]) {
    const block = { type: 'mcq', key: 'q', prompt: 'Pick one.', explanation: 'Reason.',
      options: flags.map((correct, i) => ({ text: String(i), correct })) };
    assert.match(validateContent(curriculum, [lesson([block])]).join(), /hello block 1.*exactly one/);
    block.options[0].correct = !block.options[1].correct;
    assert.deepEqual(validateContent(curriculum, [lesson([block])]), []);
  }
});

test('fill answers cover each blank; code fields must be present', () => {
  const fill = { type: 'fill', key: 'f', prompt: 'Use {{blank}}.', explanation: 'Reason.', answers: [[]] as string[][] };
  const code = { type: 'code', key: 'c', kind: 'fix-error', instructions: 'Fix it.',
    starter: 'broken', tests: 'test body', solution: 'fixed' };
  assert.match(validateContent(curriculum, [lesson([fill])]).join(), /accepted answers/);
  fill.answers = [['let']];
  assert.deepEqual(validateContent(curriculum, [lesson([fill, code])]), []);
  for (const field of ['starter', 'tests', 'solution']) {
    assert.match(validateContent(curriculum, [lesson([{ ...code, [field]: '' }])]).join(), new RegExp(field));
  }
});

test('exerciseHeading names each activity type and pulls the compiler error code for fix-error exercises', () => {
  assert.deepEqual(exerciseHeading({ type: 'mcq' } as unknown as Block), { kind: 'quiz', label: 'Quiz', detail: null });
  assert.deepEqual(exerciseHeading({ type: 'fill', answers: [['a']] } as unknown as Block), { kind: 'fill', label: 'Fill in the blank', detail: null });
  assert.deepEqual(exerciseHeading({ type: 'fill', answers: [['a'], ['b']] } as unknown as Block), { kind: 'fill', label: 'Fill in the blanks', detail: null });
  assert.deepEqual(exerciseHeading({ type: 'code', instructions: 'Write it.' } as unknown as Block), { kind: 'code', label: 'Code exercise', detail: null });
  assert.deepEqual(exerciseHeading({ type: 'code', kind: 'fix-error', instructions: 'The compiler reports **error[E0382]: use of moved value**.' } as unknown as Block),
    { kind: 'fix-error', label: 'Fix the compiler error', detail: 'E0382' });
  assert.deepEqual(exerciseHeading({ type: 'code', kind: 'fix-error', instructions: 'It does not compile.' } as unknown as Block),
    { kind: 'fix-error', label: 'Fix the compiler error', detail: null });
  assert.deepEqual(exerciseHeading({ type: 'checkpoint' } as unknown as Block),
    { kind: 'checkpoint', label: 'Checkpoint', detail: null });
});

test('fill prompts close every inline code span, and blanks may sit inside one', () => {
  const fill = { type: 'fill', key: 'f', prompt: 'Run `cargo {{blank}}.', explanation: 'Reason.', answers: [['run']] };
  assert.match(validateContent(curriculum, [lesson([fill])]).join(), /hello block 1.*code span/);
  fill.prompt = 'Run `cargo {{blank}}` or `let b = a.{{blank}}();`.';
  fill.answers = [['run'], ['clone']];
  assert.deepEqual(validateContent(curriculum, [lesson([fill])]), []);
});

test('activityNames numbers repeated activity names so each section label is unique', () => {
  const blocks = [
    { type: 'text', key: 't' },
    { type: 'mcq', key: 'a' },
    { type: 'fill', key: 'b', answers: [['x']] },
    { type: 'mcq', key: 'c' },
    { type: 'code', key: 'd', kind: 'fix-error', instructions: 'error[E0382]' },
    { type: 'code', key: 'e' },
  ] as unknown as Block[];
  assert.deepEqual(activityNames(blocks),
    [null, 'Quiz 1', 'Fill in the blank', 'Quiz 2', 'Fix the compiler error E0382', 'Code exercise']);
});

test('checkpoint blocks need instructions, a command and well-formed files', () => {
  const base = { type: 'checkpoint', key: 'cp', instructions: 'Do the thing.', command: 'cargo test' };
  assert.deepEqual(validateContent(curriculum, [lesson([base])]), []);
  assert.deepEqual(validateContent(curriculum,
    [lesson([{ ...base, files: [{ path: 'tests/m.rs', contents: 'fn main() {}' }] }])]), []);
  assert.match(validateContent(curriculum, [lesson([{ ...base, instructions: '' }])]).join(),
    /Expected nonempty instructions/);
  assert.match(validateContent(curriculum, [lesson([{ ...base, command: '' }])]).join(),
    /Expected nonempty command/);
  for (const files of [
    'nope',
    [{ path: '', contents: 'x' }],
    [{ path: '/tmp/x.rs', contents: 'x' }],
    [{ path: '../x.rs', contents: 'x' }],
    [{ path: 'x.rs', contents: '' }],
  ]) {
    assert.match(validateContent(curriculum, [lesson([{ ...base, files }])]).join(),
      /Expected files with a relative path and contents/);
  }
});

test('activityNames numbers checkpoints so each checkpoint section label is unique', () => {
  assert.deepEqual(activityNames([
    { type: 'checkpoint', key: 'a' },
    { type: 'checkpoint', key: 'b' },
  ] as unknown as Block[]), ['Checkpoint 1', 'Checkpoint 2']);
});

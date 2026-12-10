import assert from 'node:assert/strict';
import { test } from 'node:test';
import { verifyLessons } from '../scripts/verify-solutions.ts';
import type { ExecuteResult } from '../src/adapters/playground-client.ts';
import type { Lesson } from '../src/domain/types.ts';

type ExecuteFn = (request: { code: string; tests: boolean }) => Promise<ExecuteResult>;

test('grades reference solutions and confirms fix-error starters do not compile', async () => {
  const calls: Array<{ code: string; tests: boolean }> = [];
  const lessons = [{ id: 'lesson', blocks: [
    { type: 'code', key: 'regular', solution: 'fn regular() {}', tests: '#[test]\nfn regular_works() {}' },
    { type: 'code', key: 'repair', kind: 'fix-error', starter: 'fn main( {',
      solution: 'fn repaired() {}', tests: '#[test]\nfn repaired_works() {}' },
  ] }] as unknown as Lesson[];
  const executeFn: ExecuteFn = async request => {
    calls.push(request);
    return request.code === 'fn main( {'
      ? { kind: 'compile-error', stdout: '', stderr: 'error: unclosed delimiter\nerror: could not compile `playground`' }
      : { kind: 'ok', stdout: '', stderr: '' };
  };

  assert.deepEqual(await verifyLessons(lessons, executeFn), { errors: [], exercises: 2 });
  assert.equal(calls.length, 3);
  assert.equal(calls[0].tests, true);
  assert.match(calls[0].code, /mod hidden_tests/);
  assert.deepEqual(calls[2], { code: 'fn main( {', tests: false });
});

test('reports a failed solution and a fix-error starter that compiles', async () => {
  const lesson = { id: 'lesson', blocks: [{ type: 'code', key: 'repair', kind: 'fix-error',
    starter: 'fn main() {}', solution: 'fn main() {}', tests: '#[test]\nfn fails() {}' }] } as unknown as Lesson;
  const executeFn: ExecuteFn = async ({ tests }) => tests
    ? { kind: 'test-failed', stdout: '', stderr: '', failingTests: ['fails'] }
    : { kind: 'ok', stdout: '', stderr: '' };

  assert.deepEqual(await verifyLessons([lesson], executeFn), {
    exercises: 1,
    errors: [
      'lesson#repair: reference solution failed (test-failed)',
      'lesson#repair: fix-error starter must fail to compile (got ok)',
    ],
  });
});

test('does not accept a runtime panic as a fix-error compiler failure', async () => {
  const lesson = { id: 'lesson', blocks: [{ type: 'code', key: 'repair', kind: 'fix-error',
    starter: 'fn main() { panic!("boom"); }', solution: 'fn main() {}', tests: '#[test]\nfn works() {}' }] } as unknown as Lesson;
  const executeFn: ExecuteFn = async ({ tests }) => tests
    ? { kind: 'ok', stdout: '', stderr: '' }
    : { kind: 'compile-error', stdout: '', stderr: "Finished `dev` profile\nthread 'main' panicked at src/main.rs:1:13:\nboom\n" };

  assert.deepEqual(await verifyLessons([lesson], executeFn), {
    exercises: 1,
    errors: ['lesson#repair: fix-error starter must fail to compile (got runtime failure)'],
  });
});

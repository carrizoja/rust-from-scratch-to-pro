import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { findCargo, verifyCapstone } from '../scripts/verify-capstone.js';

test('writes files from all earlier milestones before running cargo test', async t => {
  const milestones = [
    { number: 1, lessonId: 'leave-the-browser', files: [{ path: 'tests/m1.rs', contents: 'one' }], final: false },
    { number: 2, lessonId: 'model-and-commands', files: [{ path: 'tests/m2.rs', contents: 'two' }], final: false },
    { number: 3, lessonId: 'save-to-disk', files: [{ path: 'tests/m3.rs', contents: 'three' }], final: true },
  ];
  const dirs = [];
  const run = async () => ({ code: 0, output: '' });
  const prepare = async number => {
    const dir = await mkdtemp(join(tmpdir(), 'capstone-test-'));
    dirs.push({ number, dir });
    t.after(() => rm(dir, { recursive: true, force: true }));
    return dir;
  };
  assert.deepEqual(await verifyCapstone(milestones, { run, prepare }), { errors: [], milestones: 3 });
  const third = dirs.find(entry => entry.number === 3).dir;
  assert.equal(await readFile(join(third, 'tests/m1.rs'), 'utf8'), 'one');
  assert.equal(await readFile(join(third, 'tests/m2.rs'), 'utf8'), 'two');
  assert.equal(await readFile(join(third, 'tests/m3.rs'), 'utf8'), 'three');
});

test('runs fmt and clippy only for the final milestone', async () => {
  const milestones = [
    { number: 1, lessonId: 'one', files: [], final: false },
    { number: 2, lessonId: 'two', files: [], final: true },
  ];
  const runs = [];
  const run = async (dir, args) => { runs.push(args); return { code: 0, output: '' }; };
  const prepare = async number => `milestone-${number}`;
  await verifyCapstone(milestones, { run, prepare });
  assert.deepEqual(runs, [['test'], ['fmt', '--check'], ['clippy', '--', '-D', 'warnings'], ['test']]);
});

test('reports the milestone and command that failed', async () => {
  const milestones = [
    { number: 1, lessonId: 'leave-the-browser', files: [], final: false },
    { number: 2, lessonId: 'model-and-commands', files: [], final: false },
    { number: 3, lessonId: 'save-to-disk', files: [], final: true },
  ];
  const output = Array.from({ length: 22 }, (_, i) => `line ${i + 1}`).join('\n');
  const run = async (dir, args) =>
    (dir === 'milestone-2' && args.join(' ') === 'test') ? { code: 101, output } : { code: 0, output: '' };
  const prepare = async number => `milestone-${number}`;
  const result = await verifyCapstone(milestones, { run, prepare });
  assert.equal(result.milestones, 3);
  assert.deepEqual(result.errors,
    [`milestone 2 (model-and-commands): cargo test failed\n${output.split('\n').slice(-20).join('\n')}`]);
});

test('findCargo prefers CARGO, then PATH, then ~/.cargo/bin', () => {
  const exists = path => path === '/bin/cargo' || path === '/home/me/.cargo/bin/cargo';
  assert.equal(findCargo({ CARGO: '/custom/cargo' }, exists), '/custom/cargo');
  assert.equal(findCargo({ PATH: '/usr/bin:/bin:/sbin' }, exists), '/bin/cargo');
  assert.equal(findCargo({ HOME: '/home/me', PATH: '/usr/bin:/sbin' }, exists), '/home/me/.cargo/bin/cargo');
  assert.equal(findCargo({ HOME: '/home/me', PATH: '/usr/bin:/sbin' }, () => false), null);
});

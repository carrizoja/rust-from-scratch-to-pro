import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

test('validates the authoring example and rejects a broken lesson at its block position', t => {
  const root = mkdtempSync(join(tmpdir(), 'rust-course-content-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'lessons'));
  writeFileSync(join(root, 'package.json'), '{"type":"module"}');
  const doc = readFileSync(new URL('../docs/authoring-lessons.md', import.meta.url), 'utf8');
  const example = doc.split('```js\n')[1].split('```')[0];
  const path = join(root, 'lessons/fix-mutability.js');
  writeFileSync(join(root, 'curriculum.js'), `export default [{
    id: 'level', title: 'Level', description: 'Example level.',
    lessons: [{ id: 'fix-mutability', title: 'Fix mutability', description: 'Example lesson.' }],
  }];`);
  const script = fileURLToPath(new URL('../scripts/validate-content.js', import.meta.url));
  const run = () => spawnSync(process.execPath, [script, root], { encoding: 'utf8' });
  writeFileSync(path, example);
  const valid = run();
  assert.ifError(valid.error);
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /Validated 1 lesson module/);
  writeFileSync(path, example.replace("type: 'mcq'", "type: 'invalid'"));
  const invalid = run();
  assert.ifError(invalid.error);
  assert.equal(invalid.status, 1, invalid.stdout);
  assert.match(invalid.stderr, /Lesson fix-mutability block 2: Unsupported block type/);
});

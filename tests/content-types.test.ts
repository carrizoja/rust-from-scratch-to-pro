import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

test('a block missing a required field is a type error (tsc fixture)', () => {
  const tsc = fileURLToPath(new URL('../node_modules/typescript/lib/tsc.js', import.meta.url));
  const config = fileURLToPath(new URL('./fixtures/tsconfig.json', import.meta.url));
  const result = spawnSync(process.execPath, [tsc, '-p', config], { encoding: 'utf8' });
  assert.ifError(result.error);
  assert.notEqual(result.status, 0, `expected tsc to fail, got exit 0\n${result.stdout}`);
  const output = `${result.stdout}\n${result.stderr}`;
  assert.match(output, /explanation/, output);
  assert.match(output, /missing|not assignable|Property/i, output);
});

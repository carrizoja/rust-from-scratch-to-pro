import assert from 'node:assert/strict';
import { test } from 'node:test';
import { composeHiddenTests } from '../public/js/domain/hidden-tests.js';

test('composes learner code with hidden tests in a cfg(test) module', () => {
  assert.equal(composeHiddenTests('fn answer() -> u8 { 42 }', '#[test]\nfn works() {}'),
    'fn answer() -> u8 { 42 }\n\n#[cfg(test)]\nmod hidden_tests {\n    use super::*;\n\n#[test]\nfn works() {}\n}\n');
});

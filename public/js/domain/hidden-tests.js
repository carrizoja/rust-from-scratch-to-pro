export function composeHiddenTests(learnerCode, tests) {
  return `${learnerCode}\n\n#[cfg(test)]\nmod hidden_tests {\n    use super::*;\n\n${tests}\n}\n`;
}

export function composeHiddenTests(learnerCode: string, tests: string): string {
  return `${learnerCode}\n\n#[cfg(test)]\nmod hidden_tests {\n    use super::*;\n\n${tests}\n}\n`;
}

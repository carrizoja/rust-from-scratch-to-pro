export function checkMcq(block, selectedIndex) {
  return { correct: block.options[selectedIndex]?.correct === true };
}

export function checkFill(block, values) {
  const blanks = block.answers.map((accepted, index) =>
    accepted.some(answer => answer.trim() === String(values[index] ?? '').trim()));
  return { correct: blanks.every(Boolean), blanks };
}

import type { FillBlock, McqBlock } from './types.ts';

export function checkMcq(block: McqBlock, selectedIndex: number): { correct: boolean } {
  return { correct: block.options[selectedIndex]?.correct === true };
}

export function checkFill(block: FillBlock, values: string[]): { correct: boolean; blanks: boolean[] } {
  const blanks = block.answers.map((accepted, index) =>
    accepted.some(answer => answer.trim() === String(values[index] ?? '').trim()));
  return { correct: blanks.every(Boolean), blanks };
}

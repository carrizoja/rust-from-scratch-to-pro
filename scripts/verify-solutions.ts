import { readdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { execute } from '../src/adapters/playground-client.ts';
import type { ExecuteResult } from '../src/adapters/playground-client.ts';
import { composeHiddenTests } from '../src/domain/hidden-tests.ts';
import type { Block, CodeBlock, Lesson } from '../src/domain/types.ts';

const containsCompilerDiagnostic = (stderr: string): boolean =>
  /^error(?:\[E\d{4}\])?:/m.test(stderr) && /(?:could not compile|aborting due to)/.test(stderr);

const isCodeBlock = (block: Block): block is CodeBlock => block.type === 'code';

type ExecuteFn = (request: { code: string; tests: boolean }) => Promise<ExecuteResult>;

export async function verifyLessons(lessons: Lesson[], executeFn: ExecuteFn = execute):
  Promise<{ errors: string[]; exercises: number }> {
  const errors: string[] = [];
  let exercises = 0;
  for (const lesson of lessons) {
    for (const block of lesson.blocks.filter(isCodeBlock)) {
      exercises += 1;
      const label = `${lesson.id}#${block.key}`;
      const solution = await executeFn({ code: composeHiddenTests(block.solution, block.tests), tests: true });
      if (solution.kind !== 'ok') errors.push(`${label}: reference solution failed (${solution.kind})`);

      if (block.kind === 'fix-error') {
        const starter = await executeFn({ code: block.starter, tests: false });
        if (starter.kind !== 'compile-error' || !containsCompilerDiagnostic(starter.stderr)) {
          const actual = starter.kind === 'compile-error' ? 'runtime failure' : starter.kind;
          errors.push(`${label}: fix-error starter must fail to compile (got ${actual})`);
        }
      }
    }
  }
  return { errors, exercises };
}

async function loadLessons(): Promise<Lesson[]> {
  const directory = new URL('../src/content/lessons/', import.meta.url);
  const files = (await readdir(directory)).filter(file => file.endsWith('.ts')).sort();
  return Promise.all(files.map(async file =>
    (await import(new URL(encodeURIComponent(file), directory).href) as { default: Lesson }).default));
}

async function main(): Promise<void> {
  try {
    const result = await verifyLessons(await loadLessons());
    if (result.errors.length) {
      console.error(result.errors.join('\n'));
      process.exitCode = 1;
    } else {
      console.log(`Verified ${result.exercises} reference solution(s) with the Rust Playground.`);
    }
  } catch (error) {
    console.error(`Could not verify solutions: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

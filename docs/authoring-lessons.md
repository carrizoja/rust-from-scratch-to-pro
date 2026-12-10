# Author a lesson

1. Define its stable ID, title, and description in `content/curriculum.ts`. Array order determines the course order.
2. Save the default export as `content/lessons/<id>.ts`. Match the ID to the filename and remove the planned flag (or set it to false) so validation requires the module. Import `Lesson` from `../../domain/types.ts` and end the default export with `satisfies Lesson` so `npm run typecheck` catches missing or mistyped block fields.
3. Run `npm run validate` and `npm run typecheck`. The validator checks every existing module and reports block positions starting at 1. An omitted module is allowed only for an entry explicitly marked `planned: true`.

## Block fields

Every block needs a `type` and a unique, stable `key` within its lesson. Use lowercase, hyphen-separated IDs and keys. Do not rename a key when rearranging blocks: progress and drafts use `<lessonId>#<key>`.

| Type | Fields |
| --- | --- |
| `text` | `markdown`: Markdown-lite text. |
| `diagram` | `diagramId`: built-in diagram identifier; `caption`: text describing what the diagram shows. |
| `mcq` | `prompt`, `explanation`, and at least two `options` of shape `{ text, correct }`. Exactly one option has `correct: true`. |
| `fill` | `prompt` with one or more `{{blank}}` markers, `answers` (one list of accepted strings per marker, in order), and `explanation`. Keep each `{{blank}}` outside backticks: the prompt is split at every marker, so a blank inside inline code breaks the code formatting. |
| `code` | `instructions`, `starter`, `tests`, `solution`, and optional `kind: 'fix-error'`. |
| `checkpoint` | `instructions` (Markdown-lite), `command` (what to run locally), and optional `files`: a list of `{ path, contents }` to copy into the learner's project. |

For `fix-error`, write a starter with an intentional compiler error. The reference solution must compile and pass every hidden test. Store Rust test functions in `tests`, not a test module wrapper. Content validation checks fields, not Rust compilation or grading.

For `checkpoint`, `instructions` and `command` must be non-empty. Each `files` entry needs a non-empty, relative `path` (no leading `/` and no `..` segment) and non-empty `contents`. A checkpoint counts as an activity and is completed when the learner reports it done; it has no undo beyond the global reset.

## Example

```ts
import type { Lesson } from '../../domain/types.ts';

export default {
  id: 'fix-mutability',
  title: 'Fix an immutable binding',
  description: 'Learn why reassigning a binding requires mut.',
  blocks: [
    { type: 'text', key: 'intro', markdown: 'Rust bindings are immutable by default.' },
    {
      type: 'mcq', key: 'keyword', prompt: 'Which keyword makes a binding mutable?',
      options: [{ text: 'mut', correct: true }, { text: 'const', correct: false }],
      explanation: 'Use let mut to allow reassignment.',
    },
    {
      type: 'code', key: 'fix', kind: 'fix-error',
      instructions: 'Fix the compiler error without changing the final value.',
      starter: 'fn count() -> i32 { let n = 1; n += 1; n }\nfn main() {}',
      tests: '#[test]\nfn returns_two() { assert_eq!(count(), 2); }',
      solution: 'fn count() -> i32 { let mut n = 1; n += 1; n }\nfn main() {}',
    },
  ],
} satisfies Lesson;
```

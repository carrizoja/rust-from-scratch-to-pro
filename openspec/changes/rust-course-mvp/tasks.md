# Tasks

## 1. Project scaffolding

- [x] 1.1 Create the directory layout from design.md (`index.html`, `lesson.html`, `css/`, `js/domain`, `js/adapters`, `js/ui/blocks`, `content/lessons`, `tests/`, `scripts/`) and verify `python3 -m http.server` serves `index.html` without console errors
- [x] 1.2 Add `package.json` with `"type": "module"` and scripts `test` (`node --test tests/`), `validate` and `verify:solutions` (no dependencies), and verify `npm test` runs (zero tests OK)
- [x] 1.3 Add CSS design tokens, base styles and component styles (light/dark via `prefers-color-scheme`, visible focus states) and verify both themes render on `index.html`

## 2. Curriculum model and content validation (course-content)

- [x] 2.1 Implement the curriculum and block model plus validation rules (unique ids, known block types, MCQ exactly one correct option, fill blanks with accepted answers, code blocks with starter/tests/solution) in `js/domain`, with `node:test` cases for every validation scenario in `specs/course-content/spec.md`, and verify `npm test` passes
- [x] 2.2 Implement `scripts/validate-content.js` that loads `content/curriculum.js` and all lessons and reports errors with lesson id and block position, and verify it fails on a deliberately broken fixture and passes on valid content
- [x] 2.3 Add `content/curriculum.js` with Level 1 and Level 2 and their 12 lesson ids in order, plus one placeholder lesson module, and verify `npm run validate` passes
- [x] 2.4 Document the lesson authoring format (block types, fields, keys, fix-error challenges) in `docs/authoring-lessons.md` and verify the documented example lesson validates

## 3. Learner progress (learner-progress)

- [x] 3.1 Implement the storage adapter (versioned `rust-course:v1` key, safe fallback for unavailable or corrupted storage) and progress rules (block completion, derived lesson completion, per-level and total summary, drafts, reset) with `node:test` cases covering every scenario in `specs/learner-progress/spec.md`, and verify `npm test` passes

## 4. Lesson player (lesson-player)

- [ ] 4.1 Implement the course map page (levels, lessons, completion indicators, "n / total" per level and overall, reset with confirmation) and verify manually in the browser against the course map and progress scenarios
- [ ] 4.2 Implement the lesson page shell (load lesson by `?id=`, "lesson not found" state, previous/next/course-map navigation) and verify manually with the first, last, and an unknown id
- [ ] 4.3 Implement the `text` and `diagram` block renderers (safe Markdown-lite rendering without raw HTML injection, SVG diagrams with text alternatives and optional stepping) with `node:test` cases for the Markdown-lite renderer escaping, and verify `npm test` passes
- [ ] 4.4 Implement answer checking in `js/domain` (MCQ, fill-in-the-blank trimming) with `node:test` cases, and the `mcq` and `fill` block renderers with feedback, retry, explanations, `aria-live` announcements and keyboard operation, and verify `npm test` passes plus a keyboard-only manual check

## 5. Code runner (code-runner)

- [ ] 5.1 Implement `js/adapters/playground-client.js` (stable/debug/2021/bin request body with only code and settings, 20 s `AbortController` timeout, result kinds ok/compile-error/test-failed/unavailable/rate-limited, failing-test-name parsing from `test hidden_tests::<name> ... FAILED`) with `node:test` cases using a mocked `fetch` for each kind, and verify `npm test` passes
- [ ] 5.2 Implement hidden-test composition (learner code + `#[cfg(test)] mod hidden_tests { use super::*; ... }`) in `js/domain` with a `node:test` case, and verify `npm test` passes
- [ ] 5.3 Load CodeMirror 6 with Rust highlighting via a pinned import map, with a `<textarea>` fallback when it fails to load, and verify both paths manually (block the CDN in DevTools for the fallback)
- [ ] 5.4 Implement the `code` block renderer (Run, Check, Reset, output panel, loading state with disabled controls, friendly unavailable/rate-limit messages with retry, draft persistence, completion on pass, hidden tests never rendered) and verify manually: a passing check, a failing test, a compile error showing its `E0xxx` code, and offline mode
- [ ] 5.5 Implement `scripts/verify-solutions.js` that grades every reference solution against its hidden tests and confirms each fix-error starter fails to compile, and verify it runs against the placeholder lesson

## 6. Level 1 content — Beginner (course-content)

- [ ] 6.1 Write lessons "Hello Cargo & Rust", "Variables & mutability" and "Scalar & compound types" (text, at least one MCQ or fill, at least one code exercise each) and verify `npm run validate` and `npm run verify:solutions` pass
- [ ] 6.2 Write lessons "Functions & expressions", "Control flow" and "String basics" and verify `npm run validate` and `npm run verify:solutions` pass

## 7. Level 2 content — Core (course-content)

- [ ] 7.1 Build the stack/heap ownership and reference diagrams and write lessons "Ownership & moves" and "Borrowing & references" (including at least one fix-the-compiler-error challenge each) and verify `npm run validate` and `npm run verify:solutions` pass
- [ ] 7.2 Write lessons "Slices", "Structs & methods", "Enums & Option" and "match & if let" and verify `npm run validate` and `npm run verify:solutions` pass

## 8. Integration and deployment

- [ ] 8.1 Walk through all 12 lessons end to end in the browser (answer every question, pass every exercise) and verify every lesson and the course map show completed, then reset progress and verify it clears
- [ ] 8.2 Write `README.md` (what the course is, how to run locally with a static server, how to run tests and content scripts, GitHub Pages deployment) and verify the documented local-run command works as written
- [ ] 8.3 Run an accessibility audit (Lighthouse or equivalent) on the course map and one lesson page and verify no critical issues remain

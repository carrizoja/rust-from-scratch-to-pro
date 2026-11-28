# Design

## Context

The repository is empty apart from tooling config. See proposal.md (Why) for motivation and the specs under `specs/` for required behavior. Constraints: vanilla HTML/CSS/JavaScript, no framework, runnable without a build step, static hosting (GitHub Pages), real Rust compilation via the public Rust Playground (`POST https://play.rust-lang.org/execute`, `access-control-allow-origin: *`, verified 2026-11-28).

## Goals / Non-Goals

**Goals:**
- Content (curriculum + lessons) is pure data, separate from rendering, so Levels 3–5 can be added without touching the platform.
- The Playground is behind a single adapter so it can be replaced (self-hosted Playground, WASM toolchain) later.
- Pure logic (validation, grading-output parsing, progress) is testable in Node without a browser.

**Non-Goals:**
- No accounts, backend, or cross-device sync.
- No offline compilation or local Rust toolchain.
- No i18n framework (English only for MVP).
- No bundler, transpiler, or TypeScript.

## Decisions

### 1. Layered structure (domain / application / adapters / UI)

```
index.html            course map
lesson.html?id=<id>   generic lesson page
css/                  tokens.css, base.css, components.css
js/
  domain/             curriculum model, content validation, answer checking,
                      progress rules (pure, no DOM, no fetch)
  adapters/           playground-client.js (fetch + timeout + error mapping)
                      storage.js (localStorage with safe fallback)
  ui/                 course-map.js, lesson-page.js, blocks/<type>.js renderers
content/
  curriculum.js       ordered levels -> lesson ids
  lessons/<id>.js     export default { id, title, blocks: [...] }
tests/                node:test suites for domain + adapters (fetch mocked)
scripts/              validate-content.js, verify-solutions.js
```

Why: screaming structure keeps "course" concepts visible; UI depends on domain, never the reverse. Alternative (single `app.js`) was rejected because Levels 3–5 will multiply complexity.

### 2. Lessons as ES modules, not JSON

Lessons are `export default {...}` JS modules loaded with dynamic `import()`. Multi-line Rust code fits in template literals without JSON escaping, and modules work on any static host. Alternative JSON + `fetch` was rejected for escaping pain. Requires HTTP serving (`file://` blocks module imports) — accepted per proposal.

### 3. Block model

Each block is `{ type, ...fields }` with types `text` (Markdown-lite string rendered to safe HTML), `diagram` (an id of a built-in SVG/HTML diagram component plus caption), `mcq`, `fill`, `code`. A `code` block holds `instructions`, `starter`, `tests` (Rust test functions body), `solution` (used only by `scripts/verify-solutions.js`, never rendered), and optional `kind: "fix-error"`. Each block gets a stable id `<lessonId>#<index-or-key>` for progress keys; blocks declare an explicit `key` so reordering does not orphan progress.

### 4. Grading with hidden tests in test mode

Check sends `learnerCode + "\n#[cfg(test)]\nmod hidden_tests {\n use super::*;\n" + tests + "\n}"` with `tests: true`, `crateType: "bin"`, `edition: "2021"`, `channel: "stable"`, `mode: "debug"`. Pass = response `success: true`; failing test names are parsed from lines matching `test hidden_tests::<name> ... FAILED` in stdout. Compile errors come back in stderr. Alternative stdout comparison was rejected as brittle (whitespace, ordering), but exercises that only print may still assert via a test that captures behavior through functions.

Hidden tests are sent from the browser, so a determined learner can read them in DevTools — accepted; this is a learning tool, not an exam.

### 5. Playground adapter

`playground-client.js` exposes `execute({ code, tests }) -> { kind: "ok"|"compile-error"|"test-failed"|"unavailable"|"rate-limited", stdout, stderr }`. Uses `AbortController` with a 20 s timeout, maps network/timeout/5xx to `unavailable` and 429 to `rate-limited`. UI shows friendly messages per kind and never raw exceptions. Per-block in-flight guard prevents duplicate submissions.

### 6. Editor: CodeMirror 6 via CDN ES modules

Loaded through an import map pointing at a pinned CDN version (e.g. esm.sh) with the Rust language package. If the editor fails to load, fall back to a plain `<textarea>` so exercises still work. Alternative Monaco was rejected (heavy, worker setup); plain textarea only was rejected (no highlighting).

### 7. Progress storage

Single localStorage key `rust-course:v1` holding `{ version, completedBlocks: {blockId: true}, drafts: {blockId: code} }`. Lesson completion is derived (not stored) from the curriculum + completed blocks, so content changes never leave stale lesson flags. Parse failure or unavailable storage → empty in-memory state. Versioned key allows future migration.

### 8. Diagrams

Ownership/borrowing diagrams are hand-built inline SVG components (stack frame boxes, heap boxes, arrows) with text alternatives, optionally stepped ("next step" button) to animate a move. No diagram library.

### 9. Testing

`node --test` for domain and adapters (fetch mocked) — no dependencies. `scripts/validate-content.js` runs the course-content validation rules over all lessons. `scripts/verify-solutions.js` (network) checks each reference solution passes and each fix-error starter fails to compile. Manual/browser checks for UI behavior using a local static server (`python3 -m http.server`).

## Risks / Trade-offs

- [Public Playground rate-limits or changes its API] → single adapter, friendly errors, verify-solutions script detects breakage; can switch to a self-hosted playground later.
- [Hidden tests visible in DevTools] → accepted; learning tool.
- [CDN outage breaks the editor] → textarea fallback; versions pinned.
- [Playground latency 1–3 s] → loading state; no auto-run on keystroke.
- [Content errors (wrong answers, broken solutions)] → content validation + solution verification scripts run before publishing.

## Migration Plan

New project; deploy by enabling GitHub Pages on the default branch root. Rollback = revert the commit.

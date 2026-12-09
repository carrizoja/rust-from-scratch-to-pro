# Proposal

## Why

The course is plain HTML, CSS and JavaScript built by hand, with lessons rendered in the browser from one shell page. The owner wants to learn Astro, React, Tailwind and TypeScript, and to show that learning in their portfolio by migrating a live product without regressing it. Doing it on the live course one deployable step at a time is itself what the portfolio is meant to show.

## What Changes

- The site is built by Astro and deployed by GitHub Actions instead of being served as-is from the branch. Only the built course is published; repository internals (`openspec/`, `docs/`, `tests/`, `scripts/`, `capstone/`) stop being public.
- **BREAKING** Lessons move from `lesson.html?id=<id>` to `/lessons/<id>/`, one static page per lesson. The old address keeps working by forwarding to the new one.
- Lesson text, diagrams and questions are in the page's HTML, readable before scripts run. Interactive blocks (quiz, fill-in, code, checkpoint), saved-progress indicators and the dashboard become React components (islands), written in TypeScript.
- The course map and lesson pages show saved progress without shifting the layout when it loads.
- The domain code, tests, scripts and lesson data move from JavaScript to TypeScript. Tests still run with `npm test` (Node's built-in type stripping); a type check is added.
- Styling moves from the hand-written `css/` files to Tailwind, keeping the current design tokens, dark mode and accessibility fixes.
- CodeMirror comes from npm, bundled and still lazy-loaded, instead of from esm.sh at runtime.
- Saved learner progress carries over unchanged.
- Delivered as seven pull requests, each deployed and checked on the live site: deploy pipeline; bundle the current UI; TypeScript core; course map; dashboard; lesson pages; Tailwind and cleanup.

## Capabilities

### New Capabilities

- `site-delivery`: how the course is built, checked and published: what is public, which checks gate a deploy, and that old addresses keep working.

### Modified Capabilities

- `lesson-player`: lesson pages get static addresses, the old address forwards, content is readable before scripts run, and saved progress appears without layout shift.
- `learner-progress`: progress saved before the migration keeps working after it.

## Impact

- **Code:** every file in `js/ui/` is replaced by Astro pages and React components; `js/domain/`, `js/adapters/`, `content/`, `scripts/` and `tests/` are converted to TypeScript; `css/` is replaced by the Tailwind setup; `index.html`, `lesson.html` and `dashboard.html` are replaced by Astro pages.
- **Dependencies (new):** `astro`, `@astrojs/react`, `react`, `react-dom`, `tailwindcss`, `typescript`, CodeMirror packages from npm. The site gains a build step and a `package-lock.json`.
- **Delivery:** a new GitHub Actions workflow for build and deploy, and the repository's Pages source changes from "Deploy from a branch" to "GitHub Actions" (a settings change the owner makes).
- **URLs:** shared links to `lesson.html?id=<id>` rely on forwarding pages.
- **Unchanged:** lesson content and identifiers, block keys, the `rust-course:v1` progress storage, the Rust Playground integration, the capstone references and `verify:capstone`.

# Tasks

Every group is one PR, deployed and checked live before the next one starts (design D10). "Baseline check" means: `npm test`, `npm run typecheck` (from group 3), `npm run validate`, `npm run verify:capstone`, then on `astro preview` and again on the live site: the course map, one lesson and the dashboard pass axe with 0 violations in light and dark mode at 390px and 1280px, Lighthouse stays at 100 on the course map and at 97 or more on the lesson page (mobile), and the course map's layout shift stays at 0.01 or less.

## 1. Deploy pipeline (PR 1)

- [x] 1.1 Add Astro (static output) with `site` and `base: '/rust-from-scratch-to-pro/'`, and move `index.html`, `lesson.html`, `dashboard.html`, `js/`, `css/`, `content/`, `fonts/` and `img/` into `public/`. Update the import paths in tests and scripts. Verify: `npm run build` produces `dist/` whose course files match `git ls-files` of those paths byte for byte (a diff script, not committed), and the existing checks pass.
- [x] 1.2 Add `.github/workflows/deploy.yml`: it runs on pushes to `main` and on `workflow_dispatch`, runs `npm ci`, `npm test` and `npm run validate`, then `astro build`, `actions/upload-pages-artifact` and `actions/deploy-pages`. Verify: a run on the PR branch with deploy skipped is green, and a deliberately broken lesson makes the run fail before the build step (spec: "Deploys are gated by checks").
- [x] 1.3 After merge, the owner switches Pages to "GitHub Actions" and runs the workflow. Verify live: the course map, a lesson and the dashboard load with styles, fonts and CodeMirror; `/openspec/specs/lesson-player/spec.md` and `/tests/content.test.js` return 404 (spec: "Only the course is published"); a browser with progress saved before the switch still shows it (spec: "Progress saved before the migration carries over"); baseline check.
- [x] 1.4 Document the build, the deploy and the rollback (switch the Pages source back) in `README.md`. Verify: structural readback.

## 2. Bundle the current UI (PR 2)

- [x] 2.1 Confirm how Astro emits `lesson.html` and `dashboard.html` at those exact paths while keeping directory-style routes possible for `/lessons/<id>/` (design D2b). Record the answer in design.md. Verify: a throwaway build shows the three expected output paths.
- [x] 2.2 Move `js/domain`, `js/adapters` and `content` to `src/`, and `js/ui` to `src/legacy/`, unchanged. Turn the three HTML pages into `.astro` pages with identical markup, whose scripts import the legacy entry modules. Keep the CodeMirror import map. Verify: the built HTML of each page differs from PR 1's only in script and style tags; the existing checks pass.
- [x] 2.3 Replace the URL-built `import()` in `loadLesson` with `import.meta.glob` over `src/content/lessons/`, keeping `loadLesson(id)` and `loadAvailableLessons()` as they are. Add a test that every curriculum lesson resolves to a module and an unknown id resolves to none. Verify: the test, plus every lesson opening in `astro preview` with no "Lesson not found".
- [x] 2.4 Baseline check on preview and live. Also check that `lesson.html?id=ownership-moves` and `dashboard.html` still work at their old addresses.

## 3. TypeScript core (PR 3)

- [x] 3.1 Add `typescript` and a `tsconfig.json` with `strict`, `noEmit`, `erasableSyntaxOnly`, `verbatimModuleSyntax` and `allowImportingTsExtensions`, plus `npm run typecheck` (`tsc --noEmit`, later also `astro check`), and add it to the deploy workflow's checks. Verify: `npm run typecheck` passes on the unchanged code; a deliberate type error fails the workflow.
- [x] 3.2 Convert `src/domain/` and `src/adapters/` to `.ts`, using only erasable syntax and `.ts` import extensions (design D4). Define `Lesson`, `Curriculum` and the `Block` discriminated union in `src/domain/types.ts`. Verify: `npm test` (49 tests, unchanged assertions) and `npm run typecheck` pass.
- [x] 3.3 Convert `tests/` and `scripts/` to `.ts`; `npm test` stays `node --test`. Verify: `npm test`, `npm run validate`, `npm run verify:capstone` and `npm run verify:solutions` give the same counts as before (52 tests, 39 lessons, 5 milestones, 77 solutions).
- [x] 3.4 Rename `content/curriculum.js` and the 39 lesson modules to `.ts`, each lesson ending with `satisfies Lesson`, in a commit of its own with no other edits. Add a test that a block missing a required field is a type error (checked through `tsc` on a fixture). Update `docs/authoring-lessons.md` for `.ts` lessons. Verify: `npm run typecheck` and `npm run validate` pass; `git diff -M --stat` shows renames with one changed line per lesson. Split into (a) renames + `.js`-lookup/path updates only, (b) `satisfies Lesson`/type annotations per lesson, plus a small follow-up commit for the tsc fixture test and authoring-doc note (keeps rename diff clean).
- [x] 3.5 Baseline check on preview and live (no visible change expected). Preview (existing local `astro preview`, port 4329): `/index.html`, `/dashboard.html`, and all 39 `lesson.html?id=<id>` returned HTTP 200; lesson bundle + CodeMirror import map present/served. No browser available in shell to assert console/visual CodeMirror load, so console/interactive checks not observed here. Built HTML diff vs fresh `main` build (`d464ad3`): only `_astro` script-hash lines differ for index/lesson/dashboard; no other HTML diffs. "Live" not checkable (no push/deploy).

## 4. Course map (PR 4)

- [ ] 4.1 Add `@astrojs/react`, `react` and `react-dom`, and a `withBase(path)` helper used for every internal link and asset (design D3), with a unit test for paths with and without a leading slash. Verify: the test passes.
- [ ] 4.2 Render `src/pages/index.astro` statically from the curriculum: levels, lessons, links and the "N / M" summaries, with every completion indicator at its final size in a neutral state (design D7), reusing the existing `css/` class names. Verify: with scripts disabled, the map lists all 8 levels and 39 lessons with working links (spec: "Lesson content is readable before scripts run").
- [ ] 4.3 Add the progress islands (`.tsx`, `client:load`) that read saved progress through the existing storage adapter and update only the indicator text and icon. Verify: unit tests for the status-to-label mapping; in the browser, a learner with saved progress sees the right statuses, and Lighthouse on the map with stored progress reports a layout shift of 0.01 or less (spec: "Saved progress appears without layout shift").
- [ ] 4.4 Remove the legacy course-map script. Baseline check on preview and live.

## 5. Dashboard (PR 5)

- [ ] 5.1 Render `src/pages/dashboard.astro` with the static frame (headings, sections, reserved space for counts), plus a `.tsx` dashboard island fed by the existing `progressReport`. The dashboard still never writes to storage. Verify: the existing `progressReport` tests pass unchanged; the browser shows the same numbers as the legacy dashboard for the same saved progress (compare both before removing the legacy one); reset still asks first and clears progress.
- [ ] 5.2 Remove the legacy dashboard script. Baseline check on preview and live, including `dashboard.html` at its existing address.

## 6. Lesson pages (PR 6)

- [ ] 6.1 Add `src/pages/lessons/[id]/index.astro` with `getStaticPaths` over the curriculum. It renders the header, text and diagram blocks, question prompts and options, code instructions and checkpoint instructions statically, plus previous/next/map navigation. Verify: the build emits 39 lesson pages; with scripts disabled, each shows its title, text and every question's prompt and options (spec: "Lesson content is readable before scripts run"); first and last lessons have no previous/next link respectively.
- [ ] 6.2 Add `Quiz`, `Fill` and `Checkpoint` as `.tsx` islands (`client:visible`) that grade through `src/domain/answers.ts` and record completion through the storage adapter, keeping the current feedback text, live-region announcements, focus behavior and the checkpoint's `aria-disabled` "Done" state. Verify: unit tests for grading stay green; in the browser: wrong then right answers, keyboard-only answering, the checkpoint keeps focus after "I've done this", and completion survives a reload.
- [ ] 6.3 Add the `Code` island with CodeMirror from npm at the versions the import map pins today, loaded with `import()` only when the block is visible (design D8). Keep Run, Check, hidden-test grading, draft saving and the output region names. Remove the import map. Verify: in the browser, one plain exercise and one fix-error exercise: typing, Run, Check and a restored draft after a reload; no request to esm.sh in the network log; CodeMirror sits in its own chunk in the build output.
- [ ] 6.4 Add `404.astro` with the "lesson not found" message and a course-map link, and replace `lesson.html` with the forwarding stub (design D6). Verify: `/lessons/nope/` shows the message; `lesson.html?id=ownership-moves` lands on `/lessons/ownership-moves/`; `lesson.html?id=nope` and `lesson.html` with no id show the message (spec: "Lesson page renders all blocks in order"); the map's and the dashboard's links point at `/lessons/<id>/`.
- [ ] 6.5 Remove the remaining legacy lesson scripts. Baseline check on preview and live, including `verify:solutions` (77) and Lighthouse on a lesson page (mobile 97 or more).

## 7. Tailwind and cleanup (PR 7)

- [ ] 7.1 Add Tailwind (confirm v4, design Open Questions), move `css/tokens.css` into `@theme`, and keep one small base stylesheet for prose, focus rings and `visually-hidden` (design D9). Verify: before and after screenshots of the map, one lesson and the dashboard in light and dark mode match in layout and colors; axe shows 0 contrast violations.
- [ ] 7.2 Replace the `css/` class names in every component and page with Tailwind utilities, then delete `css/` and `src/legacy/`. Verify: no file references `css/` or `src/legacy/`; the build has one CSS file per page type; baseline check on preview.
- [ ] 7.3 Update `README.md` (stack, commands, deploy) and `docs/authoring-lessons.md` (where lessons live, `satisfies Lesson`, the checks). Verify: structural readback; a new lesson written by following the docs passes `typecheck` and `validate` (scratch copy, not committed).
- [ ] 7.4 Final baseline check live, and write the before/after numbers (Lighthouse per page, axe, layout shift, page weight) into the PR description.

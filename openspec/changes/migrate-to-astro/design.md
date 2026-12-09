# Design

## Context

See proposal.md for the why. The current state:

- About 1,850 lines of app code. `js/domain/` (content, progress, markdown, answers, navigation) and `js/adapters/` (storage, playground client) have no DOM code and are covered by 49 `node --test` tests. `js/ui/` (about 700 lines) builds the DOM by hand with an `h()` helper. `css/` is about 430 lines: tokens, base, components, fonts.
- Lessons are 39 JS modules in `content/lessons/` (about 7,800 lines of data) plus `content/curriculum.js`. Three scripts read them: `validate-content`, `verify-solutions` (Rust Playground) and `verify-capstone` (cargo).
- `lesson.html?id=` is one shell page that loads the lesson module and renders it in the browser. CodeMirror is loaded lazily from esm.sh through an import map.
- GitHub Pages uses the legacy build from `main` at `/`. It runs Jekyll over the whole repository and publishes everything except dot-folders. The site lives at `https://carrizoja.github.io/rust-from-scratch-to-pro/`.
- Saved progress is `localStorage["rust-course:v1"]` with keys `<lessonId>#<blockKey>`. `localStorage` is scoped to the origin (`carrizoja.github.io`), not the path.
- Node 22.22 is installed. It runs `.ts` files directly (type stripping), checked: a TypeScript test ran under plain `node --test` with no flags.
- Baselines to keep: Lighthouse 100 in all four categories on the course map (lesson page mobile performance 97), axe with 0 violations in light and dark mode, course-map layout shift about 0.005.

## Goals / Non-Goals

**Goals:**
- Each of the seven PRs deploys on its own and leaves the live site working at the baseline.
- `js/domain/` survives as framework-free TypeScript; components import it and never reimplement its rules.
- The design system (tokens, dark mode, focus styles, contrast fixes) moves to Tailwind with no visible regression.

**Non-Goals:**
- No new course features, lesson content changes or visual redesign.
- No server, accounts or backend; progress stays in the browser.
- No change to the Rust Playground integration or the capstone projects.
- No client-side routing (no SPA). Navigation stays ordinary page loads.

## Decisions

### D1. Astro static output, React islands only where there is interaction
Pages are `.astro` and render to static HTML at build time. Only interactive parts are React components hydrated with `client:*`: Quiz, Fill, Code, Checkpoint, the progress indicators, and the dashboard body.
- *Alternatives:* an all-React SPA (e.g. Vite + React Router). It teaches React but throws away static HTML, SEO and the readable-without-scripts requirement. Astro with no framework is the lightest option, but it doesn't meet the learning goal.
- *Hydration:* question and code blocks use `client:visible`, so islands far down the page don't cost anything upfront. Progress indicators use `client:load` because they're above the fold and small.

### D2. Deploy first, in its own PR, with the current site unchanged
PR 1 adds Astro with no pages of its own and moves the current course files (`index.html`, `lesson.html`, `dashboard.html`, `js/`, `css/`, `content/`, `fonts/`, `img/`) into `public/`, so the build output is today's site, byte for byte. A workflow builds and deploys with `actions/upload-pages-artifact` and `actions/deploy-pages`.
- Switch-over order: merge the workflow (it also runs on `workflow_dispatch`), then change the Pages source to "GitHub Actions" in Settings, run the workflow, and check the live site. If it fails, switch the source back to "Deploy from a branch": `main` still holds the old files until PR 6 removes them, so the rollback is one setting.
- In PR 1 only, tests and scripts import from `public/js/...` and `public/content/...`; PR 2 moves them out.
- *Alternative:* keep the files in place and copy them in a build step. It avoids moving files, but builds a parallel copy step we would delete later anyway.

### D2b. PR 2 bundles the current UI before anything is rewritten
Files in `public/` are served as they are, so a browser page there can't import TypeScript. For the domain to become `.ts` (D4), the existing UI first has to go through Astro's bundler. PR 2 turns `index.html`, `lesson.html` and `dashboard.html` into `.astro` pages with the same markup. Their `<script>` tags import the existing `js/ui/` entry modules, moved to `src/legacy/` and bundled by Vite. `js/domain`, `js/adapters` and `content` move to `src/` unchanged. `loadLesson` switches from a URL-built `import()` to `import.meta.glob`, so Vite can bundle every lesson module. The import map for CodeMirror stays until PR 6.
- The pages must keep their current addresses (`/`, `/lesson.html?id=`, `/dashboard.html`). Astro's default `build.format: 'directory'` turns `lesson.astro` into `/lesson/`, so PR 2 has to produce `lesson.html` and `dashboard.html` at those exact paths. It also has to keep `/lessons/<id>/` possible for PR 6. **Confirmed (Astro 7.4, throwaway build):** set `build.format: 'preserve'`. Then `src/pages/lesson.astro` emits `/lesson.html`, `src/pages/dashboard.astro` emits `/dashboard.html`, `src/pages/index.astro` emits `/index.html`, and PR 6 uses `src/pages/lessons/[id]/index.astro` which emits `/lessons/<id>/index.html` (directory route). (`build.format: 'file'` also emits `lesson.html`/`dashboard.html`, but flattens `[id]/index.astro` to `/lessons/<id>.html`, so 'preserve' is the one that keeps the trailing-slash URL.)
- *Alternative:* convert the domain to TypeScript last, after every page is rewritten. That's simpler for PR 2, but then PRs 4–6 build React components against untyped code, which works against the reason for doing TypeScript now.

### D3. `base` is `/rust-from-scratch-to-pro/`, links go through one helper
`astro.config` sets `site` and `base`. Every internal link and asset goes through one URL helper (`withBase(path)`), never a hard-coded absolute path, so a future custom domain only changes the config.

### D4. TypeScript that Node can run without a build
In PR 3, `src/domain/` and `src/adapters/` (moved there in PR 2) become `.ts`. Tests, scripts and content follow. The rules:
- Only syntax that type stripping can remove: no `enum`, no `namespace`, no parameter properties. Relative imports keep the `.ts` extension. `tsconfig` sets `erasableSyntaxOnly`, `verbatimModuleSyntax`, `allowImportingTsExtensions`, `noEmit` and `strict`.
- `npm test` stays `node --test`. A new `npm run typecheck` runs `tsc --noEmit` (and `astro check` once there are `.astro` files).
- Lesson data is typed as a discriminated union `Block = TextBlock | DiagramBlock | McqBlock | FillBlock | CodeBlock | CheckpointBlock`, and each lesson module ends with `satisfies Lesson`. `validate-content` stays for the rules types can't express (exactly one correct option, blanks matching answers, unique keys, relative checkpoint paths).
- The bundled legacy UI in `src/legacy/` imports the `.ts` domain through Vite, which handles TypeScript, so PR 3 needs no UI change.
- *Alternative:* `tsx` or Vitest to run the tests. It adds a dependency that Node 22 makes unnecessary.

### D5. Lessons become a content collection, URLs `/lessons/<id>/`
`src/pages/lessons/[id]/index.astro` uses `getStaticPaths` over the curriculum, so each lesson gets its own static page. Lesson modules stay TypeScript data (not Markdown), because blocks are structured and scripts already consume them. The Markdown-lite renderer in `src/domain/markdown.ts` runs at build time for text blocks, and in islands only where it's needed.
- *Alternative:* MDX lessons. Nicer to author, but it means rewriting 7,800 lines of content and the three scripts that read it. That's out of scope.

### D6. Old addresses forward with a static stub
In PR 6, `lesson.html` becomes a tiny page. An inline script reads `?id=`, checks it against an embedded list of lesson ids, and calls `location.replace(withBase('/lessons/<id>/'))`, or shows the not-found message and the map link. It also has a `<noscript>` link to the course map. GitHub Pages can't send server redirects, so this is the only option.
- An unknown `/lessons/<id>/` gets Astro's `404.astro` with the same "lesson not found" message and map link.

### D7. Progress indicators reserve their space; islands only fill them in
The static HTML renders every indicator with its final size and a neutral "not started" state. Islands read `localStorage` through the existing storage adapter and change only the text and icon, never the layout. Text-only changes don't move anything, which is how the layout-shift baseline survives (spec: "Saved progress appears without layout shift").
- One storage module is shared by all islands, so its in-memory state stays consistent, as `createProgressStorage` does today. No React context crosses island boundaries, because islands are separate roots.

### D8. CodeMirror from npm, imported dynamically inside the Code island
`codemirror`, `@codemirror/lang-rust`, `@codemirror/language` and `@lezer/highlight` come from npm at the same versions the import map pins today. They're loaded with `import()` only when a code block becomes visible, so Vite puts them in a separate chunk. The import map and the esm.sh dependency go away in PR 6.

### D9. Tailwind keeps the tokens as the single source
`css/tokens.css` becomes the Tailwind v4 `@theme` (colors, fonts, spacing, radii), with dark mode on `prefers-color-scheme` as it is now. Component styles move into the components as utilities. A few global styles stay in one small base stylesheet: the prose inside text blocks, focus rings, `visually-hidden`. Until PR 7, the new components reuse the existing `css/` class names, so only one styling system is live at a time. PR 7 converts everything to Tailwind at once and removes `css/`.
- *Alternative:* adopt Tailwind page by page in PRs 4–6. Tailwind's preflight reset would then fight the old styles on pages not yet migrated, so each PR would need scoped resets that get deleted later.

### D10. Each PR proves the baseline on the live site
Each PR is checked before merge, and again live after deploy, on the course map, one lesson and the dashboard: `npm test`, `npm run typecheck`, `npm run validate`, `npm run verify:capstone`, `npm run verify:solutions` when code blocks change, then Lighthouse (mobile and desktop) and axe in light and dark mode at 390px and 1280px. The PR description lists before and after numbers.

## Risks / Trade-offs

- [The Pages source switch takes the site down] → Do it in PR 1 alone, with no content change, following the order in D2. Rollback is switching the setting back.
- [Base-path mistakes break assets only in production] → The single `withBase` helper (D3); the PR check runs `astro preview`, which serves under the base path, before merge.
- [Layout shift returns when progress hydrates] → D7. Lighthouse checks layout shift on the course map for a returning learner (progress stored before the audit).
- [The React bundle hurts lesson-page performance (97 today)] → `client:visible` (D1), CodeMirror in its own chunk (D8). The lesson-page mobile score must not drop below 97.
- [PR 7 is a large styling change in one go] → It changes classes only, not behavior or markup structure. Screenshots of the map, one lesson and the dashboard, light and dark, before and after, go in the PR.
- [The PR 3 diff is huge (7,800 lines of content renamed)] → Content files change only by extension and a `satisfies Lesson` line. The PR says so and isolates that commit so the reviewer can skim it.
- [A shared old link uses an id that was renamed] → Ids don't change in this migration; the stub's not-found path covers bad ids.
- [Removing esm.sh changes CodeMirror's behavior] → Same pinned versions (D8); the browser check covers typing, Run and Check on one exercise of each kind.

## Migration Plan

1. **PR 1, deploy pipeline:** add Astro, move the course into `public/`, add the workflow, switch the Pages source, and check that the live site matches the old one and that `/openspec/...` returns 404.
2. **PR 2, bundle the current UI:** the three pages become `.astro` shells with the same markup and addresses, the code moves to `src/`, and lessons load with `import.meta.glob` (D2b). No visible change.
3. **PR 3, TypeScript core:** `src/domain`, `src/adapters`, scripts, tests and content to `.ts`, with `typecheck` in CI. No visible change.
4. **PR 4, course map:** `src/pages/index.astro` rendered statically, with progress islands (D7).
5. **PR 5, dashboard:** `src/pages/dashboard.astro`, dashboard island.
6. **PR 6, lesson pages:** `src/pages/lessons/[id]/index.astro`, block components, `404.astro`, the `lesson.html` forwarding stub, CodeMirror from npm.
7. **PR 7, Tailwind and cleanup:** move every style to Tailwind, delete `css/` and `src/legacy/`, and update `README.md` and `docs/authoring-lessons.md`.

Rollback at any step: revert that PR. Rolling back PR 1 also means switching the Pages source back.

## Open Questions

- Tailwind v4 or v3: v4 is assumed (CSS-first `@theme` fits the existing tokens). Confirm the current major version when PR 7 starts; it doesn't change the approach.

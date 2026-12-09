# Rust from Scratch

Rust from Scratch is an interactive, browser-based course for learning Rust fundamentals. It combines short lessons, diagrams, questions, and code exercises that run against the official Rust Playground. Progress and code drafts stay in your browser.

## Run locally

The site is built with Astro:

```sh
npm install
npm run build
npm run preview
```

`npm run preview` prints the address it serves; the course lives under `/rust-from-scratch-to-pro/`. CodeMirror and the Run/Check actions require an internet connection; the lesson text and questions remain usable when the Rust Playground is unavailable.

## Verify the course

```sh
npm test
npm run validate
npm run verify:solutions
npm run verify:capstone
```

- `npm test` runs the domain and adapter tests.
- `npm run validate` validates the curriculum and every lesson module.
- `npm run verify:solutions` sends each reference solution to the Rust Playground and verifies that fix-error starters fail to compile.
- `npm run verify:capstone` compiles each capstone milestone's checkpoint tests against its reference project and runs `cargo test`. It needs Rust installed (found via `CARGO`, `PATH`, or `~/.cargo/bin/cargo`).

## Deploy with GitHub Pages

The site is built and deployed by GitHub Actions (`.github/workflows/deploy.yml`):

1. A push to `main` runs the checks (`npm ci`, `npm test`, `npm run validate`), then builds the site with `npm run build`.
2. The workflow uploads the `dist/` folder and deploys it to GitHub Pages. A deploy only publishes a build whose tests and content validation passed.
3. Once, after this change first merges, set **Settings → Pages → Build and deployment** to **GitHub Actions**.

Only the built course is published; repository internals (`openspec/`, `docs/`, `tests/`, `scripts/`, `capstone/`) are not reachable on the site.

### Rollback

To roll back the deploy change, revert the migration PR (which restores the course files to the repository root) and set **Settings → Pages → Build and deployment** back to **Deploy from a branch** with the `/ (root)` folder.

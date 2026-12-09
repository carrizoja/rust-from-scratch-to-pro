# Rust from Scratch

Rust from Scratch is an interactive, browser-based course for learning Rust fundamentals. It combines short lessons, diagrams, questions, and code exercises that run against the official Rust Playground. Progress and code drafts stay in your browser.

## Run locally

The site uses JavaScript modules, so serve it over HTTP from the repository root:

```sh
python3 -m http.server 4173
```

Open <http://localhost:4173/index.html>. CodeMirror and the Run/Check actions require an internet connection; the lesson text and questions remain usable when the Rust Playground is unavailable.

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

The course is a static site and needs no build step:

1. Push the site files to the repository's default branch.
2. In the GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select the default branch and the **`/ (root)`** folder, then save.

GitHub Pages will publish `index.html` directly from the repository root.

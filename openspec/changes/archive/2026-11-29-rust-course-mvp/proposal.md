# Proposal

## Why

Beginners learning Rust struggle most with ownership and the borrow checker, and static books or videos give no feedback loop. An interactive, browser-based course that explains concepts visually, checks understanding with quizzes, and compiles real Rust code gives learners immediate, real compiler feedback without installing a toolchain. This MVP establishes the platform and the first two levels so later levels become content-only additions.

## What Changes

- Add a static web course (vanilla HTML, CSS, JavaScript; no build step required to run) served over HTTP and deployable to GitHub Pages.
- Add a course map page listing levels and lessons with per-lesson completion status.
- Add a lesson player that renders lessons defined as data, supporting these block types: explanatory text, visual diagram, multiple-choice question, fill-in-the-blank, and code exercise.
- Add a code exercise editor with Rust syntax highlighting, "Run" (compile and execute) and "Check" (grade) actions backed by the public Rust Playground, including "fix the compiler error" challenges graded by hidden tests.
- Add graceful degradation: when the Playground is unreachable or rate-limited, quizzes keep working and code exercises show a clear, friendly message.
- Add learner progress persisted locally in the browser, with a reset option.
- Add MVP content in English: Level 1 Beginner (6 lessons: Hello Cargo & Rust, variables & mutability, scalar & compound types, functions & expressions, control flow, string basics) and Level 2 Core (6 lessons: ownership & moves, borrowing & references, slices, structs & methods, enums & Option, match & if let).

## Capabilities

### New Capabilities
- `course-content`: Curriculum structure (levels, lessons, ordering) and the lesson data model of typed content blocks, including the MVP Level 1 and Level 2 content.
- `lesson-player`: Course map and lesson page behavior: rendering blocks, answering multiple-choice and fill-in-the-blank questions with feedback, and navigating between lessons.
- `code-runner`: Editing, compiling, running, and grading Rust code exercises through the remote Rust Playground, including loading states and failure handling.
- `learner-progress`: Recording, displaying, and resetting learner completion state on the learner's device.

### Modified Capabilities
<!-- None: no existing specs in the project. -->

## Impact

- New static site source (pages, styles, scripts, lesson data) at the repository root; no backend.
- New external runtime dependency: `https://play.rust-lang.org/execute` (public, free, CORS `*`, verified 2026-11-28). Code features require internet access.
- New third-party client dependency: a code editor component loaded from a CDN.
- Hosting: GitHub Pages (or any static HTTP server); opening via `file://` is unsupported.

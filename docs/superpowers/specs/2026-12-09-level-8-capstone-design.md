# Level 8: capstone task tracker — design

Date: 2026-12-09. Status: draft for approval.

## Intent

Level 8 is the course's capstone. The learner leaves the browser, builds a real Rust project on their own machine, and ends with a repository they can push to GitHub and link from LinkedIn or a portfolio. The goal is believable evidence of "I can build a working Rust program from scratch", using what Levels 1–7 taught.

## Goals

- A learner who finishes Level 8 has a working command-line task tracker in their own Git repository, with a README, passing tests, and a clean commit history.
- Each lesson is one milestone. Each milestone uses topics from earlier levels and says which lessons it builds on.
- Each milestone ends with a checkpoint: tests the learner copies into their project and runs with `cargo test`. Then the learner reports it done.
- Level 8 stays inside the course: it appears on the course map, it counts on the dashboard, and navigation works as for every other level.

## Non-goals

- The course does not grade local code. Completion is self-reported (user decision).
- No "proof by paste" of `cargo test` output (user decision against it).
- No crates. The project uses only `std`, so the logic is the learner's own.
- No GitHub, LinkedIn, or other account integration. The course explains how to publish; it never connects to those services.

## Anti-goals (failure even if it technically works)

- The repository looks like an identical tutorial clone. The last milestone must push the learner to make it their own.
- Learners get stuck installing the toolchain before writing any Rust.
- A checkpoint's tests fail to compile against the API the lessons describe, or an earlier checkpoint breaks at a later milestone.

## Constraints

- The existing lesson engine: a lesson is a list of blocks (`content/lessons/*.js`); `js/ui/lesson-page.js` dispatches each block to `renderers[block.type]`; completion is per activity block through `markComplete`; `isActivity` in `js/domain/content.js` decides which blocks count (`mcq`, `fill`, `code` today).
- Lessons follow `docs/authoring-lessons.md`. English only.
- Copy that counts lessons stays true: `index.html` meta description says "thirty-four"; the OpenSpec specs under `openspec/specs/` (course-content, lesson-player, learner-progress) describe block types and progress.
- The repository has no CI that runs Rust, and `cargo` is not installed on the current development machine.
- Existing runners: `npm test`, `npm run validate`, `npm run verify:solutions` (Rust Playground).

## Approaches

- **A. New `checkpoint` block type in the existing engine (chosen by the user).** Capstone lessons are ordinary lessons mixing text, a few graded quizzes or fill-ins, and checkpoint blocks with an "I've done this" button that calls the existing `markComplete`. Map, dashboard, progress, and navigation keep working. Cost: one renderer, one validation rule, their tests.
- B. A separate `project.html` guide outside the engine. Full layout freedom, but it duplicates navigation and progress, and the dashboard would not count it without rewiring.
- C. Existing block types only, with tests pasted into text blocks and a quiz standing in for "did you do it?". Zero engine work, but "complete" would mean "answered a quiz", which works against self-report.

## Decided with the user

- Level 8 is an integrative portfolio project built locally, not in the browser.
- Completion is self-reported.
- The project is a task tracker: `tasks add "Buy milk"`, `tasks list`, `tasks done 2`, `tasks remove 2`, saved to a plain text file.
- Five lessons, one milestone each:
  1. **Leave the browser** — install with rustup, `cargo new tasks`, `git init`, read `std::env::args`, first commit. Builds on `hello-cargo-rust`.
  2. **Model and commands** — `Task` struct, `Status` enum, `impl Display`, parsing arguments into a `Command` enum handled with `match`.
  3. **Save to disk** — `std::fs`, writing and reading the file, a custom error type, `?` throughout, line parsing with iterators.
  4. **Organize and test** — split into `model`, `storage`, and `cli` modules; unit tests and a `tests/` folder.
  5. **Ship it** — README, `cargo fmt` and `cargo clippy`, push to GitHub, a short guide to presenting the project, and "make it yours" stretch ideas (due dates, priorities, filters, an `edit` command).
- The course fixes the names of the learner's public functions so the pasted checkpoint tests compile.
- Approach A.
- Rust is installed on the development machine with rustup, so `npm run verify:capstone` runs before every PR. No Rust CI job in this level.

## Proposed (calls made in design, not yet confirmed by the user)

- **Level:** id `capstone`, title `Capstone`, description along the lines of "Leave the browser and build a task tracker you can put on GitHub." Lesson ids: `leave-the-browser`, `model-and-commands`, `save-to-disk`, `organize-and-test`, `ship-it`.
- **Crate shape:** from milestone 2 the project is a library plus a binary (`src/lib.rs` and a thin `src/main.rs`), so checkpoint tests in `tests/` can `use tasks::...`. Milestone 4 splits `lib.rs` into modules and re-exports the public items from the crate root, so every earlier checkpoint keeps passing unchanged.
- **Public API contract** (names the checkpoint tests rely on):
  - `pub enum Status { Todo, Done }`
  - `pub struct Task { pub id: u32, pub title: String, pub status: Status }`, with `impl Display`.
  - `pub enum Command { Add(String), List, Done(u32), Remove(u32) }`
  - `pub fn parse_command(args: &[String]) -> Result<Command, TaskError>` (arguments after the program name).
  - `pub struct TaskList` with `new`, `add(&mut self, title: &str) -> Result<u32, TaskError>`, `complete(&mut self, id) -> Result<(), TaskError>`, `remove(&mut self, id) -> Result<(), TaskError>`, `tasks(&self) -> &[Task]`. Ids start at 1. `add` rejects a title that is empty, only whitespace, or contains a tab or newline.
  - `pub enum TaskError`, implementing `Display` and `std::error::Error`. Variant names are part of the contract, because checkpoint tests match on them (realistic: a spec names its errors).
  - `pub fn save(list: &TaskList, path: &Path) -> Result<(), TaskError>` and `pub fn load(path: &Path) -> Result<TaskList, TaskError>`; loading a missing file returns an empty list.
- **Which milestone introduces what** (earlier items never change shape later; later milestones only add):

  | Milestone | Public items the checkpoint tests use |
  |---|---|
  | 1 | none (checkpoint: `cargo run -- add "Buy milk"` prints the arguments; first commit made) |
  | 2 | `Status`, `Task` + `Display`, `Command`, `parse_command`, `TaskList` (`new`, `add`, `complete`, `remove`, `tasks`), `TaskError::{MissingArgument, UnknownCommand(String), InvalidId(String), InvalidTitle, TaskNotFound(u32)}` |
  | 3 | `save`, `load`, plus `TaskError::{Io(std::io::Error), MalformedLine { line: usize }}` |
  | 4 | same items, now reached through modules and re-exported at the crate root; tests in `tests/` plus unit tests inside the modules |
  | 5 | no new tests; checkpoint is `cargo fmt --check`, `cargo clippy`, `cargo test` all clean and the repo pushed |

  Lesson 2 introduces a small error enum as "the commands can fail"; lesson 3 keeps its topic by growing it into a full custom error type (`Display`, `Error`, `From<std::io::Error>` so `?` works).
- **Ids across runs:** ids are never reused within one list; `load` sets the next id to the highest id in the file plus one. Removing the highest-id task and reloading can therefore reuse its id. This is accepted and stated in lesson 3 as a known limitation, with "keep the next id in the file" listed as a make-it-yours idea.
- **Data file:** `tasks.txt` in the current directory, one task per line, tab-separated `id`, `status` (`todo` or `done`), `title`.
- **Installing Rust (lesson 1):** link to the official rustup instructions as the source of truth, with a short note per platform: macOS and Linux run the one-line installer; Windows uses `rustup-init.exe` and needs the Visual Studio C++ build tools, which the installer offers. A short "if it fails" list (restart the terminal, `rustup --version`, `cargo --version`). No step-by-step screenshots, because they go stale.
- **Checkpoint block** (`type: 'checkpoint'`):
  - Fields: `key`, `instructions` (markdown), optional `files` (list of `{ path, contents }` to copy into the project, e.g. `tests/milestone_2.rs`), `command` (what to run, e.g. `cargo test`).
  - Renders the instructions, each file with its path and a copy button, the command, and an "I've done this" button. Once done, it shows the completed state like other activities.
  - Counts as an activity: `isActivity` includes `checkpoint`; its accessible name comes from `exerciseHeading` (label "Checkpoint"). The dashboard's `progressReport` in `js/domain/progress.js` looks kinds up in a fixed `KIND_ORDER` list, so `checkpoint` must be added there or the dashboard breaks.
  - No "undo"; this matches other blocks, and the existing reset-progress action still clears it.
  - Validation: `instructions` and `command` are non-empty; each file has a non-empty relative `path` and `contents`.
- **Every lesson** has at least one graded quiz or fill-in plus one checkpoint, so it keeps the course's rhythm and the dashboard shows partial progress.
- **Verifying checkpoint tests:** reference projects live in the repository at `capstone/reference/milestone-N/` (real Cargo projects). A new `npm run verify:capstone` copies each snapshot to a temporary directory, writes in the checkpoint `files` from milestones 1..N taken from the lesson modules (the single source of truth), and runs `cargo test`. When `cargo` is missing, it exits non-zero with a clear message, because checkpoints must never be claimed verified without a run. It runs before every PR; Rust is installed on the development machine for this (user decision).
- **Copy updates:** `index.html` meta goes from thirty-four to thirty-nine lessons and mentions the capstone; the affected OpenSpec specs gain the checkpoint block and its completion rule.

## Left to the builder

- Exact lesson prose, quiz and fill-in content, and which earlier lessons each milestone links to.
- The exact `TaskError` variant names and the wording of `Display` output, as long as the checkpoint tests match.
- How checkpoint tests isolate file I/O (for example a fresh path under `std::env::temp_dir()`).
- The checkpoint block's markup and styling, following the existing blocks' accessibility patterns (dark mode, contrast, keyboard use).
- Delivery slicing. Previous levels used two stacked PRs to main; a reasonable split is engine work plus lessons 1–2, then lessons 3–5.

# Level 8 Capstone Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Level 8 "Capstone": five lessons that guide the learner through building a std-only task tracker on their own machine, with a new self-reported `checkpoint` block and a script that proves every checkpoint's tests pass against reference projects.

**Architecture:** The checkpoint is a new block type in the existing data-driven lesson engine. It counts as an activity, so the map, the dashboard and progress tracking work unchanged. Checkpoint test files live only in the lesson modules. `scripts/verify-capstone.js` copies each reference project in `capstone/reference/milestone-N/` to a temp dir, writes in the checkpoint files of milestones 1..N, and runs cargo.

**Tech Stack:** Vanilla ES modules, `node --test`, Rust stable 1.100 (edition 2024, `std` only), cargo/rustfmt/clippy installed through rustup in `~/.cargo/bin` (not on PATH).

**Spec:** `docs/superpowers/specs/2026-12-09-level-8-capstone-design.md`

## Global Constraints

- English only. Lessons follow `docs/authoring-lessons.md`: stable lowercase hyphenated ids and keys; never rename a key.
- The learner project uses no crates. Package name `tasks`, edition `2024`.
- The public API, error variant names and derives below are a contract. Once a milestone introduces an item, later milestones never change its shape; they only add.
- Every capstone lesson has at least one graded `mcq` or `fill`, and ends with one `checkpoint`. Capstone lessons do NOT need a `fix-error` exercise.
- Copy that counts lessons stays true in every commit (`index.html` meta description; the OpenSpec level requirement). Each curriculum entry lands in the same commit as its module.
- Commits: Conventional Commits, no AI attribution. One commit per task, on feature branches (below). Push and PRs are the user's call.
- Checks before each commit: `npm test`, `npm run validate`; from Task 3 on also `npm run verify:capstone`; any task that touches `code` blocks also runs `npm run verify:solutions`.

## The learner-project contract (used by Tasks 4-8)

| Milestone | Items (crate root `tasks::`) |
|---|---|
| 1 | none: a binary that prints `std::env::args().skip(1).collect::<Vec<String>>()` with `{:?}` |
| 2 | `Status { Todo, Done }` (Debug, Clone, Copy, PartialEq); `Task { pub id: u32, pub title: String, pub status: Status }` (Debug, Clone, PartialEq) with `Display` = `"{id}. [ ] {title}"` / `"{id}. [x] {title}"`; `Command { Add(String), List, Done(u32), Remove(u32) }` (Debug, PartialEq); `parse_command(args: &[String]) -> Result<Command, TaskError>`; `TaskList` with `new() -> TaskList`, `add(&mut self, title: &str) -> Result<u32, TaskError>`, `complete(&mut self, id: u32) -> Result<(), TaskError>`, `remove(&mut self, id: u32) -> Result<(), TaskError>`, `tasks(&self) -> &[Task]`; `TaskError` (Debug) with `MissingArgument`, `UnknownCommand(String)`, `InvalidId(String)`, `InvalidTitle`, `TaskNotFound(u32)` |
| 3 | `save(list: &TaskList, path: &Path) -> Result<(), TaskError>`; `load(path: &Path) -> Result<TaskList, TaskError>`; `TaskError` adds `Io(std::io::Error)` and `MalformedLine { line: usize }`, and implements `Display`, `std::error::Error`, `From<std::io::Error>` |
| 4 | modules `tasks::model` (Status, Task, TaskList), `tasks::storage` (save, load), `tasks::cli` (Command, parse_command); `tasks::error::TaskError`; every item re-exported at the root. Binary behavior pinned (below). |
| 5 | nothing new: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test` all clean |

Rules the tests pin:
- `parse_command`: `args` excludes the program name. `add` joins all remaining args with one space. No args, or a command missing its argument, gives `MissingArgument`. A non-`u32` id gives `InvalidId(<the text>)`. An unknown first word gives `UnknownCommand(<the word>)`.
- `add` rejects a title that is empty, only whitespace, or contains `\t` or `\n` (`InvalidTitle`), and stores accepted titles unchanged. Ids start at 1; the next id is always 1 + the highest id ever issued in this list (a removed id is never reissued within the list).
- File format: one line per task, `"{id}\t{todo|done}\t{title}\n"`, in list order. `load` of a missing file returns an empty list; blank lines are skipped; any other line without exactly three tab-separated fields, a non-`u32` id or an unknown status gives `MalformedLine { line }` (1-based). After `load`, the next id is the highest loaded id + 1 (1 for an empty list).
- Tests compare errors with `matches!`, never `assert_eq!`, because `std::io::Error` is not `PartialEq`.
- Binary (Milestone 4 on): data file `tasks.txt` in the current directory. `add` prints `Added task {id}`; `list` prints each task's `Display` on its own line, or `No tasks yet.`; `done` prints `Completed task {id}`; `remove` prints `Removed task {id}`. On error: prints `error: {err}` to stderr and exits with code 1.

## Branches

- `feat/level-8-01-checkpoint`: Tasks 1-5 (engine, verify script, lessons 1-2).
- `feat/level-8-02-capstone`: Tasks 6-8, branched from the first branch (stacked, both targeting main, as in Levels 4-7).

## Review Focus

- `tasks add Buy milk` without quotes: the words are joined to `Buy milk`, not truncated to `Buy` (Task 5 test `parses_add_joining_words`).
- A data file with a trailing blank line, or edited by hand with an empty line: it loads; it is not a `MalformedLine` (Task 6 test `load_skips_blank_lines`).
- A title with a tab would corrupt the file on save: `add` rejects it up front (Task 5 test `add_rejects_bad_titles`).
- The clipboard API is missing or refuses (non-secure context, denied permission): the copy button says the copy failed and the file text stays selectable (Task 2 browser check).
- An older checkpoint breaks at a later milestone after the module split: `verify:capstone` runs every earlier checkpoint against every later reference (Task 3 test `writes_files_from_all_earlier_milestones`, Task 7 run).

---

### Task 1: Checkpoint block in content and progress

**Files:**
- Modify: `js/domain/content.js` (`isActivity`, `fields`, `validateBlocks`, `exerciseHeading`)
- Modify: `js/domain/progress.js:72` (`KIND_ORDER`)
- Modify: `docs/authoring-lessons.md` (block table + a checkpoint paragraph)
- Modify: `openspec/specs/course-content/spec.md` (typed blocks requirement: add "checkpoint"; new requirement "Checkpoint blocks give the files and command for a local milestone")
- Modify: `openspec/specs/learner-progress/spec.md` (block completion: a checkpoint is completed when the learner reports it done)
- Test: `tests/content.test.js`, `tests/progress.test.js`

**Interfaces:**
- Produces: block shape `{ type: 'checkpoint', key, instructions: string, command: string, files?: Array<{ path: string, contents: string }> }`; `isActivity(checkpointBlock) === true`; `exerciseHeading(checkpointBlock)` returns `{ kind: 'checkpoint', label: 'Checkpoint', detail: null }`; `KIND_ORDER` ends with `'checkpoint'`.

- [ ] **Step 1: Write the failing tests**

In `tests/content.test.js`:
- `test('checkpoint blocks need instructions, a command and well-formed files', ...)`: a valid checkpoint (with and without `files`) gives no errors. These each report one error: missing `instructions`, missing `command`, `files` that is not an array, a file with an empty `path`, a file with an absolute path (`/tmp/x.rs`), a path containing `..`, a file with empty `contents`. Messages: `Expected nonempty instructions`, `Expected nonempty command`, `Expected files with a relative path and contents`.
- Extend the `exerciseHeading` test: a checkpoint gives `{ kind: 'checkpoint', label: 'Checkpoint', detail: null }`. Extend the `activityNames` test: two checkpoints are named `Checkpoint 1` and `Checkpoint 2`.

In `tests/progress.test.js`:
- `test('checkpoints count as activities and appear in the progress report', ...)`: a lesson with one `mcq` and one `checkpoint`. With only the mcq completed, `lessonProgress` is `{ completed: 1, total: 2 }` and `isLessonComplete` is false; after `completeBlock` on the checkpoint it is true. `progressReport(...).kinds` contains `{ kind: 'checkpoint', completed: 1, total: 1 }` after the last activity in the kinds list.

- [ ] **Step 2: Run and see them fail**

Run: `npm test`
Expected: FAIL. The new tests fail ("Unsupported block type"; `progressReport` throws on `tally` being undefined).

- [ ] **Step 3: Implement**

Add `'checkpoint'` to `isActivity`; `fields.checkpoint = ['instructions', 'command']`; validate `files` when present (array; every entry has a nonempty `path` that does not start with `/` and has no `..` segment, plus nonempty `contents`); `exerciseHeading` returns the checkpoint heading before the `fix-error` branch; append `'checkpoint'` to `KIND_ORDER`. Update the authoring doc and both specs (one scenario each: "Learner reports a checkpoint done" → recorded as completed).

- [ ] **Step 4: Run and see them pass**

Run: `npm test && npm run validate`
Expected: all tests pass; `validate` reports 34 lessons, 0 errors.

- [ ] **Step 5: Commit** on `feat/level-8-01-checkpoint`: `feat: add the checkpoint block type`

### Task 2: Checkpoint renderer and dashboard label

**Files:**
- Create: `js/ui/blocks/checkpoint.js`
- Modify: `js/ui/lesson-page.js:13` (`renderers.checkpoint = renderCheckpoint`)
- Modify: `js/ui/icons.js` (`paths.checkpoint`: a flag on the 20px grid, same stroke style)
- Modify: `js/ui/dashboard.js:7` (`KIND_LABELS.checkpoint = 'Checkpoints'`)
- Modify: `css/components.css` (checkpoint styles reusing existing tokens)
- Modify: `openspec/specs/lesson-player/spec.md` (new requirement "Checkpoint blocks are self-reported", scenarios: copy a file; report done; already done on reload)

**Interfaces:**
- Consumes: `blockHeader`, `completedBadge`, `createFeedback` from `js/ui/blocks/feedback.js`; `renderMarkdown`/`renderInline` from `js/domain/markdown.js` (use whichever the text block uses); `context.markComplete`, `context.isComplete`, `context.name`.
- Produces: `renderCheckpoint(block, context) -> HTMLElement`.

- [ ] **Step 1: Implement `renderCheckpoint`.** It renders the header (icon, "Checkpoint", completed badge); the instructions as markdown; for each file, a figure with the path as its caption, a `<pre><code>` with the contents and a "Copy `<path>`" button; the command in a `<pre>`; and a button "I've done this". Clicking the button calls `context.markComplete()`, shows the badge, and announces "Checkpoint marked as done." through the feedback live region. If `context.isComplete` is set, the button starts disabled with the text "Done". A copy uses `navigator.clipboard.writeText`. On success the feedback says `Copied <path>.`; on rejection or a missing API it says `Could not copy. Select the text and copy it yourself.`. Neither result marks anything complete.

- [ ] **Step 2: Run the unit suite** (no DOM runner in this repo; Task 4 has the browser check)

Run: `npm test`
Expected: PASS (unchanged count + Task 1's).

- [ ] **Step 3: Commit:** `feat: render checkpoint blocks`

### Task 3: `verify:capstone` script

**Files:**
- Create: `scripts/verify-capstone.js`
- Modify: `package.json` (`"verify:capstone": "node scripts/verify-capstone.js"`)
- Test: `tests/verify-capstone.test.js`; register it in `tests/index.js`

**Interfaces:**
- Produces: `export async function verifyCapstone(milestones, { run, prepare })` where `milestones` is `Array<{ number: number, lessonId: string, files: Array<{path, contents}>, final: boolean }>`, built from the curriculum level `capstone` in order (lesson index + 1 = milestone number; `files` = every checkpoint block's `files` in that lesson; `final` = last lesson). `prepare(number) -> Promise<string>` copies `capstone/reference/milestone-<number>/` (excluding `target/`) to a fresh `mkdtemp` dir and returns it. `run(dir, args) -> Promise<{ code: number, output: string }>` runs cargo. Returns `{ errors: string[], milestones: number }`.
- Also export `findCargo(env = process.env, exists = fs.existsSync) -> string | null`: the first of `env.CARGO`, `cargo` found on `env.PATH`, or `${env.HOME}/.cargo/bin/cargo`; null if none.

- [ ] **Step 1: Write the failing tests** (fake `run`/`prepare`, no cargo needed)
- `test('writes files from all earlier milestones before running cargo test', ...)`: with three milestones, the third run's dir has received the files of milestones 1, 2 and 3 (assert by having `prepare` return a temp dir and reading the files back).
- `test('runs fmt and clippy only for the final milestone', ...)`: the recorded `run` args are `['test']` for non-final milestones, and `['fmt', '--check']`, `['clippy', '--', '-D', 'warnings']`, `['test']` for the final one.
- `test('reports the milestone and command that failed', ...)`: `run` returns code 101 for milestone 2 `test` → `errors` equals `['milestone 2 (model-and-commands): cargo test failed']` followed by the output's last 20 lines.
- `test('findCargo prefers CARGO, then PATH, then ~/.cargo/bin', ...)` with fake `exists`.

- [ ] **Step 2: Run and see them fail.** Run: `npm test`. Expected: FAIL, module not found.

- [ ] **Step 3: Implement.** `main()` loads `content/curriculum.js` and the lesson modules, builds `milestones` for the `capstone` level (zero milestones while the level is absent prints `No capstone milestones yet.` and exits 0), and calls `findCargo`. If cargo is missing it prints `cargo not found: install Rust with rustup (https://rustup.rs) or set CARGO.` and exits 1. Otherwise it runs, prints `Verified <n> capstone milestone(s) with cargo.`, removes every temp dir in a `finally`, and exits 1 on any error. Use `child_process.execFile` with the cargo path (no shell).

- [ ] **Step 4: Run and see them pass.** Run: `npm test && npm run verify:capstone`. Expected: tests pass; the script prints `No capstone milestones yet.`

- [ ] **Step 5: Commit:** `build: verify capstone checkpoints with cargo`

### Task 4: Level 8 entry and lesson 1 "Leave the browser"

**Files:**
- Modify: `content/curriculum.js` (new level after `traits-in-depth`: `id: 'capstone'`, `title: 'Capstone'`, `description: 'Leave the browser and build a task tracker you can put on GitHub.'`; lesson `leave-the-browser`, "Leave the browser", "Install Rust, start a Cargo project and make your first commit.")
- Create: `content/lessons/leave-the-browser.js`
- Create: `capstone/reference/milestone-1/` (`Cargo.toml`, `src/main.rs`, `.gitignore` with `/target`)
- Modify: root `.gitignore` (add `capstone/reference/*/target/`, so a cargo run inside a reference never stages build output)
- Modify: `index.html` (meta: "thirty-five short lessons ... and a capstone project you build on your own machine")
- Modify: `openspec/specs/course-content/spec.md` (new requirement "Level 8 curriculum content": the capstone follows Level 7, lists its lessons in order, every lesson has a graded question and ends with a checkpoint; grows with each lesson)

- [ ] **Step 1: Write the lesson.** Blocks: an intro (why leave the browser; what they'll build, showing the four commands); installing (link to `https://rustup.rs`; macOS/Linux one-liner; Windows `rustup-init.exe` + Visual Studio C++ build tools; "if it fails": restart the terminal, `rustup --version`, `cargo --version`); `cargo new tasks` and the layout, linking `[Hello Cargo & Rust](./lesson.html?id=hello-cargo-rust)`; an `mcq` about what `cargo new` creates; reading `std::env::args()` (skip the program name); git (`git init`, the `/target` ignore Cargo writes, first commit); a `fill` (`std::env::{{blank}}()` → `args`); and a `checkpoint` with no files, command `cargo run -- add "Buy milk"`, and instructions saying it should print `["add", "Buy milk"]` and that the work should be committed.
- [ ] **Step 2: Write `milestone-1`**, the reference binary that prints the args vector with `{:?}`.
- [ ] **Step 3: Run the checks.** Run: `npm test && npm run validate && npm run verify:capstone`. Expected: 35 lessons, 0 errors; `Verified 1 capstone milestone(s) with cargo.`
- [ ] **Step 4: Browser check** (local static server, `lesson.html?id=leave-the-browser`, light and dark, 390px and 1280px): blocks render with no raw markdown; the checkpoint button marks it done and the badge shows; reload keeps it done; the lesson counts as complete only after the mcq, the fill and the checkpoint; the dashboard lists "Checkpoints 1/1"; axe shows 0 violations on the lesson page and the dashboard. Check a copy failure on any later lesson's file (Task 5) by overriding `navigator.clipboard.writeText` to reject.
- [ ] **Step 5: Commit:** `feat: add the capstone level and the leave the browser lesson`

### Task 5: Lesson 2 "Model and commands"

**Files:**
- Modify: `content/curriculum.js` (lesson `model-and-commands`, "Model and commands", "Describe tasks with structs and enums, and turn arguments into commands.")
- Create: `content/lessons/model-and-commands.js`
- Create: `capstone/reference/milestone-2/` (`src/lib.rs` with the milestone 2 contract, `src/main.rs` calling `parse_command`)
- Modify: `index.html` (thirty-six), `openspec/specs/course-content/spec.md`

- [ ] **Step 1: Write the checkpoint file `tests/milestone_2.rs`** in the lesson's checkpoint block, with these tests (helper `fn args(words: &[&str]) -> Vec<String>`):
  - `parses_add_joining_words`: `["add","Buy","milk"]` → `Ok(Command::Add("Buy milk".to_string()))`
  - `parses_list_done_and_remove`: `["list"]` → `Ok(Command::List)`; `["done","2"]` → `Ok(Command::Done(2))`; `["remove","3"]` → `Ok(Command::Remove(3))`
  - `missing_arguments`: `[]`, `["add"]` and `["done"]` each give `matches!(…, Err(TaskError::MissingArgument))`
  - `unknown_command_and_invalid_id`: `["fly"]` gives `Err(TaskError::UnknownCommand(w)) if w == "fly"`; `["done","two"]` gives `Err(TaskError::InvalidId(t)) if t == "two"`
  - `add_issues_increasing_ids`: `add("Buy milk")` → `Ok(1)`, `add("Walk")` → `Ok(2)`; two tasks, both `Status::Todo`
  - `complete_and_remove`: `complete(1)` → `Ok(())` and the status is `Done`; `complete(9)` gives `Err(TaskError::TaskNotFound(9))`; `remove(1)`, then `add("Next")` → `Ok(3)`
  - `add_rejects_bad_titles`: `""`, `"   "`, `"a\tb"`, `"a\nb"` each give `Err(TaskError::InvalidTitle)`; `"  padded  "` is accepted and stored unchanged
  - `displays_tasks`: `"1. [ ] Buy milk"` for Todo, `"1. [x] Buy milk"` for Done
- [ ] **Step 2: Run verify and see it fail** against an empty `milestone-2` (`src/lib.rs` empty). Run: `npm run verify:capstone`. Expected: `milestone 2 (model-and-commands): cargo test failed`.
- [ ] **Step 3: Write the lesson and the reference.** Lesson blocks: link back to [Structs and methods], [Enums and Option], [Match and if let], [Traits]; library plus binary (`src/lib.rs` + `use tasks::...` in `main.rs`); `Task`/`Status` with the derives; `impl Display`; `Command` and `parse_command` with `match` on slices; a small `TaskError` ("the commands can fail", with a note that lesson 3 grows it); `TaskList`; an `mcq` (why `tasks()` returns `&[Task]`) and a `fill`; and the checkpoint (file `tests/milestone_2.rs`, command `cargo test`, instructions listing the contract table rows for milestone 2). Write the reference.
- [ ] **Step 4: Run all checks.** Run: `npm test && npm run validate && npm run verify:capstone`. Expected: 36 lessons; `Verified 2 capstone milestone(s) with cargo.`
- [ ] **Step 5: Commit:** `feat: add the model and commands lesson`. This ends branch 1.

### Task 6: Lesson 3 "Save to disk"

**Files:** lesson `save-to-disk` ("Save to disk", "Store tasks in a file and grow a custom error type that works with ?."); `content/lessons/save-to-disk.js`; `capstone/reference/milestone-3/`; `index.html` (thirty-seven); course-content spec. Branch `feat/level-8-02-capstone`.

- [ ] **Step 1: Write the checkpoint file `tests/milestone_3.rs`.** Each test uses its own path `std::env::temp_dir().join(format!("tasks-m3-{}-{}.txt", std::process::id(), "<test name>"))` and removes it at the end.
  - `save_writes_the_line_format`: after `add("Buy milk")`, `add("Walk")`, `complete(2)` and `save`, the file reads `"1\ttodo\tBuy milk\n2\tdone\tWalk\n"`
  - `round_trip`: `load` after `save` gives a list whose `tasks()` equals the original's
  - `load_missing_file_is_empty`: zero tasks, and the next `add` → `Ok(1)`
  - `load_continues_ids`: a file containing ids 2 and 5 → the next `add` → `Ok(6)`
  - `load_skips_blank_lines`: `"1\ttodo\tA\n\n2\tdone\tB\n\n"` loads 2 tasks
  - `load_reports_malformed_lines`: `"1\ttodo\n"` → `MalformedLine { line: 1 }`; `"1\ttodo\tA\nx\ttodo\tB\n"` → `line: 2`; `"1\tlater\tA\n"` → `line: 1`
  - `io_errors_are_wrapped`: `load` on a directory path → `Err(TaskError::Io(_))`; `TaskError::from(std::io::Error::other("x"))` matches `Io(_)`
  - `errors_display_and_implement_error`: every variant's `to_string()` is non-empty; `let _: &dyn std::error::Error = &TaskError::InvalidTitle;`
- [ ] **Step 2: Run verify and see it fail** against `milestone-3` copied from `milestone-2`. Expected: `milestone 3 (save-to-disk): cargo test failed`.
- [ ] **Step 3: Write the lesson and the reference.** Link back to [Error handling], [Iterators], [Strings in depth]. Cover the line format and why tabs are rejected; `std::fs::write` and `read_to_string`; treating `ErrorKind::NotFound` as an empty list; parsing with `lines().enumerate()`, `split('\t')` and `?`; growing `TaskError` with `Display`, `Error` and `From<io::Error>`; the known limitation that removing the highest id and reloading reuses it, pointing at "make it yours". Include an `mcq` and a `fill`, then the checkpoint (file `tests/milestone_3.rs`, `cargo test`).
- [ ] **Step 4: Run.** `npm test && npm run validate && npm run verify:capstone`. Expected: 37 lessons; `Verified 3 capstone milestone(s) with cargo.`
- [ ] **Step 5: Commit:** `feat: add the save to disk lesson`

### Task 7: Lesson 4 "Organize and test"

**Files:** lesson `organize-and-test` ("Organize and test", "Split the project into modules and test it from the outside."); `content/lessons/organize-and-test.js`; `capstone/reference/milestone-4/` (`src/{lib,main,model,storage,cli,error}.rs`, unit tests inside `model.rs`); `index.html` (thirty-eight); course-content spec.

- [ ] **Step 1: Write the checkpoint file `tests/milestone_4.rs`:**
  - `modules_expose_the_api`: `tasks::model::TaskList::new()`, `tasks::cli::parse_command`, `tasks::storage::{save, load}` and `tasks::error::TaskError` all resolve (use each once).
  - `binary_runs_end_to_end`: in a fresh temp dir (`current_dir`), `env!("CARGO_BIN_EXE_tasks")` with `add Buy milk` prints `Added task 1`, and `list` prints `1. [ ] Buy milk`. `done 9` exits with code 1 and stderr starts with `error: `. Then `done 1` followed by `list` prints `1. [x] Buy milk`.
  - `empty_list_message`: `list` in a fresh dir prints `No tasks yet.`
- [ ] **Step 2: Run verify and see it fail** against `milestone-4` copied from `milestone-3`.
- [ ] **Step 3: Write the lesson and the reference.** Link back to [Modules]. Cover the `mod` files, `pub use` re-exports (and why: earlier tests keep passing), unit tests with `#[cfg(test)]` next to the code vs. integration tests in `tests/`, `CARGO_BIN_EXE_<name>`, and the binary behavior table. Include an `mcq` and a `fill`, then the checkpoint (file `tests/milestone_4.rs`, `cargo test`; the instructions say the milestone 2 and 3 files must still pass).
- [ ] **Step 4: Run.** Expected: 38 lessons; `Verified 4 capstone milestone(s) with cargo.` (milestone 4 runs the milestone 2, 3 and 4 tests)
- [ ] **Step 5: Commit:** `feat: add the organize and test lesson`

### Task 8: Lesson 5 "Ship it", final copy and checks

**Files:** lesson `ship-it` ("Ship it", "Polish the project, publish it on GitHub and make it your own."); `content/lessons/ship-it.js`; `capstone/reference/milestone-5/` (milestone 4 plus a `README.md`, fmt- and clippy-clean); `index.html` (thirty-nine); course-content spec (the level is complete); `README.md` if it lists levels.

- [ ] **Step 1: Write the lesson.** A README outline (what it does, install with `cargo install --path .`, usage with the four commands, how to run the tests); `cargo fmt` and `cargo clippy`; creating the GitHub repo and pushing; presenting it (repo description and topics, a short LinkedIn post template that names what was built and what was learned, without inflated claims); "make it yours" ideas (keep the next id in the file, due dates, priorities, `list --done`/`--todo` filters, an `edit` command, a `TASKS_FILE` override). Include an `mcq` and a `fill`, then the checkpoint (no files; command `cargo fmt --check && cargo clippy -- -D warnings && cargo test`; instructions: the repo is pushed and the README is in place).
- [ ] **Step 2: Write `milestone-5`** and make it pass fmt and clippy.
- [ ] **Step 3: Run the full checks.** `npm test && npm run validate && npm run verify:capstone && npm run verify:solutions`. Expected: 39 lessons, 0 planned; `Verified 5 capstone milestone(s) with cargo.`; solutions count unchanged from before Level 8 (77).
- [ ] **Step 4: Browser check** of all five lessons and the dashboard (light and dark, 390px and 1280px, axe 0 violations, no raw markdown, the course map shows "Level 8: Capstone").
- [ ] **Step 5: Commit:** `feat: add the ship it lesson`

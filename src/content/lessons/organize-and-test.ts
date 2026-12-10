import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

const milestone4Tests = `use std::path::PathBuf;

fn fresh_dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("tasks-m4-{}-{name}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn modules_expose_the_api() {
    let mut list = tasks::model::TaskList::new();
    let id = list.add("Buy milk").unwrap();
    assert_eq!(id, 1);
    let command = tasks::cli::parse_command(&["add".to_string(), "milk".to_string()]);
    assert!(command.is_ok());
    let path = std::env::temp_dir().join(format!("tasks-m4-{}-api.txt", std::process::id()));
    tasks::storage::save(&list, &path).unwrap();
    let _loaded: tasks::model::TaskList = tasks::storage::load(&path).unwrap();
    let _: tasks::error::TaskError = tasks::error::TaskError::MissingArgument;
    std::fs::remove_file(&path).unwrap();
}

#[test]
fn binary_runs_end_to_end() {
    let dir = fresh_dir("binary_runs_end_to_end");
    let run = |args: &[&str]| {
        std::process::Command::new(env!("CARGO_BIN_EXE_tasks"))
            .args(args)
            .current_dir(&dir)
            .output()
            .unwrap()
    };

    let output = run(&["add", "Buy milk"]);
    assert_eq!(String::from_utf8(output.stdout).unwrap(), "Added task 1\\n");

    let output = run(&["list"]);
    assert_eq!(
        String::from_utf8(output.stdout).unwrap(),
        "1. [ ] Buy milk\\n"
    );

    let output = run(&["done", "9"]);
    assert_eq!(output.status.code(), Some(1));
    assert!(
        String::from_utf8(output.stderr)
            .unwrap()
            .starts_with("error: ")
    );

    let output = run(&["done", "1"]);
    assert_eq!(
        String::from_utf8(output.stdout).unwrap(),
        "Completed task 1\\n"
    );

    let output = run(&["list"]);
    assert_eq!(
        String::from_utf8(output.stdout).unwrap(),
        "1. [x] Buy milk\\n"
    );

    std::fs::remove_dir_all(&dir).unwrap();
}

#[test]
fn empty_list_message() {
    let dir = fresh_dir("empty_list_message");
    let output = std::process::Command::new(env!("CARGO_BIN_EXE_tasks"))
        .arg("list")
        .current_dir(&dir)
        .output()
        .unwrap();
    assert_eq!(String::from_utf8(output.stdout).unwrap(), "No tasks yet.\\n");
    std::fs::remove_dir_all(&dir).unwrap();
}
`;

export default {
  id: 'organize-and-test',
  title: 'Organize and test',
  description: 'Split the project into modules and test it from the outside.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        '`src/lib.rs` has grown into a model, a parser, storage and an error type all in one file. This lesson splits it into modules and tests the whole program from the outside, building on [Modules](./lesson.html?id=modules).',
        '',
        'The split is by responsibility:',
        '',
        '```',
        'src/',
        '  lib.rs      — declares the modules and re-exports the public API',
        '  model.rs    — Status, Task, TaskList',
        '  storage.rs  — save, load',
        '  cli.rs      — Command, parse_command',
        '  error.rs    — TaskError',
        '  main.rs     — the binary',
        '```',
      ),
    },
    {
      type: 'text', key: 'lib', markdown: md(
        '## Declare the modules',
        '',
        '`lib.rs` becomes small: it declares each module and re-exports the public items at the crate root:',
        '',
        '```rust',
        'pub mod cli;',
        'pub mod error;',
        'pub mod model;',
        'pub mod storage;',
        '',
        'pub use cli::{Command, parse_command};',
        'pub use error::TaskError;',
        'pub use model::{Status, Task, TaskList};',
        'pub use storage::{load, save};',
        '```',
        '',
        'The `pub use` matters: the milestone 2 and 3 test files still write `tasks::TaskList`, `tasks::parse_command`, `tasks::load` and the rest at the crate root. Re-exporting keeps those names available, so every earlier test keeps passing without a single edit.',
      ),
    },
    {
      type: 'text', key: 'pub-crate', markdown: md(
        '## Visibility between modules',
        '',
        'Most of the move is mechanical. One line changes meaning: `storage` needs to build a `TaskList` with specific ids and a specific next id, but those fields are private. Make them visible to the crate, and only the crate:',
        '',
        '```rust',
        'pub struct TaskList {',
        '    pub(crate) tasks: Vec<Task>,',
        '    pub(crate) next_id: u32,',
        '}',
        '```',
        '',
        '`pub(crate)` means "visible inside this crate, hidden from callers". `storage.rs` can now write `list.tasks.push(...)` and `list.next_id = ...`, but a program using your library still cannot touch them.',
      ),
    },
    {
      type: 'text', key: 'binary', markdown: md(
        '## Wire up the binary',
        '',
        '`main.rs` becomes the real program. It parses the arguments, loads `tasks.txt`, runs the command, saves, and reports any error on stderr with exit code 1:',
        '',
        '```rust',
        'fn main() {',
        '    let args: Vec<String> = std::env::args().skip(1).collect();',
        '    if let Err(error) = run_program(&args) {',
        '        eprintln!("error: {error}");',
        '        std::process::exit(1);',
        '    }',
        '}',
        '```',
        '',
        'The command output is now pinned, so the tests know what to expect:',
        '',
        '| Command | Output |',
        '| --- | --- |',
        '| `add <title>` | `Added task <id>` |',
        '| `list` | each task\'s `Display` on its own line, or `No tasks yet.` |',
        '| `done <id>` | `Completed task <id>` |',
        '| `remove <id>` | `Removed task <id>` |',
        '| any error | `error: <message>` on stderr, exit code 1 |',
      ),
    },
    {
      type: 'text', key: 'tests', markdown: md(
        '## Unit tests and integration tests',
        '',
        'There are two kinds of tests, and they answer different questions.',
        '',
        '- A **unit test** sits in the same module as the code it tests, inside a `#[cfg(test)]` module. It tests one unit — for example, that `add` assigns increasing ids. Put a couple next to `TaskList` in `model.rs`.',
        '- An **integration test** lives in a `tests/` directory and sees the crate the way a real user does: only the public API. It can even run your compiled binary with `env!("CARGO_BIN_EXE_tasks")`, driving `add`, `list`, `done` and `remove` as separate processes in a fresh directory.',
        '',
        'The checkpoint below does both: it checks the module paths exist, and it runs the binary end to end.',
      ),
    },
    {
      type: 'mcq', key: 'why-re-export',
      prompt: 'Why does `lib.rs` re-export `TaskList`, `parse_command` and friends with `pub use`?',
      options: [
        { text: 'The milestone 2 and 3 tests use those names at the crate root, so re-exporting keeps them compiling unchanged', correct: true },
        { text: 'Re-exporting makes the modules compile faster', correct: false },
        { text: 'Only re-exported items can be called from `main.rs`', correct: false },
      ],
      explanation: '`tasks::TaskList` and `tasks::parse_command` are crate-root names the earlier checkpoints rely on. `pub use` lifts the items out of `model` and `cli` back to the root, so the API the tests depend on is stable across the refactor.',
    },
    {
      type: 'fill', key: 'bin-exe',
      prompt: 'An integration test launches the compiled binary with `env!("CARGO_BIN_EXE_{{blank}}")`.',
      answers: [['tasks']],
      explanation: 'Cargo defines `CARGO_BIN_EXE_<name>` for every binary target when running integration tests. The package is called `tasks`, so the macro is `CARGO_BIN_EXE_tasks`.',
    },
    {
      type: 'checkpoint', key: 'modules-milestone',
      instructions: md(
        'Your fourth milestone is the refactor. Split `lib.rs` into `model`, `storage`, `cli` and `error` modules, re-export the public API at the crate root, and give the binary the behavior in the table above. Add a couple of unit tests in `model.rs`.',
        '',
        'The milestone 2 and 3 test files must still pass against the re-exported root names — that is the point of `pub use`. Copy the test file below and run it; it checks the module paths and runs the binary end to end.',
      ),
      command: 'cargo test',
      files: [{ path: 'tests/milestone_4.rs', contents: milestone4Tests }],
    },
  ],
} satisfies Lesson;

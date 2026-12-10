import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

const milestone2Tests = `use tasks::{Command, Status, Task, TaskError, TaskList, parse_command};

fn args(words: &[&str]) -> Vec<String> {
    words.iter().map(|w| w.to_string()).collect()
}

#[test]
fn parses_add_joining_words() {
    assert_eq!(
        parse_command(&args(&["add", "Buy", "milk"])).unwrap(),
        Command::Add("Buy milk".to_string())
    );
}

#[test]
fn parses_list_done_and_remove() {
    assert_eq!(parse_command(&args(&["list"])).unwrap(), Command::List);
    assert_eq!(
        parse_command(&args(&["done", "2"])).unwrap(),
        Command::Done(2)
    );
    assert_eq!(
        parse_command(&args(&["remove", "3"])).unwrap(),
        Command::Remove(3)
    );
}

#[test]
fn missing_arguments() {
    for words in [&[][..], &["add"][..], &["done"][..]] {
        assert!(matches!(
            parse_command(&args(words)),
            Err(TaskError::MissingArgument)
        ));
    }
}

#[test]
fn unknown_command_and_invalid_id() {
    assert!(matches!(parse_command(&args(&["fly"])),
        Err(TaskError::UnknownCommand(w)) if w == "fly"));
    assert!(matches!(parse_command(&args(&["done", "two"])),
        Err(TaskError::InvalidId(t)) if t == "two"));
}

#[test]
fn add_issues_increasing_ids() {
    let mut list = TaskList::new();
    assert_eq!(list.add("Buy milk").unwrap(), 1);
    assert_eq!(list.add("Walk").unwrap(), 2);
    assert_eq!(list.tasks().len(), 2);
    assert!(list.tasks().iter().all(|task| task.status == Status::Todo));
}

#[test]
fn complete_and_remove() {
    let mut list = TaskList::new();
    list.add("Buy milk").unwrap();
    list.add("Walk").unwrap();
    list.complete(1).unwrap();
    assert_eq!(list.tasks()[0].status, Status::Done);
    assert!(matches!(list.complete(9), Err(TaskError::TaskNotFound(9))));
    list.remove(1).unwrap();
    assert_eq!(list.add("Next").unwrap(), 3);
}

#[test]
fn add_rejects_bad_titles() {
    let mut list = TaskList::new();
    for title in ["", "   ", "a\\tb", "a\\nb"] {
        assert!(matches!(list.add(title), Err(TaskError::InvalidTitle)));
    }
    assert_eq!(list.add("  padded  ").unwrap(), 1);
    assert_eq!(list.tasks()[0].title, "  padded  ");
}

#[test]
fn displays_tasks() {
    assert_eq!(
        Task {
            id: 1,
            title: "Buy milk".to_string(),
            status: Status::Todo
        }
        .to_string(),
        "1. [ ] Buy milk"
    );
    assert_eq!(
        Task {
            id: 1,
            title: "Buy milk".to_string(),
            status: Status::Done
        }
        .to_string(),
        "1. [x] Buy milk"
    );
}
`;

export default {
  id: 'model-and-commands',
  title: 'Model and commands',
  description: 'Describe tasks with structs and enums, and turn arguments into commands.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Your program currently prints its arguments and stops. A real task tracker needs a **model** of a task and a way to turn raw arguments into **commands**. This lesson builds both, using the ideas from [Structs & methods](./lesson.html?id=structs-methods), [Enums & Option](./lesson.html?id=enums-option), [match & if let](./lesson.html?id=match-if-let) and [Traits](./lesson.html?id=traits).',
        '',
        'So far `cargo run` built a single source file. A library plus a thin binary scales better: the interesting code lives in `src/lib.rs` and is easy to test, while `src/main.rs` just wires the pieces together. Create `src/lib.rs`, move your logic there, and use it from `main.rs` with `use tasks::...;`. The crate is called `tasks` because that is the name in `Cargo.toml`.',
      ),
    },
    {
      type: 'text', key: 'task-status', markdown: md(
        '## Model a task',
        '',
        'A task has an id, a title, and a state. Model the state as an enum and the task as a struct:',
        '',
        '```rust',
        '#[derive(Debug, Clone, Copy, PartialEq)]',
        'pub enum Status {',
        '    Todo,',
        '    Done,',
        '}',
        '',
        '#[derive(Debug, Clone, PartialEq)]',
        'pub struct Task {',
        '    pub id: u32,',
        '    pub title: String,',
        '    pub status: Status,',
        '}',
        '```',
        '',
        'The `derive`s do the boring work: `Debug` lets you print a value, `Clone` copies it, and `PartialEq` lets you compare two values with `==`. `Status` also derives `Copy`, because it is small enough to copy freely.',
      ),
    },
    {
      type: 'text', key: 'display', markdown: md(
        'A task is printed as `1. [ ] Buy milk` (todo) or `1. [x] Buy milk` (done). Implement `Display` to control that:',
        '',
        '```rust',
        'impl std::fmt::Display for Task {',
        '    fn fmt(&self, f: &mut std::fmt::Formatter<\'_>) -> std::fmt::Result {',
        '        let mark = if self.status == Status::Done { \'x\' } else { \' \' };',
        '        write!(f, "{}. [{}] {}", self.id, mark, self.title)',
        '    }',
        '}',
        '```',
      ),
    },
    {
      type: 'text', key: 'command', markdown: md(
        '## Turn arguments into a command',
        '',
        'The four commands are an enum, and the parser turns the raw words into one:',
        '',
        '```rust',
        '#[derive(Debug, PartialEq)]',
        'pub enum Command {',
        '    Add(String),',
        '    List,',
        '    Done(u32),',
        '    Remove(u32),',
        '}',
        '```',
        '',
        '`parse_command` takes the arguments **after** the program name (so `main` still calls `std::env::args().skip(1)`). It looks at the first word and `match`es on it. The remaining words become the command\'s data:',
        '',
        '```rust',
        'pub fn parse_command(args: &[String]) -> Result<Command, TaskError> {',
        '    let (first, rest) = args.split_first().ok_or(TaskError::MissingArgument)?;',
        '    match first.as_str() {',
        '        "add" => {',
        '            if rest.is_empty() {',
        '                return Err(TaskError::MissingArgument);',
        '            }',
        '            Ok(Command::Add(rest.join(" ")))',
        '        }',
        '        "list" => Ok(Command::List),',
        '        "done" => Ok(Command::Done(parse_id(rest)?)),',
        '        "remove" => Ok(Command::Remove(parse_id(rest)?)),',
        '        other => Err(TaskError::UnknownCommand(other.to_string())),',
        '    }',
        '}',
        '```',
        '',
        '`rest.join(" ")` turns `["Buy", "milk"]` back into one title, `"Buy milk"`. An id like `"2"` is parsed with `str::parse`, and `"two"` fails that parse.',
      ),
    },
    {
      type: 'text', key: 'task-error', markdown: md(
        '## The commands can fail',
        '',
        '`parse_command` returns a `Result`, so the error type needs to describe every way a command can go wrong:',
        '',
        '```rust',
        '#[derive(Debug)]',
        'pub enum TaskError {',
        '    MissingArgument,',
        '    UnknownCommand(String),',
        '    InvalidId(String),',
        '    InvalidTitle,',
        '    TaskNotFound(u32),',
        '}',
        '```',
        '',
        'Keep this enum small for now — it only covers what the commands can do. The next lesson grows it into a full error type, so the file operations can report failures too.',
      ),
    },
    {
      type: 'text', key: 'task-list', markdown: md(
        '## Hold tasks in a list',
        '',
        '`TaskList` stores the tasks and hands out ids:',
        '',
        '```rust',
        '#[derive(Debug)]',
        'pub struct TaskList {',
        '    tasks: Vec<Task>,',
        '    next_id: u32,',
        '}',
        '',
        'impl TaskList {',
        '    pub fn new() -> Self {',
        '        TaskList { tasks: Vec::new(), next_id: 1 }',
        '    }',
        '',
        '    pub fn add(&mut self, title: &str) -> Result<u32, TaskError> {',
        '        if title.trim().is_empty() || title.contains(\'\\t\') || title.contains(\'\\n\') {',
        '            return Err(TaskError::InvalidTitle);',
        '        }',
        '        let id = self.next_id;',
        '        self.next_id += 1;',
        '        self.tasks.push(Task { id, title: title.to_string(), status: Status::Todo });',
        '        Ok(id)',
        '    }',
        '',
        '    pub fn complete(&mut self, id: u32) -> Result<(), TaskError> {',
        '        let task = self.tasks.iter_mut().find(|task| task.id == id)',
        '            .ok_or(TaskError::TaskNotFound(id))?;',
        '        task.status = Status::Done;',
        '        Ok(())',
        '    }',
        '',
        '    pub fn remove(&mut self, id: u32) -> Result<(), TaskError> {',
        '        let index = self.tasks.iter().position(|task| task.id == id)',
        '            .ok_or(TaskError::TaskNotFound(id))?;',
        '        self.tasks.remove(index);',
        '        Ok(())',
        '    }',
        '',
        '    pub fn tasks(&self) -> &[Task] {',
        '        &self.tasks',
        '    }',
        '}',
        '',
        'impl Default for TaskList {',
        '    fn default() -> Self {',
        '        Self::new()',
        '    }',
        '}',
        '```',
        '',
        '`add` refuses a title that is empty, only whitespace, or contains a tab or a newline — a tab would corrupt the file later. Ids start at 1 and only go up: `next_id` is never decreased, so a removed id is never handed out again within one list. A `Default` implementation next to `new` is idiomatic: it just calls `Self::new()`.',
      ),
    },
    {
      type: 'mcq', key: 'why-borrow',
      prompt: 'Why does `tasks()` return `&[Task]` instead of `Vec<Task>`?',
      options: [
        { text: 'It borrows the tasks so callers can read them without taking ownership or being able to change the list', correct: true },
        { text: 'It copies the tasks so callers can modify them freely', correct: false },
        { text: 'It moves the tasks out of the list, leaving the list empty', correct: false },
      ],
      explanation: '`&[Task]` is a shared borrow: the caller reads the tasks, the list keeps owning them, and nothing can mutate through that reference. Returning a `Vec<Task>` would clone the whole list on every call.',
    },
    {
      type: 'fill', key: 'join-words',
      prompt: 'To build the title from `["Buy", "milk"]`, `parse_command` calls `rest.{{blank}}(" ")`.',
      answers: [['join']],
      explanation: '`rest.join(" ")` joins the remaining words with a single space, turning `["Buy", "milk"]` into the title `"Buy milk"`.',
    },
    {
      type: 'checkpoint', key: 'model-milestone',
      instructions: md(
        'Your second milestone is the model and the parser. Make your `src/lib.rs` expose exactly these public items, because the tests you will copy in next rely on each name:',
        '',
        '- `Status { Todo, Done }` — `Debug, Clone, Copy, PartialEq`',
        '- `Task { id: u32, title: String, status: Status }` — `Debug, Clone, PartialEq`, plus a `Display` that prints `1. [ ] Buy milk` or `1. [x] Buy milk`',
        '- `Command { Add(String), List, Done(u32), Remove(u32) }` — `Debug, PartialEq`',
        '- `parse_command(args: &[String]) -> Result<Command, TaskError>`',
        '- `TaskList` with `new`, `add(&mut self, &str) -> Result<u32, TaskError>`, `complete`, `remove`, and `tasks(&self) -> &[Task]`',
        '- `TaskError` with `MissingArgument`, `UnknownCommand(String)`, `InvalidId(String)`, `InvalidTitle`, `TaskNotFound(u32)`',
        '',
        '`add` rejects empty, whitespace-only, tab-containing and newline-containing titles, and ids never go backwards. Copy the test file below into your project and run it.',
      ),
      command: 'cargo test',
      files: [{ path: 'tests/milestone_2.rs', contents: milestone2Tests }],
    },
  ],
} satisfies Lesson;

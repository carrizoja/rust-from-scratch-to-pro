import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

const milestone3Tests = String.raw`use tasks::{TaskError, TaskList, load, save};

fn temp_path(name: &str) -> std::path::PathBuf {
    std::env::temp_dir().join(format!("tasks-m3-{}-{}.txt", std::process::id(), name))
}

#[test]
fn save_writes_the_line_format() {
    let path = temp_path("save_writes_the_line_format");
    let mut list = TaskList::new();
    list.add("Buy milk").unwrap();
    list.add("Walk").unwrap();
    list.complete(2).unwrap();
    save(&list, &path).unwrap();
    assert_eq!(
        std::fs::read_to_string(&path).unwrap(),
        "1\ttodo\tBuy milk\n2\tdone\tWalk\n"
    );
    std::fs::remove_file(&path).unwrap();
}

#[test]
fn round_trip() {
    let path = temp_path("round_trip");
    let mut list = TaskList::new();
    list.add("Buy milk").unwrap();
    list.add("Walk").unwrap();
    list.complete(1).unwrap();
    save(&list, &path).unwrap();
    let loaded = load(&path).unwrap();
    assert_eq!(loaded.tasks(), list.tasks());
    std::fs::remove_file(&path).unwrap();
}

#[test]
fn load_missing_file_is_empty() {
    let path = temp_path("load_missing_file_is_empty");
    let mut list = load(&path).unwrap();
    assert_eq!(list.tasks().len(), 0);
    assert_eq!(list.add("First").unwrap(), 1);
}

#[test]
fn load_continues_ids() {
    let path = temp_path("load_continues_ids");
    std::fs::write(&path, "2\ttodo\tA\n5\tdone\tB\n").unwrap();
    let mut list = load(&path).unwrap();
    assert_eq!(list.add("Next").unwrap(), 6);
    std::fs::remove_file(&path).unwrap();
}

#[test]
fn load_skips_blank_lines() {
    let path = temp_path("load_skips_blank_lines");
    std::fs::write(&path, "1\ttodo\tA\n\n2\tdone\tB\n\n").unwrap();
    let list = load(&path).unwrap();
    assert_eq!(list.tasks().len(), 2);
    std::fs::remove_file(&path).unwrap();
}

#[test]
fn load_reports_malformed_lines() {
    let path = temp_path("load_reports_malformed_lines");
    std::fs::write(&path, "1\ttodo\n").unwrap();
    assert!(matches!(
        load(&path),
        Err(TaskError::MalformedLine { line: 1 })
    ));
    std::fs::write(&path, "1\ttodo\tA\nx\ttodo\tB\n").unwrap();
    assert!(matches!(
        load(&path),
        Err(TaskError::MalformedLine { line: 2 })
    ));
    std::fs::write(&path, "1\tlater\tA\n").unwrap();
    assert!(matches!(
        load(&path),
        Err(TaskError::MalformedLine { line: 1 })
    ));
    std::fs::remove_file(&path).unwrap();
}

#[test]
fn io_errors_are_wrapped() {
    let dir = std::env::temp_dir();
    assert!(matches!(load(&dir), Err(TaskError::Io(_))));
    assert!(matches!(
        TaskError::from(std::io::Error::other("x")),
        TaskError::Io(_)
    ));
}

#[test]
fn errors_display_and_implement_error() {
    let errors = [
        TaskError::MissingArgument,
        TaskError::UnknownCommand("fly".to_string()),
        TaskError::InvalidId("two".to_string()),
        TaskError::InvalidTitle,
        TaskError::TaskNotFound(9),
        TaskError::Io(std::io::Error::other("x")),
        TaskError::MalformedLine { line: 1 },
    ];
    for error in &errors {
        assert!(!error.to_string().is_empty());
    }
    let _: &dyn std::error::Error = &TaskError::InvalidTitle;
}
`;

export default {
  id: 'save-to-disk',
  title: 'Save to disk',
  description: 'Store tasks in a file and grow a custom error type that works with ?.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Your program models tasks and parses commands, but every task vanishes when the process exits. This lesson saves the list to a file and reads it back, using the file and error ideas from [Error handling](./lesson.html?id=error-handling), [Iterators](./lesson.html?id=iterators) and [Strings in depth](./lesson.html?id=strings-in-depth).',
        '',
        'The file is a plain text file, `tasks.txt`, one task per line. Keeping it readable means a person can open it and check it — and means the parsing code stays simple.',
      ),
    },
    {
      type: 'text', key: 'line-format', markdown: md(
        '## The line format',
        '',
        'Each line is three fields separated by a tab: the id, the status, and the title:',
        '',
        '```',
        '1\ttodo\tBuy milk',
        '2\tdone\tWalk the dog',
        '```',
        '',
        '`todo` and `done` are the on-disk spelling of `Status::Todo` and `Status::Done`. Because a tab separates fields, a title must never contain one — which is exactly why `add` rejects tabs. A title with a tab would be written as one field and read back as two, silently corrupting the file.',
      ),
    },
    {
      type: 'text', key: 'save', markdown: md(
        '## Write the file',
        '',
        '`save` turns the list into one string and writes it in a single call:',
        '',
        '```rust',
        'pub fn save(list: &TaskList, path: &Path) -> Result<(), TaskError> {',
        '    let mut contents = String::new();',
        '    for task in list.tasks() {',
        '        let status = match task.status {',
        '            Status::Todo => "todo",',
        '            Status::Done => "done",',
        '        };',
        '        contents.push_str(&format!("{}\\t{}\\t{}\\n", task.id, status, task.title));',
        '    }',
        '    std::fs::write(path, contents)?;',
        '    Ok(())',
        '}',
        '```',
        '',
        '`std::fs::write` does all the work in one go, and the `?` turns its io error into a `TaskError`. It takes a `&Path`, so it works with both `Path` and `PathBuf` — callers just pass a reference.',
      ),
    },
    {
      type: 'text', key: 'load', markdown: md(
        '## Read it back',
        '',
        '`load` reads the file, skips blank lines, and turns each remaining line into a task:',
        '',
        '```rust',
        'pub fn load(path: &Path) -> Result<TaskList, TaskError> {',
        '    let contents = match std::fs::read_to_string(path) {',
        '        Ok(contents) => contents,',
        '        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(TaskList::new()),',
        '        Err(error) => return Err(error.into()),',
        '    };',
        '    let mut list = TaskList::new();',
        '    for (index, line) in contents.lines().enumerate() {',
        '        if line.is_empty() {',
        '            continue;',
        '        }',
        '        let fields: Vec<&str> = line.split(\'\\t\').collect();',
        '        if fields.len() != 3 {',
        '            return Err(TaskError::MalformedLine { line: index + 1 });',
        '        }',
        '        let id: u32 = fields[0]',
        '            .parse()',
        '            .map_err(|_| TaskError::MalformedLine { line: index + 1 })?;',
        '        let status = match fields[1] {',
        '            "todo" => Status::Todo,',
        '            "done" => Status::Done,',
        '            _ => return Err(TaskError::MalformedLine { line: index + 1 }),',
        '        };',
        '        list.tasks.push(Task { id, title: fields[2].to_string(), status });',
        '        list.next_id = list.next_id.max(id + 1);',
        '    }',
        '    Ok(list)',
        '}',
        '```',
        '',
        'A missing file is not an error — the first run starts with nothing, so `load` treats `ErrorKind::NotFound` as an empty list. Blank lines are skipped so a trailing newline in an editor never breaks loading. Any other line that is not exactly three tab-separated fields — a non-numeric id, an unknown status, a missing field — is a `MalformedLine` naming the 1-based line number.',
      ),
    },
    {
      type: 'text', key: 'grow-error', markdown: md(
        '## Grow the error type',
        '',
        'File operations can fail in ways the commands never could, so `TaskError` gains two variants and becomes a full error type:',
        '',
        '```rust',
        'pub enum TaskError {',
        '    MissingArgument,',
        '    UnknownCommand(String),',
        '    InvalidId(String),',
        '    InvalidTitle,',
        '    TaskNotFound(u32),',
        '    Io(std::io::Error),',
        '    MalformedLine { line: usize },',
        '}',
        '```',
        '',
        'Three small impls make `?` work with it everywhere: a `Display` impl that gives every variant a readable message, `impl std::error::Error`, and a `From<std::io::Error>` so a `?` on an io call converts the error automatically. The tests compare errors with `matches!` rather than `assert_eq!`, because `std::io::Error` does not implement `PartialEq`.',
      ),
    },
    {
      type: 'text', key: 'known-limitation', markdown: md(
        '## A known limitation',
        '',
        '`load` sets the next id to one more than the highest id in the file. That means if you remove the highest-numbered task, save, and reload, that id is handed out again. It is a small wart, not a bug in this course\'s scope — and "keep the next id in the file" is one of the "make it yours" ideas in the final lesson.',
      ),
    },
    {
      type: 'mcq', key: 'why-reject-tabs',
      prompt: 'Why does `add` reject a title that contains a tab?',
      options: [
        { text: 'Tabs separate the file\'s fields, so a tab in a title would be read back as extra columns', correct: true },
        { text: 'Tabs are not valid characters in Rust strings', correct: false },
        { text: 'The `Display` implementation cannot print tabs', correct: false },
      ],
      explanation: 'The line format is `id`, `status`, `title` split on tabs. A tab inside a title would make one field look like two on the next `load`, corrupting the list. Rejecting it up front keeps the file format unambiguous.',
    },
    {
      type: 'fill', key: 'not-found',
      prompt: 'When the file does not exist, `load` returns an empty list: `if error.kind() == std::io::ErrorKind::{{blank}}`.',
      answers: [['NotFound']],
      explanation: 'The first run has no file yet, which is normal rather than an error. `load` treats `ErrorKind::NotFound` as an empty list, and every other io error as a real failure.',
    },
    {
      type: 'checkpoint', key: 'storage-milestone',
      instructions: md(
        'Your third milestone is persistence. Add to `src/lib.rs`:',
        '',
        '- `save(list: &TaskList, path: &Path) -> Result<(), TaskError>`',
        '- `load(path: &Path) -> Result<TaskList, TaskError>`',
        '- Two new `TaskError` variants: `Io(std::io::Error)` and `MalformedLine { line: usize }`',
        '- `Display`, `std::error::Error` and `From<std::io::Error>` impls for `TaskError`',
        '',
        'The file format is one line per task, `id`, `todo` or `done`, and `title`, separated by tabs, in list order. A missing file loads as an empty list; blank lines are skipped; a malformed line reports its 1-based line number; and after loading, the next id is one more than the highest loaded id. Copy the test file below and run it.',
      ),
      command: 'cargo test',
      files: [{ path: 'tests/milestone_3.rs', contents: milestone3Tests }],
    },
  ],
} satisfies Lesson;

use std::fmt;
use std::path::Path;

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum Status {
    Todo,
    Done,
}

#[derive(Debug, Clone, PartialEq)]
pub struct Task {
    pub id: u32,
    pub title: String,
    pub status: Status,
}

impl fmt::Display for Task {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let mark = if self.status == Status::Done {
            'x'
        } else {
            ' '
        };
        write!(f, "{}. [{}] {}", self.id, mark, self.title)
    }
}

#[derive(Debug, PartialEq)]
pub enum Command {
    Add(String),
    List,
    Done(u32),
    Remove(u32),
}

#[derive(Debug)]
pub enum TaskError {
    MissingArgument,
    UnknownCommand(String),
    InvalidId(String),
    InvalidTitle,
    TaskNotFound(u32),
    Io(std::io::Error),
    MalformedLine { line: usize },
}

impl fmt::Display for TaskError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            TaskError::MissingArgument => write!(f, "a command is missing its argument"),
            TaskError::UnknownCommand(command) => write!(f, "unknown command: {command}"),
            TaskError::InvalidId(id) => write!(f, "invalid id: {id}"),
            TaskError::InvalidTitle => {
                write!(f, "a title must not be empty or contain tabs or newlines")
            }
            TaskError::TaskNotFound(id) => write!(f, "task {id} not found"),
            TaskError::Io(error) => write!(f, "io error: {error}"),
            TaskError::MalformedLine { line } => write!(f, "malformed line {line}"),
        }
    }
}

impl std::error::Error for TaskError {}

impl From<std::io::Error> for TaskError {
    fn from(error: std::io::Error) -> Self {
        TaskError::Io(error)
    }
}

pub fn parse_command(args: &[String]) -> Result<Command, TaskError> {
    let (first, rest) = args.split_first().ok_or(TaskError::MissingArgument)?;
    match first.as_str() {
        "add" => {
            if rest.is_empty() {
                return Err(TaskError::MissingArgument);
            }
            Ok(Command::Add(rest.join(" ")))
        }
        "list" => Ok(Command::List),
        "done" => Ok(Command::Done(parse_id(rest)?)),
        "remove" => Ok(Command::Remove(parse_id(rest)?)),
        other => Err(TaskError::UnknownCommand(other.to_string())),
    }
}

fn parse_id(rest: &[String]) -> Result<u32, TaskError> {
    let text = rest.first().ok_or(TaskError::MissingArgument)?;
    text.parse::<u32>()
        .map_err(|_| TaskError::InvalidId(text.clone()))
}

#[derive(Debug)]
pub struct TaskList {
    tasks: Vec<Task>,
    next_id: u32,
}

impl TaskList {
    pub fn new() -> Self {
        TaskList {
            tasks: Vec::new(),
            next_id: 1,
        }
    }

    pub fn add(&mut self, title: &str) -> Result<u32, TaskError> {
        if title.trim().is_empty() || title.contains('\t') || title.contains('\n') {
            return Err(TaskError::InvalidTitle);
        }
        let id = self.next_id;
        self.next_id += 1;
        self.tasks.push(Task {
            id,
            title: title.to_string(),
            status: Status::Todo,
        });
        Ok(id)
    }

    pub fn complete(&mut self, id: u32) -> Result<(), TaskError> {
        let task = self
            .tasks
            .iter_mut()
            .find(|task| task.id == id)
            .ok_or(TaskError::TaskNotFound(id))?;
        task.status = Status::Done;
        Ok(())
    }

    pub fn remove(&mut self, id: u32) -> Result<(), TaskError> {
        let index = self
            .tasks
            .iter()
            .position(|task| task.id == id)
            .ok_or(TaskError::TaskNotFound(id))?;
        self.tasks.remove(index);
        Ok(())
    }

    pub fn tasks(&self) -> &[Task] {
        &self.tasks
    }
}

impl Default for TaskList {
    fn default() -> Self {
        Self::new()
    }
}

pub fn save(list: &TaskList, path: &Path) -> Result<(), TaskError> {
    let mut contents = String::new();
    for task in list.tasks() {
        let status = match task.status {
            Status::Todo => "todo",
            Status::Done => "done",
        };
        contents.push_str(&format!("{}\t{}\t{}\n", task.id, status, task.title));
    }
    std::fs::write(path, contents)?;
    Ok(())
}

pub fn load(path: &Path) -> Result<TaskList, TaskError> {
    let contents = match std::fs::read_to_string(path) {
        Ok(contents) => contents,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(TaskList::new()),
        Err(error) => return Err(error.into()),
    };
    let mut list = TaskList::new();
    for (index, line) in contents.lines().enumerate() {
        if line.is_empty() {
            continue;
        }
        let fields: Vec<&str> = line.split('\t').collect();
        if fields.len() != 3 {
            return Err(TaskError::MalformedLine { line: index + 1 });
        }
        let id: u32 = fields[0]
            .parse()
            .map_err(|_| TaskError::MalformedLine { line: index + 1 })?;
        let status = match fields[1] {
            "todo" => Status::Todo,
            "done" => Status::Done,
            _ => return Err(TaskError::MalformedLine { line: index + 1 }),
        };
        list.tasks.push(Task {
            id,
            title: fields[2].to_string(),
            status,
        });
        list.next_id = list.next_id.max(id + 1);
    }
    Ok(list)
}

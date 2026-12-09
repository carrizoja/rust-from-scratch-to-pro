use std::fmt;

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

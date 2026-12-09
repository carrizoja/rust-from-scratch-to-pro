use std::fmt;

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

use crate::error::TaskError;

#[derive(Debug, PartialEq)]
pub enum Command {
    Add(String),
    List,
    Done(u32),
    Remove(u32),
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

use std::path::Path;

use crate::error::TaskError;
use crate::model::{Status, Task, TaskList};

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

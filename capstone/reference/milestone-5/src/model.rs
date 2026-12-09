use std::fmt;

use crate::error::TaskError;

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

#[derive(Debug)]
pub struct TaskList {
    pub(crate) tasks: Vec<Task>,
    pub(crate) next_id: u32,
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn add_assigns_increasing_ids() {
        let mut list = TaskList::new();
        assert_eq!(list.add("Buy milk").unwrap(), 1);
        assert_eq!(list.add("Walk").unwrap(), 2);
        assert!(list.tasks().iter().all(|task| task.status == Status::Todo));
    }

    #[test]
    fn add_rejects_bad_titles() {
        let mut list = TaskList::new();
        for title in ["", "   ", "a\tb", "a\nb"] {
            assert!(matches!(list.add(title), Err(TaskError::InvalidTitle)));
        }
    }
}

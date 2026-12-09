use std::path::Path;

use tasks::{Command, TaskError, load, parse_command, save};

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if let Err(error) = run_program(&args) {
        eprintln!("error: {error}");
        std::process::exit(1);
    }
}

fn run_program(args: &[String]) -> Result<(), TaskError> {
    let command = parse_command(args)?;
    let path = Path::new("tasks.txt");
    let mut list = load(path)?;
    match command {
        Command::Add(title) => {
            let id = list.add(&title)?;
            println!("Added task {id}");
        }
        Command::List => {
            if list.tasks().is_empty() {
                println!("No tasks yet.");
            } else {
                for task in list.tasks() {
                    println!("{task}");
                }
            }
        }
        Command::Done(id) => {
            list.complete(id)?;
            println!("Completed task {id}");
        }
        Command::Remove(id) => {
            list.remove(id)?;
            println!("Removed task {id}");
        }
    }
    save(&list, path)?;
    Ok(())
}

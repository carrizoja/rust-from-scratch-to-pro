# tasks

A small command-line task tracker written in Rust, using only the standard library.

## Install

```sh
cargo install --path .
```

## Usage

```sh
tasks add "Buy milk"    # add a task
tasks list              # list all tasks
tasks done 2            # mark task 2 as done
tasks remove 2          # remove task 2
```

Tasks are stored in `tasks.txt` in the current directory, one task per line.

## Run the tests

```sh
cargo test
```

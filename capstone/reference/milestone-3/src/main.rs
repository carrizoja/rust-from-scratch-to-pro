use tasks::parse_command;

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    match parse_command(&args) {
        Ok(command) => println!("{command:?}"),
        Err(error) => println!("error: {error:?}"),
    }
}

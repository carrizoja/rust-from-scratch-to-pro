import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'match-if-let',
  title: 'match & if let',
  description: 'Handle alternatives using pattern matching.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        '`match` compares a value against a list of **patterns** and runs the first **arm** that fits. Like `if`, it is an expression, so it produces a value:',
        '',
        '```rust',
        'enum Coin { Penny, Nickel, Dime, Quarter }',
        '',
        'fn value_in_cents(coin: Coin) -> u32 {',
        '    match coin {',
        '        Coin::Penny => 1,',
        '        Coin::Nickel => 5,',
        '        Coin::Dime => 10,',
        '        Coin::Quarter => 25,',
        '    }',
        '}',
        '```',
        '',
        'Matches are **exhaustive**: every possible value must be covered by some arm. Use `_` as a catch-all pattern for "anything else".',
      ),
    },
    {
      type: 'text', key: 'binding', markdown: md(
        '## Binding values',
        '',
        'Patterns can pull data out of a variant by naming it. This is how you read what is inside an `Option`:',
        '',
        '```rust',
        'fn double(maybe: Option<i32>) -> Option<i32> {',
        '    match maybe {',
        '        Some(n) => Some(n * 2), // n is the inner value',
        '        None => None,',
        '    }',
        '}',
        '```',
        '',
        'An arm can add a **guard** with `if`, such as `Some(n) if n > 100 => ...`. Arms are tried top to bottom, so put specific patterns before general ones.',
      ),
    },
    {
      type: 'mcq', key: 'missing-arm',
      prompt: 'What happens if a `match` on `Coin` has arms for `Penny`, `Nickel` and `Dime` only?',
      options: [
        { text: 'It fails to compile with E0004: non-exhaustive patterns, `Coin::Quarter` not covered.', correct: true },
        { text: 'It compiles, and a `Quarter` makes the match return 0.', correct: false },
        { text: 'It compiles, but the program panics when it sees a `Quarter`.', correct: false },
      ],
      explanation: 'Rust checks exhaustiveness at compile time and names the missing pattern. Add a `Coin::Quarter` arm, or a `_` arm if a default makes sense.',
    },
    {
      type: 'code', key: 'fix-non-exhaustive', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0004]: non-exhaustive patterns: `Coin::Quarter` not covered**.',
        '',
        'Fix the `match` so every coin is handled. A quarter is worth 25 cents.',
      ),
      starter: `enum Coin {
    Penny,
    Nickel,
    Dime,
    Quarter,
}

fn value_in_cents(coin: Coin) -> u32 {
    match coin {
        Coin::Penny => 1,
        Coin::Nickel => 5,
        Coin::Dime => 10,
    }
}

fn main() {
    println!("{}", value_in_cents(Coin::Dime));
}
`,
      tests: `#[test]
fn values_small_coins() {
    assert_eq!(value_in_cents(Coin::Penny), 1);
    assert_eq!(value_in_cents(Coin::Nickel), 5);
    assert_eq!(value_in_cents(Coin::Dime), 10);
}

#[test]
fn values_a_quarter() {
    assert_eq!(value_in_cents(Coin::Quarter), 25);
}`,
      solution: `enum Coin {
    Penny,
    Nickel,
    Dime,
    Quarter,
}

fn value_in_cents(coin: Coin) -> u32 {
    match coin {
        Coin::Penny => 1,
        Coin::Nickel => 5,
        Coin::Dime => 10,
        Coin::Quarter => 25,
    }
}

fn main() {
    println!("{}", value_in_cents(Coin::Dime));
}
`,
    },
    {
      type: 'code', key: 'apply-command',
      instructions: md(
        'Complete `apply` with a `match` on `command`:',
        '',
        '- `Add(n)` returns `total + n`.',
        '- `Subtract(n)` returns `total - n`.',
        '- `Reset` returns 0.',
      ),
      starter: `enum Command {
    Add(i32),
    Subtract(i32),
    Reset,
}

fn apply(total: i32, command: Command) -> i32 {
    total
}

fn main() {
    println!("{}", apply(10, Command::Add(5)));
}
`,
      tests: `#[test]
fn adds() {
    assert_eq!(apply(10, Command::Add(5)), 15);
}

#[test]
fn subtracts() {
    assert_eq!(apply(10, Command::Subtract(3)), 7);
}

#[test]
fn resets() {
    assert_eq!(apply(42, Command::Reset), 0);
}`,
      solution: `enum Command {
    Add(i32),
    Subtract(i32),
    Reset,
}

fn apply(total: i32, command: Command) -> i32 {
    match command {
        Command::Add(n) => total + n,
        Command::Subtract(n) => total - n,
        Command::Reset => 0,
    }
}

fn main() {
    println!("{}", apply(10, Command::Add(5)));
}
`,
    },
    {
      type: 'text', key: 'if-let', markdown: md(
        '## if let',
        '',
        'When you care about only one pattern, a full `match` with a `_ => {}` arm is noisy. `if let` runs a block only when the pattern matches, and can have an `else`:',
        '',
        '```rust',
        'let maybe_name: Option<&str> = Some("ferris");',
        '',
        'if let Some(name) = maybe_name {',
        '    println!("hello, {name}");',
        '} else {',
        '    println!("hello, stranger");',
        '}',
        '```',
        '',
        'The trade-off: `if let` does not check exhaustiveness, so the compiler will not warn you about a case you forgot.',
      ),
    },
    {
      type: 'fill', key: 'if-let-some',
      prompt: 'To run code only when `maybe` holds a value `n`, write `if let {{blank}}(n) = maybe { ... }`.',
      answers: [['Some']],
      explanation: 'The pattern `Some(n)` matches a present value and binds it to `n`. When `maybe` is `None`, the block is skipped.',
    },
    {
      type: 'code', key: 'describe-age',
      instructions: 'Use `if let` in `describe` to return `"age N"` (for example `"age 30"`) when an age is present, and `"age unknown"` when it is `None`. `format!` builds a String the same way `println!` prints one.',
      starter: `fn describe(age: Option<u32>) -> String {
    String::new()
}

fn main() {
    println!("{}", describe(Some(30)));
}
`,
      tests: `#[test]
fn describes_known_age() {
    assert_eq!(describe(Some(30)), "age 30");
}

#[test]
fn describes_missing_age() {
    assert_eq!(describe(None), "age unknown");
}`,
      solution: `fn describe(age: Option<u32>) -> String {
    if let Some(years) = age {
        format!("age {years}")
    } else {
        String::from("age unknown")
    }
}

fn main() {
    println!("{}", describe(Some(30)));
}
`,
    },
  ],
} satisfies Lesson;

import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'error-handling',
  title: 'Error handling with Result',
  description: 'Return errors as values and pass them on with ?.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Some failures are bugs, and `panic!` stops the program. Others are expected: a user types "abc" where a number belongs, or a file is missing. For those, a function returns a **`Result`**, an enum with two variants:',
        '',
        '```rust',
        'enum Result<T, E> {',
        '    Ok(T),  // success, holding the value',
        '    Err(E), // failure, holding the error',
        '}',
        '```',
        '',
        'Parsing text into a number is a typical example. `parse` returns `Result<i32, ParseIntError>` here, and `match` handles both outcomes:',
        '',
        '```rust',
        'let input = "42";',
        'match input.parse::<i32>() {',
        '    Ok(n) => println!("got {n}"),',
        '    Err(e) => println!("not a number: {e}"),',
        '}',
        '```',
        '',
        'The caller cannot use the value without deciding what to do about the error. `unwrap()` and `expect("message")` take the `Ok` value and panic on `Err`, so keep them for cases that really cannot fail.',
      ),
    },
    {
      type: 'mcq', key: 'parse-overflow',
      prompt: 'A `u8` holds 0 to 255. What does `"300".parse::<u8>()` return?',
      options: [
        { text: 'An `Err`, because 300 does not fit in a `u8`', correct: true },
        { text: '`Ok(255)`, the largest value that fits', correct: false },
        { text: '`Ok(44)`, because the value wraps around', correct: false },
      ],
      explanation: '`parse` checks the whole text and the range of the target type. "300" is a number but too large for `u8`, so the result is `Err` with a "number too large" error.',
    },
    {
      type: 'text', key: 'question-mark', markdown: md(
        '## Passing errors on with ?',
        '',
        'Often a function cannot fix an error itself and should hand it to its caller. Writing `?` after a `Result` does exactly that: on `Ok` it gives you the value, and on `Err` it returns the error from the current function straight away.',
        '',
        '```rust',
        'use std::num::ParseIntError;',
        '',
        'fn double(text: &str) -> Result<i32, ParseIntError> {',
        '    let n: i32 = text.parse()?; // returns the Err early if parsing fails',
        '    Ok(n * 2)',
        '}',
        '```',
        '',
        '`?` can only return an error from a function whose own return type has room for it, such as a `Result`. Note the final `Ok(...)`: a function returning `Result` must wrap its success value.',
      ),
    },
    {
      type: 'code', key: 'fix-question-mark', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0277]: the `?` operator can only be used in a function that returns `Result` or `Option` (or another type that implements `FromResidual`)**.',
        '',
        'Change `parse_sum` to return `Result<i32, ParseIntError>`, so `?` can pass parse errors to the caller. Import the error type with `use std::num::ParseIntError;`, and remember to wrap the sum in `Ok`.',
      ),
      starter: `fn parse_sum(a: &str, b: &str) -> i32 {
    let x: i32 = a.parse()?;
    let y: i32 = b.parse()?;
    x + y
}

fn main() {
    println!("{:?}", parse_sum("2", "3"));
}
`,
      tests: `#[test]
fn adds_two_numbers() {
    assert_eq!(parse_sum("2", "3"), Ok(5));
}

#[test]
fn reports_a_bad_first_number() {
    assert!(parse_sum("two", "3").is_err());
}

#[test]
fn reports_a_bad_second_number() {
    assert!(parse_sum("2", "").is_err());
}`,
      solution: `use std::num::ParseIntError;

fn parse_sum(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let x: i32 = a.parse()?;
    let y: i32 = b.parse()?;
    Ok(x + y)
}

fn main() {
    println!("{:?}", parse_sum("2", "3"));
}
`,
    },
    {
      type: 'fill', key: 'propagate',
      prompt: 'Inside a function that returns a `Result`, write `let n: i32 = text.parse(){{blank}};` to pass a parse error to the caller.',
      answers: [['?']],
      explanation: 'The `?` operator unwraps an `Ok` value, or returns the `Err` from the enclosing function.',
    },
    {
      type: 'code', key: 'sum-lines',
      instructions: md(
        'Complete `total` so it parses every entry of `lines` as an `i32` and returns their sum.',
        '',
        'If any entry is not a valid number, return that parse error instead. Using `?` inside the loop does this for you.',
      ),
      starter: `use std::num::ParseIntError;

fn total(lines: &[&str]) -> Result<i32, ParseIntError> {
    Ok(0)
}

fn main() {
    println!("{:?}", total(&["10", "20", "12"]));
}
`,
      tests: `#[test]
fn sums_valid_numbers() {
    assert_eq!(total(&["10", "20", "12"]), Ok(42));
}

#[test]
fn sums_negative_numbers() {
    assert_eq!(total(&["5", "-8"]), Ok(-3));
}

#[test]
fn fails_on_an_invalid_entry() {
    assert!(total(&["10", "ten", "12"]).is_err());
}

#[test]
fn an_empty_list_sums_to_zero() {
    assert_eq!(total(&[]), Ok(0));
}`,
      solution: `use std::num::ParseIntError;

fn total(lines: &[&str]) -> Result<i32, ParseIntError> {
    let mut sum = 0;
    for line in lines {
        let n: i32 = line.parse()?;
        sum += n;
    }
    Ok(sum)
}

fn main() {
    println!("{:?}", total(&["10", "20", "12"]));
}
`,
    },
    {
      type: 'code', key: 'withdraw',
      instructions: md(
        'Errors can be any type. Here, a `String` describes what went wrong.',
        '',
        'Complete `withdraw` so it returns `Ok` with the new balance when `amount` is at most `balance`. Otherwise it returns `Err` with the message `"insufficient funds"`.',
      ),
      starter: `fn withdraw(balance: u32, amount: u32) -> Result<u32, String> {
    Ok(balance)
}

fn main() {
    println!("{:?}", withdraw(100, 30));
}
`,
      tests: `#[test]
fn subtracts_an_affordable_amount() {
    assert_eq!(withdraw(100, 30), Ok(70));
}

#[test]
fn allows_withdrawing_everything() {
    assert_eq!(withdraw(50, 50), Ok(0));
}

#[test]
fn refuses_too_large_an_amount() {
    assert_eq!(withdraw(20, 21), Err(String::from("insufficient funds")));
}`,
      solution: `fn withdraw(balance: u32, amount: u32) -> Result<u32, String> {
    if amount > balance {
        Err(String::from("insufficient funds"))
    } else {
        Ok(balance - amount)
    }
}

fn main() {
    println!("{:?}", withdraw(100, 30));
}
`,
    },
  ],
} satisfies Lesson;

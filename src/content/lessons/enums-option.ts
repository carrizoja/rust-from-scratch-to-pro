import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'enums-option',
  title: 'Enums & Option',
  description: 'Represent alternatives and optional values.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'An **enum** defines a type whose value is exactly one of several **variants**:',
        '',
        '```rust',
        '#[derive(Debug, PartialEq)]',
        'enum Direction {',
        '    North,',
        '    East,',
        '    South,',
        '    West,',
        '}',
        '',
        'let heading = Direction::North;',
        'if heading == Direction::North {',
        '    println!("going up");',
        '}',
        '```',
        '',
        'Name a variant with the enum name and `::`. Deriving `PartialEq` lets you compare variants with `==`, and `Debug` lets you print them with `{:?}`.',
      ),
    },
    {
      type: 'text', key: 'data', markdown: md(
        '## Variants can carry data',
        '',
        'Each variant can hold its own kind of data, so one enum replaces several loosely related structs:',
        '',
        '```rust',
        'enum Message {',
        '    Quit,                    // no data',
        '    Move { x: i32, y: i32 }, // named fields',
        '    Write(String),           // one String',
        '}',
        '',
        'let m = Message::Write(String::from("hi"));',
        '```',
        '',
        'Enums can have methods in an `impl` block, just like structs. To read the data inside a variant you use `match`, which the next lesson covers.',
      ),
    },
    {
      type: 'code', key: 'traffic-light',
      instructions: md(
        'Complete `next` so the light cycles: `Red` becomes `Green`, `Green` becomes `Yellow`, and `Yellow` becomes `Red`.',
        '',
        'The enum derives `PartialEq`, so an `if` / `else if` chain comparing with `==` is enough here.',
      ),
      starter: `#[derive(Debug, PartialEq, Clone, Copy)]
enum Light {
    Red,
    Yellow,
    Green,
}

fn next(light: Light) -> Light {
    light
}

fn main() {
    println!("{:?}", next(Light::Red));
}
`,
      tests: `#[test]
fn red_turns_green() {
    assert_eq!(next(Light::Red), Light::Green);
}

#[test]
fn green_turns_yellow() {
    assert_eq!(next(Light::Green), Light::Yellow);
}

#[test]
fn yellow_turns_red() {
    assert_eq!(next(Light::Yellow), Light::Red);
}`,
      solution: `#[derive(Debug, PartialEq, Clone, Copy)]
enum Light {
    Red,
    Yellow,
    Green,
}

fn next(light: Light) -> Light {
    if light == Light::Red {
        Light::Green
    } else if light == Light::Green {
        Light::Yellow
    } else {
        Light::Red
    }
}

fn main() {
    println!("{:?}", next(Light::Red));
}
`,
    },
    {
      type: 'text', key: 'option', markdown: md(
        '## Option instead of null',
        '',
        'Rust has no `null`. A value that might be missing has the type `Option<T>`, an enum from the standard library:',
        '',
        '```rust',
        'enum Option<T> {',
        '    Some(T),',
        '    None,',
        '}',
        '```',
        '',
        '`Some` and `None` are in scope everywhere, so you write `Some(5)` or `None` directly. Because `Option<i32>` is not an `i32`, the compiler makes you deal with the missing case before using the number.',
        '',
        'A few methods help without needing `match` yet:',
        '',
        '- `is_some()` and `is_none()` ask which variant you have.',
        '- `unwrap_or(default)` returns the inner value, or `default` for `None`.',
        '- `unwrap()` returns the inner value but **panics** on `None`, so avoid it unless `None` is truly impossible.',
      ),
    },
    {
      type: 'mcq', key: 'option-add',
      prompt: 'Given `let maybe: Option<i32> = Some(2);`, why does `maybe + 1` fail to compile?',
      options: [
        { text: '`Option<i32>` is a different type from `i32`, and `+` is not defined for it; you must handle the `None` case first.', correct: true },
        { text: 'Integers in an `Option` are immutable, so they cannot be added to.', correct: false },
        { text: '`maybe` was moved when it was created.', correct: false },
        { text: 'It does compile, and the result is `Some(3)`.', correct: false },
      ],
      explanation: 'The compiler keeps `Option<i32>` and `i32` apart so a missing value can never be used by accident. Convert first, for example with `maybe.unwrap_or(0) + 1`.',
    },
    {
      type: 'fill', key: 'option-values',
      prompt: 'An `Option<i32>` holding 7 is written `{{blank}}(7)`, and one holding nothing is written {{blank}}.',
      answers: [['Some'], ['None']],
      explanation: '`Some(value)` wraps a present value and `None` means no value. Both are variants of `Option`.',
    },
    {
      type: 'code', key: 'safe-divide',
      instructions: 'Make `divide` return `None` when `divisor` is 0, and `Some` with the quotient otherwise, instead of panicking.',
      starter: `fn divide(dividend: i32, divisor: i32) -> Option<i32> {
    Some(dividend / divisor)
}

fn main() {
    println!("{:?}", divide(10, 2));
}
`,
      tests: `#[test]
fn divides_normally() {
    assert_eq!(divide(10, 2), Some(5));
}

#[test]
fn division_by_zero_is_none() {
    assert_eq!(divide(1, 0), None);
}`,
      solution: `fn divide(dividend: i32, divisor: i32) -> Option<i32> {
    if divisor == 0 {
        None
    } else {
        Some(dividend / divisor)
    }
}

fn main() {
    println!("{:?}", divide(10, 2));
}
`,
    },
    {
      type: 'code', key: 'fix-option-add', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0369]: cannot add `{integer}` to `Option<i32>`**: `score` might be `None`, so it cannot be used as a number directly.',
        '',
        'Fix `add_bonus` so a missing score counts as 0. It must return the score plus 10.',
      ),
      starter: `fn add_bonus(score: Option<i32>) -> i32 {
    score + 10
}

fn main() {
    println!("{}", add_bonus(Some(5)));
}
`,
      tests: `#[test]
fn adds_bonus_to_score() {
    assert_eq!(add_bonus(Some(5)), 15);
}

#[test]
fn missing_score_counts_as_zero() {
    assert_eq!(add_bonus(None), 10);
}`,
      solution: `fn add_bonus(score: Option<i32>) -> i32 {
    score.unwrap_or(0) + 10
}

fn main() {
    println!("{}", add_bonus(Some(5)));
}
`,
    },
  ],
} satisfies Lesson;

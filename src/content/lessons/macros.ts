import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'macros',
  title: 'Declarative macros',
  description: 'Write macros that generate code with macro_rules!.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'You have called macros since your first program: `println!`, `vec!`, and `format!` all end with `!`. A **macro** is code that writes code. The compiler expands each call into ordinary Rust before checking types, which lets macros do things functions cannot, such as taking any number of arguments.',
        '',
        'You define your own with `macro_rules!`. Each rule has a pattern on the left and the code to produce on the right:',
        '',
        '```rust',
        'macro_rules! square {',
        '    ($x:expr) => {',
        '        $x * $x',
        '    };',
        '}',
        '',
        'let area = square!(4); // expands to 4 * 4',
        '```',
        '',
        '`$x:expr` captures any expression and names it `$x`. The part after the colon is a **fragment specifier**. Common ones are `expr` (an expression), `ident` (a name such as a variable or function), and `ty` (a type).',
        '',
        'A `macro_rules!` macro can only be used after its definition in the file, so macros usually sit near the top.',
      ),
    },
    {
      type: 'mcq', key: 'expr-grouping',
      prompt: 'With the `square!` macro above, what does `square!(1 + 2)` evaluate to?',
      options: [
        { text: '9', correct: true },
        { text: '5, because it becomes `1 + 2 * 1 + 2`', correct: false },
        { text: 'It does not compile', correct: false },
      ],
      explanation: 'An `expr` fragment stays one grouped expression when it is substituted, so the result is `(1 + 2) * (1 + 2)`. Rust macros work on syntax trees, not on raw text like C macros.',
    },
    {
      type: 'code', key: 'fix-macro-order', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error: cannot find macro `max_of` in this scope**.',
        '',
        '`larger` uses `max_of!` before the macro is defined. Move the whole `macro_rules! max_of { ... }` definition above `larger`.',
      ),
      starter: `fn larger(a: i32, b: i32) -> i32 {
    max_of!(a, b)
}

macro_rules! max_of {
    ($a:expr, $b:expr) => {
        if $a > $b { $a } else { $b }
    };
}

fn main() {
    println!("{}", larger(3, 7));
}
`,
      tests: `#[test]
fn picks_the_larger_number() {
    assert_eq!(larger(3, 7), 7);
    assert_eq!(larger(9, -2), 9);
}

#[test]
fn equal_numbers_give_that_number() {
    assert_eq!(larger(4, 4), 4);
}`,
      solution: `macro_rules! max_of {
    ($a:expr, $b:expr) => {
        if $a > $b { $a } else { $b }
    };
}

fn larger(a: i32, b: i32) -> i32 {
    max_of!(a, b)
}

fn main() {
    println!("{}", larger(3, 7));
}
`,
    },
    {
      type: 'fill', key: 'fragment',
      prompt: 'Complete the rule so it accepts any expression: `($x:{{blank}}) => { $x * 2 };`',
      answers: [['expr']],
      explanation: 'The `expr` fragment specifier matches any Rust expression, such as `5`, `a + b`, or `items.len()`.',
    },
    {
      type: 'text', key: 'repetition', markdown: md(
        '## Repetition',
        '',
        'To accept any number of arguments, wrap part of the pattern in `$( ... )` followed by a separator and `*` (zero or more) or `+` (one or more). Repeat the same group on the right to produce code once per argument:',
        '',
        '```rust',
        'macro_rules! shout_all {',
        '    ($($word:expr),*) => {',
        '        $( println!("{}!", $word); )*',
        '    };',
        '}',
        '',
        'shout_all!("hello", "macros"); // prints "hello!" then "macros!"',
        '```',
        '',
        'This is how `vec![1, 2, 3]` accepts any number of elements.',
      ),
    },
    {
      type: 'mcq', key: 'repetition-meaning',
      prompt: 'Which calls match the pattern `($($x:expr),*)`?',
      options: [
        { text: 'Zero or more expressions separated by commas, such as `m!()` and `m!(1, 2, 3)`', correct: true },
        { text: 'Exactly one expression', correct: false },
        { text: 'One or more expressions, but never an empty call', correct: false },
      ],
      explanation: '`*` allows zero or more repetitions, and the `,` between `)` and `*` is the separator. Using `+` instead of `*` would require at least one expression.',
    },
    {
      type: 'code', key: 'sum-macro',
      instructions: md(
        'Complete the `sum!` macro so it adds up all its arguments: `sum!(1, 2, 3)` is 6, and `sum!()` with no arguments is 0.',
        '',
        'Hint: start the expansion from `0` and repeat `+ $x` once for each argument.',
      ),
      starter: `macro_rules! sum {
    ($($x:expr),*) => {
        0
    };
}

fn main() {
    println!("{}", sum!(1, 2, 3));
}
`,
      tests: `#[test]
fn adds_every_argument() {
    assert_eq!(sum!(1, 2, 3), 6);
}

#[test]
fn a_single_argument_is_itself() {
    assert_eq!(sum!(10), 10);
}

#[test]
fn no_arguments_sum_to_zero() {
    assert_eq!(sum!(), 0);
}`,
      solution: `macro_rules! sum {
    ($($x:expr),*) => {
        0 $(+ $x)*
    };
}

fn main() {
    println!("{}", sum!(1, 2, 3));
}
`,
    },
  ],
} satisfies Lesson;

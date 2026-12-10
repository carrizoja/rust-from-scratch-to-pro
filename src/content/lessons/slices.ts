import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'slices',
  title: 'Slices',
  description: 'Borrow a contiguous portion of a collection.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'A **slice** is a reference to a contiguous run of elements inside a collection. Like any reference, it borrows the data and owns nothing.',
        '',
        'You create one with a **range** inside square brackets:',
        '',
        '```rust',
        'let s = String::from("hello world");',
        'let hello = &s[0..5];  // bytes 0, 1, 2, 3, 4',
        'let world = &s[6..11]; // bytes 6 to 10',
        'let all = &s[..];      // the whole string',
        '```',
        '',
        'The start index is included and the end index is excluded. You can omit either end: `&s[..5]` starts at 0 and `&s[6..]` runs to the end.',
      ),
    },
    {
      type: 'diagram', key: 'slice-diagram', diagramId: 'string-slice',
      caption: 'A string slice stores a pointer into the String\'s heap bytes plus a length; it shares the text instead of copying it.',
    },
    {
      type: 'text', key: 'str-type', markdown: md(
        '## String slices are &str',
        '',
        'A slice of a `String` has type `&str`. String literals such as `"hi"` are `&str` too: slices pointing into the compiled program.',
        '',
        'Prefer `&str` for parameters that only read text. A `&String` converts to `&str` automatically, so one function accepts both:',
        '',
        '```rust',
        'fn shout(text: &str) -> String {',
        '    text.to_uppercase()',
        '}',
        '',
        'let owned = String::from("hi");',
        'shout(&owned); // &String becomes &str',
        'shout("hey");  // a literal is already &str',
        '```',
        '',
        'String slice indices count **bytes**, not characters. Slicing in the middle of a multi-byte character such as `é` panics, so stick to boundaries you know, such as the positions of ASCII spaces.',
      ),
    },
    {
      type: 'mcq', key: 'slice-type',
      prompt: 'Given `let s = String::from("rustacean");`, what is the type of `&s[0..4]`?',
      options: [
        { text: '`&str`', correct: true },
        { text: '`String`', correct: false },
        { text: '`&String`', correct: false },
        { text: '`char`', correct: false },
      ],
      explanation: 'Slicing a `String` produces a borrowed `&str` that points into the same heap bytes. No new `String` is allocated.',
    },
    {
      type: 'text', key: 'array-slices', markdown: md(
        '## Slices of arrays',
        '',
        'Slices work for arrays too. A slice of `i32` values has type `&[i32]`, and it knows its own length:',
        '',
        '```rust',
        'let numbers = [10, 20, 30, 40];',
        'let middle: &[i32] = &numbers[1..3]; // [20, 30]',
        'println!("{}", middle.len());        // 2',
        'for n in middle {',
        '    println!("{n}");',
        '}',
        '```',
        '',
        'A function that takes `&[i32]` accepts a whole array (`&numbers`) or any part of it.',
      ),
    },
    {
      type: 'fill', key: 'world-range',
      prompt: 'For `let s = String::from("hello world");`, the slice `&s[6..{{blank}}]` is `"world"`.',
      answers: [['11']],
      explanation: '"world" starts at byte 6 and is 5 bytes long, and the end of a range is excluded, so the range is `6..11`. `&s[6..]` means the same thing.',
    },
    {
      type: 'code', key: 'first-word',
      instructions: md(
        'Make `first_word` return the text before the first space, or the whole input when there is no space.',
        '',
        'Return a slice of the input rather than a new String. Hint: `text.char_indices()` yields `(byte_index, char)` pairs you can loop over with `for (i, c) in ...`.',
      ),
      starter: `fn first_word(text: &str) -> &str {
    text
}

fn main() {
    println!("{}", first_word("hello world"));
}
`,
      tests: `#[test]
fn stops_at_first_space() {
    assert_eq!(first_word("hello world"), "hello");
}

#[test]
fn whole_text_without_spaces() {
    assert_eq!(first_word("ferris"), "ferris");
}

#[test]
fn works_on_a_string_slice() {
    let owned = String::from("borrow checker rules");
    assert_eq!(first_word(&owned), "borrow");
}`,
      solution: `fn first_word(text: &str) -> &str {
    for (i, c) in text.char_indices() {
        if c == ' ' {
            return &text[..i];
        }
    }
    text
}

fn main() {
    println!("{}", first_word("hello world"));
}
`,
    },
    {
      type: 'code', key: 'sum-slice',
      instructions: 'Complete `sum` so it adds up every number in the slice. An empty slice sums to 0.',
      starter: `fn sum(values: &[i32]) -> i32 {
    0
}

fn main() {
    let numbers = [1, 2, 3, 4];
    println!("{}", sum(&numbers[1..3]));
}
`,
      tests: `#[test]
fn sums_whole_array() {
    assert_eq!(sum(&[1, 2, 3]), 6);
}

#[test]
fn sums_part_of_array() {
    let numbers = [1, 2, 3, 4];
    assert_eq!(sum(&numbers[1..3]), 5);
}

#[test]
fn empty_slice_is_zero() {
    let empty: [i32; 0] = [];
    assert_eq!(sum(&empty), 0);
}`,
      solution: `fn sum(values: &[i32]) -> i32 {
    let mut total = 0;
    for value in values {
        total += value;
    }
    total
}

fn main() {
    let numbers = [1, 2, 3, 4];
    println!("{}", sum(&numbers[1..3]));
}
`,
    },
  ],
} satisfies Lesson;

import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'lifetimes',
  title: 'Lifetimes',
  description: 'Tell the compiler how long references stay valid.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Every reference points at a value that lives somewhere else. If that value is dropped while the reference is still in use, the reference would point at freed memory: a **dangling reference**. Rust refuses to compile that:',
        '',
        '```rust',
        'let r;',
        '{',
        '    let x = 5;',
        '    r = &x; // error: `x` does not live long enough',
        '}',
        'println!("{r}");',
        '```',
        '',
        'The stretch of code where a reference is valid is its **lifetime**. Most of the time the compiler works lifetimes out by itself. It needs your help when a function returns a reference and could have borrowed it from more than one input:',
        '',
        '```rust',
        "fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {",
        '    if x.len() >= y.len() { x } else { y }',
        '}',
        '```',
        '',
        "`'a` (read \"lifetime a\") is a **lifetime parameter**, declared in angle brackets like a generic type. The signature says: both inputs live at least as long as `'a`, and so does the result. Annotations do not change how long anything lives; they describe the relationship so the compiler can check every caller.",
      ),
    },
    {
      type: 'mcq', key: 'meaning',
      prompt: "With `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str`, how long may the caller use the returned reference?",
      options: [
        { text: 'As long as both `x` and `y` are still valid', correct: true },
        { text: 'As long as either `x` or `y` is still valid', correct: false },
        { text: 'For the rest of the program', correct: false },
      ],
      explanation: "The result may come from either input, so `'a` is the overlap of both lifetimes. Once the shorter-lived input is dropped, the result can no longer be used.",
    },
    {
      type: 'code', key: 'fix-missing-lifetime', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0106]: missing lifetime specifier**.',
        '',
        "The returned `&str` could borrow from `x` or from `y`, and the signature does not say which. Add a lifetime parameter `'a` to `longest`, and use it on both inputs and on the return type.",
      ),
      starter: `fn longest(x: &str, y: &str) -> &str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    println!("{}", longest("apple", "fig"));
}
`,
      tests: `#[test]
fn returns_the_longer_string() {
    assert_eq!(longest("apple", "fig"), "apple");
    assert_eq!(longest("fig", "banana"), "banana");
}

#[test]
fn returns_the_first_on_a_tie() {
    assert_eq!(longest("abc", "xyz"), "abc");
}`,
      solution: `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() >= y.len() { x } else { y }
}

fn main() {
    println!("{}", longest("apple", "fig"));
}
`,
    },
    {
      type: 'text', key: 'elision', markdown: md(
        '## When you can leave lifetimes out',
        '',
        'You already wrote functions such as `fn first_word(s: &str) -> &str` without any `\'a`. The compiler fills in lifetimes by itself in common cases, called **lifetime elision**:',
        '',
        '- If there is exactly one input reference, the output borrows from it.',
        '- In a method, if one input is `&self` or `&mut self`, the output borrows from `self`.',
        '',
        'When neither rule decides, as in `longest`, you write the annotation.',
        '',
        '## Structs that hold references',
        '',
        'A struct can store a reference too. It then needs a lifetime parameter, which says the struct cannot outlive the data it points at:',
        '',
        '```rust',
        "struct Excerpt<'a> {",
        "    part: &'a str,",
        '}',
        '',
        'let novel = String::from("Call me Ishmael. Some years ago...");',
        'let first = Excerpt { part: novel.split(\'.\').next().unwrap() };',
        '```',
      ),
    },
    {
      type: 'mcq', key: 'elided',
      prompt: 'Which of these signatures compiles without writing any lifetime?',
      options: [
        { text: '`fn trim_end(s: &str) -> &str`', correct: true },
        { text: '`fn pick(a: &str, b: &str) -> &str`', correct: false },
        { text: '`fn greeting() -> &str`', correct: false },
      ],
      explanation: 'With exactly one input reference, the output borrows from it. `pick` has two candidates, and `greeting` has no input to borrow from, so both need an explicit lifetime.',
    },
    {
      type: 'fill', key: 'struct-lifetime',
      prompt: 'Complete the struct so it can hold a borrowed string slice: `struct Highlight<{{blank}}> { text: &{{blank}} str }`',
      answers: [["'a"], ["'a"]],
      explanation: "Declare the lifetime parameter after the struct name, then use it on the reference: `struct Highlight<'a> { text: &'a str }`. Any name works, but `'a` is the usual choice.",
    },
    {
      type: 'code', key: 'longest-word',
      instructions: md(
        'Complete `longest_word` so it returns the longest word in `text`. Words are separated by whitespace; `split_whitespace()` gives them to you.',
        '',
        'On a tie, return the word that comes first. For text with no words, return `""`. The result borrows from `text`, which the lifetime `\'a` already expresses.',
      ),
      starter: `fn longest_word<'a>(text: &'a str) -> &'a str {
    ""
}

fn main() {
    println!("{}", longest_word("the quick brown fox"));
}
`,
      tests: `#[test]
fn finds_the_longest_word() {
    assert_eq!(longest_word("a borrow checker helps"), "checker");
}

#[test]
fn keeps_the_first_word_on_a_tie() {
    assert_eq!(longest_word("the quick brown fox"), "quick");
}

#[test]
fn returns_an_empty_slice_for_blank_text() {
    assert_eq!(longest_word("   "), "");
}`,
      solution: `fn longest_word<'a>(text: &'a str) -> &'a str {
    let mut best = "";
    for word in text.split_whitespace() {
        if word.len() > best.len() {
            best = word;
        }
    }
    best
}

fn main() {
    println!("{}", longest_word("the quick brown fox"));
}
`,
    },
  ],
} satisfies Lesson;

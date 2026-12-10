import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'strings-in-depth',
  title: 'Strings in depth',
  description: 'Build, slice, and iterate over UTF-8 text.',
  blocks: [
    {
      type: 'text', key: 'utf8', markdown: md(
        'A `String` is a vector of bytes that is guaranteed to hold valid **UTF-8** text. Plain English letters take one byte each, but many characters take more: `é` takes two, and most emoji take four.',
        '',
        '```rust',
        'let word = String::from("héllo");',
        'println!("{}", word.len());           // 6: len counts bytes',
        'println!("{}", word.chars().count()); // 5: chars() walks the characters',
        '```',
        '',
        'So "how long is this string?" has two answers in Rust, and `len` gives the byte count.',
      ),
    },
    {
      type: 'mcq', key: 'byte-length',
      prompt: 'What does `"día".len()` return?',
      options: [
        { text: '4, because `í` takes two bytes in UTF-8', correct: true },
        { text: '3, one for each character', correct: false },
        { text: '6, because every character in a `&str` takes two bytes', correct: false },
      ],
      explanation: '`len` counts bytes. `d` and `a` take one byte each and `í` takes two, so the total is 4. Use `.chars().count()` when you need the number of characters.',
    },
    {
      type: 'text', key: 'no-indexing', markdown: md(
        '## No indexing by position',
        '',
        'Because characters vary in size, `name[0]` does not compile: a byte position might land in the middle of a character, and finding the nth character means scanning from the start. Rust makes you say which one you mean:',
        '',
        '```rust',
        'let name = "Ölga";',
        'let first: Option<char> = name.chars().next(); // Some(\'Ö\')',
        'let nth: Option<char> = name.chars().nth(2);   // Some(\'g\')',
        '```',
        '',
        'Both return an `Option`, since the string might be too short. Range slices like `&name[0..2]` do compile, but they count bytes and panic if a range edge falls inside a character.',
      ),
    },
    {
      type: 'code', key: 'fix-string-index', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0277]: the type `str` cannot be indexed by `{integer}`**.',
        '',
        'Fix `initial` so it returns the first character of `name`, or `None` when `name` is empty.',
      ),
      starter: `fn initial(name: &str) -> Option<char> {
    Some(name[0])
}

fn main() {
    println!("{:?}", initial("Ferris"));
}
`,
      tests: `#[test]
fn returns_the_first_character() {
    assert_eq!(initial("Ferris"), Some('F'));
}

#[test]
fn handles_a_multibyte_first_character() {
    assert_eq!(initial("Ölga"), Some('Ö'));
}

#[test]
fn returns_none_for_an_empty_name() {
    assert_eq!(initial(""), None);
}`,
      solution: `fn initial(name: &str) -> Option<char> {
    name.chars().next()
}

fn main() {
    println!("{:?}", initial("Ferris"));
}
`,
    },
    {
      type: 'fill', key: 'count-chars',
      prompt: 'To count the characters, not the bytes, in `word`, write `word.chars().{{blank}}()`.',
      answers: [['count']],
      explanation: '`chars()` produces the characters one by one, and `count()` counts how many there were.',
    },
    {
      type: 'text', key: 'joining', markdown: md(
        '## Joining and splitting',
        '',
        'The `+` operator joins a `String` and a `&str`. It takes ownership of the left side and reuses its buffer, so the left `String` is moved:',
        '',
        '```rust',
        'let hello = String::from("hello, ");',
        'let name = String::from("world");',
        'let greeting = hello + &name; // hello is moved; name is only borrowed',
        '```',
        '',
        'To keep both, use `format!("{hello}{name}")`, which only borrows.',
        '',
        'Going the other way, `split_whitespace` gives each word of a text as a `&str`, skipping any run of spaces, tabs or newlines:',
        '',
        '```rust',
        'for word in "  learn   rust ".split_whitespace() {',
        '    println!("{word}"); // "learn", then "rust"',
        '}',
        '```',
      ),
    },
    {
      type: 'mcq', key: 'plus-moves',
      prompt: 'After `let c = a + &b;`, where `a` and `b` are both `String`s, which of them can you still use?',
      options: [
        { text: 'Only `b`: `+` takes ownership of `a`', correct: true },
        { text: 'Only `a`: `+` takes ownership of `b`', correct: false },
        { text: 'Both, because `+` copies the text', correct: false },
      ],
      explanation: 'The left side of `+` is taken by value and becomes the result, so `a` is moved into `c`. The right side is borrowed with `&b`, so `b` is still usable.',
    },
    {
      type: 'code', key: 'acronym',
      instructions: md(
        'Complete `acronym` so it returns the first letter of each word in `phrase`, in uppercase. For example, `"portable network graphics"` becomes `"PNG"`.',
        '',
        'Words are separated by any amount of whitespace. `c.to_ascii_uppercase()` returns the uppercase form of a `char` `c`.',
      ),
      starter: `fn acronym(phrase: &str) -> String {
    String::new()
}

fn main() {
    println!("{}", acronym("portable network graphics"));
}
`,
      tests: `#[test]
fn takes_the_first_letter_of_each_word() {
    assert_eq!(acronym("portable network graphics"), "PNG");
}

#[test]
fn ignores_extra_whitespace() {
    assert_eq!(acronym("  rust   from scratch "), "RFS");
}

#[test]
fn returns_empty_for_blank_input() {
    assert_eq!(acronym("   "), "");
}`,
      solution: `fn acronym(phrase: &str) -> String {
    let mut result = String::new();
    for word in phrase.split_whitespace() {
        if let Some(first) = word.chars().next() {
            result.push(first.to_ascii_uppercase());
        }
    }
    result
}

fn main() {
    println!("{}", acronym("portable network graphics"));
}
`,
    },
  ],
} satisfies Lesson;

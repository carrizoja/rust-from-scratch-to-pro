import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'ownership-moves',
  title: 'Ownership & moves',
  description: 'Track who owns a value after a move.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Rust frees memory without a garbage collector. It does this by tracking **ownership** at compile time, following three rules:',
        '',
        '- Each value has exactly one **owner**: the variable that holds it.',
        '- There can only be one owner at a time.',
        '- When the owner goes out of scope, the value is **dropped** and its memory is freed.',
        '',
        'The compiler checks these rules before your program runs, so they cost nothing at runtime.',
      ),
    },
    {
      type: 'text', key: 'stack-heap', markdown: md(
        '## Stack and heap',
        '',
        'Values with a fixed, known size, such as `i32`, `bool` or `char`, live directly on the **stack**.',
        '',
        'A `String` can grow, so its text lives on the **heap**. The `String` variable itself is a small stack value with three parts: a pointer to the heap bytes, a length and a capacity.',
        '',
        '```rust',
        'let s1 = String::from("hi");',
        'let s2 = s1; // move: s2 is now the owner',
        '```',
        '',
        'Step through the diagram to see what `let s2 = s1;` does.',
      ),
    },
    {
      type: 'diagram', key: 'move-diagram', diagramId: 'ownership-move',
      caption: 'Assigning a String to another variable copies only its stack part and moves ownership of the heap data; the old variable becomes unusable.',
    },
    {
      type: 'mcq', key: 'after-move',
      prompt: 'After `let s2 = s1;` where `s1` is a `String`, what happens if you call `println!("{s1}")`?',
      options: [
        { text: 'It fails to compile with "borrow of moved value: `s1`" (E0382).', correct: true },
        { text: 'It prints `hi`, because both variables share the text.', correct: false },
        { text: 'It compiles but crashes at runtime with a use-after-free.', correct: false },
        { text: 'It prints an empty string, because the text moved to `s2`.', correct: false },
      ],
      explanation: 'The move transferred ownership to `s2`, so the compiler forbids any later use of `s1`. This check happens at compile time, which is why a double free can never happen at runtime.',
    },
    {
      type: 'text', key: 'copy-clone-functions', markdown: md(
        '## Copy, clone and functions',
        '',
        'Simple fixed-size types such as integers, `f64`, `bool` and `char` implement **Copy**: assigning them copies the value, and the original stays usable.',
        '',
        'To duplicate heap data on purpose, call `.clone()`. It allocates a new copy, so both variables own their own text.',
        '',
        'Passing a value to a function moves it too, exactly like assignment. A function can hand ownership back by returning the value:',
        '',
        '```rust',
        'fn take(text: String) -> String {',
        '    text // ownership returns to the caller',
        '}',
        '',
        'let a = String::from("hi");',
        'let b = take(a);      // a moved into take, b receives it back',
        'let c = b.clone();    // deep copy: b and c are both valid',
        'let n = 5;',
        'let m = n;            // i32 is Copy: n is still valid',
        '```',
      ),
    },
    {
      type: 'fill', key: 'clone-call',
      prompt: 'To keep using a `String` called `a` after giving a copy to `b`, write `let b = a.{{blank}}();` instead of `let b = a;`.',
      answers: [['clone']],
      explanation: '`clone()` copies the heap data, so `a` and `b` each own a separate String and the move never happens.',
    },
    {
      type: 'mcq', key: 'copy-type',
      prompt: 'Which binding is still usable after `let y = x;`?',
      options: [
        { text: '`let x: i32 = 7;`', correct: true },
        { text: '`let x = String::from("7");`', correct: false },
        { text: '`let x = "7".to_string();`', correct: false },
      ],
      explanation: '`i32` implements Copy, so `let y = x;` copies the number. A `String` owns heap data, however it is created, so assignment moves it.',
    },
    {
      type: 'code', key: 'fix-use-after-move', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0382]: use of moved value: `name`**: the first call to `shout` takes ownership of `name`, so the second call cannot use it.',
        '',
        'Fix the error so that `greet_twice` returns the shouted name twice. Keep the signatures of `shout` and `greet_twice` unchanged.',
      ),
      starter: `fn shout(text: String) -> String {
    text.to_uppercase()
}

fn greet_twice(name: String) -> (String, String) {
    let first = shout(name);
    let second = shout(name);
    (first, second)
}

fn main() {
    let (a, b) = greet_twice(String::from("ferris"));
    println!("{a} {b}");
}
`,
      tests: `#[test]
fn shouts_twice() {
    assert_eq!(greet_twice(String::from("ferris")), (String::from("FERRIS"), String::from("FERRIS")));
}

#[test]
fn works_for_other_names() {
    assert_eq!(greet_twice(String::from("crab")), (String::from("CRAB"), String::from("CRAB")));
}`,
      solution: `fn shout(text: String) -> String {
    text.to_uppercase()
}

fn greet_twice(name: String) -> (String, String) {
    let first = shout(name.clone());
    let second = shout(name);
    (first, second)
}

fn main() {
    let (a, b) = greet_twice(String::from("ferris"));
    println!("{a} {b}");
}
`,
    },
    {
      type: 'code', key: 'give-back',
      instructions: md(
        '`add_exclamation` takes ownership of a String and gives it back. Make it append `!` before returning it.',
        '',
        'Hint: the function owns `text`, so it may change it, but the binding must be declared `mut` first. `String::push` adds one `char`.',
      ),
      starter: `fn add_exclamation(text: String) -> String {
    text
}

fn main() {
    let loud = add_exclamation(String::from("hello"));
    println!("{loud}");
}
`,
      tests: `#[test]
fn appends_exclamation() {
    assert_eq!(add_exclamation(String::from("hello")), "hello!");
}

#[test]
fn works_on_empty_text() {
    assert_eq!(add_exclamation(String::new()), "!");
}`,
      solution: `fn add_exclamation(mut text: String) -> String {
    text.push('!');
    text
}

fn main() {
    let loud = add_exclamation(String::from("hello"));
    println!("{loud}");
}
`,
    },
  ],
} satisfies Lesson;

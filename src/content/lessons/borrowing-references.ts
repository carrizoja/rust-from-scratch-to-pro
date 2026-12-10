import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'borrowing-references',
  title: 'Borrowing & references',
  description: 'Access values through shared and mutable references.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Moving a value into every function that reads it would be tiresome. Instead you can **borrow** it with a **reference**.',
        '',
        'A reference, written `&value`, points at a value without owning it. When the reference goes away, nothing is dropped.',
        '',
        '```rust',
        'fn length(text: &String) -> usize {',
        '    text.len()',
        '}',
        '',
        'let s = String::from("hi");',
        'let n = length(&s); // lend s to length',
        'println!("{s} has {n} bytes"); // s is still ours',
        '```',
      ),
    },
    {
      type: 'diagram', key: 'borrow-diagram', diagramId: 'borrow-reference',
      caption: 'A reference points at the owning variable on the stack; borrowing never transfers ownership of the heap data.',
    },
    {
      type: 'text', key: 'mutable', markdown: md(
        '## Mutable references',
        '',
        'A plain `&T` is a **shared** reference: it can only read. To change a borrowed value, the owner must be `mut` and you lend it with `&mut`:',
        '',
        '```rust',
        'fn exclaim(text: &mut String) {',
        '    text.push_str("!");',
        '}',
        '',
        'let mut s = String::from("hi");',
        'exclaim(&mut s);',
        '```',
      ),
    },
    {
      type: 'text', key: 'rules', markdown: md(
        '## The borrowing rules',
        '',
        'At any moment, a value may have **either**:',
        '',
        '- any number of shared references (`&T`), **or**',
        '- exactly one mutable reference (`&mut T`).',
        '',
        'References must also never outlive the value they point at, so Rust has no dangling pointers.',
        '',
        'A borrow lasts until the **last use** of the reference, not until the end of the block. Breaking these rules is a compile error, most often **E0502** (mutable borrow while a shared borrow is in use) or **E0499** (two mutable borrows at once).',
      ),
    },
    {
      type: 'mcq', key: 'two-mut',
      prompt: 'What does the compiler say about `let a = &mut s; let b = &mut s; a.push(\'!\');`?',
      options: [
        { text: 'Error E0499: cannot borrow `s` as mutable more than once at a time.', correct: true },
        { text: 'It compiles, because both references point to the same String.', correct: false },
        { text: 'Error E0382: use of moved value `s`.', correct: false },
        { text: 'It compiles, but `b` silently becomes a shared reference.', correct: false },
      ],
      explanation: 'A mutable reference is exclusive. `a` is still used after `b` is created, so two mutable borrows overlap, which is E0499. Nothing was moved, so it is not E0382.',
    },
    {
      type: 'fill', key: 'mut-param',
      prompt: 'A function that changes a `String` it borrows takes a parameter of type `{{blank}} String`, and the caller passes `{{blank}} s`.',
      answers: [['&mut'], ['&mut']],
      explanation: 'Both the parameter type and the call site use `&mut`: the type `&mut String` and the expression `&mut s`.',
    },
    {
      type: 'code', key: 'append-suffix',
      instructions: md(
        'Complete `append_suffix` so it adds `_rs` to the end of the borrowed String.',
        '',
        'The function receives a mutable reference, so it can change the caller\'s String without taking ownership. `push_str` appends a `&str`.',
      ),
      starter: `fn append_suffix(name: &mut String) {
}

fn main() {
    let mut name = String::from("ferris");
    append_suffix(&mut name);
    println!("{name}");
}
`,
      tests: `#[test]
fn appends_suffix() {
    let mut name = String::from("ferris");
    append_suffix(&mut name);
    assert_eq!(name, "ferris_rs");
}

#[test]
fn appends_each_time() {
    let mut name = String::from("a");
    append_suffix(&mut name);
    append_suffix(&mut name);
    assert_eq!(name, "a_rs_rs");
}`,
      solution: `fn append_suffix(name: &mut String) {
    name.push_str("_rs");
}

fn main() {
    let mut name = String::from("ferris");
    append_suffix(&mut name);
    println!("{name}");
}
`,
    },
    {
      type: 'code', key: 'fix-shared-then-mut', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0502]: cannot borrow `message` as mutable because it is also borrowed as immutable**: `greeting` borrows `message`, then `push_str` tries to change it while `greeting` is still used afterwards.',
        '',
        'Fix the error so the shared borrow ends before the mutation. `build_message` must still print the greeting and return `"hello, world"`.',
      ),
      starter: `fn build_message() -> String {
    let mut message = String::from("hello");
    let greeting = &message;
    message.push_str(", world");
    println!("{greeting}");
    message
}

fn main() {
    println!("{}", build_message());
}
`,
      tests: `#[test]
fn builds_full_message() {
    assert_eq!(build_message(), "hello, world");
}`,
      solution: `fn build_message() -> String {
    let mut message = String::from("hello");
    let greeting = &message;
    println!("{greeting}");
    message.push_str(", world");
    message
}

fn main() {
    println!("{}", build_message());
}
`,
    },
  ],
} satisfies Lesson;

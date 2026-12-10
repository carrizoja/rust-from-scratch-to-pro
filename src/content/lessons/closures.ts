import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'closures',
  title: 'Closures',
  description: 'Write small anonymous functions that capture their surroundings.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'A **closure** is a function without a name, written inline. Its parameters go between vertical bars, and its body follows:',
        '',
        '```rust',
        'let add = |a, b| a + b;',
        'let square = |x: i32| -> i32 { x * x };',
        'println!("{} {}", add(2, 3), square(4)); // 5 16',
        '```',
        '',
        'The compiler usually infers parameter and return types, so short closures stay short.',
        '',
        'Unlike a regular `fn`, a closure can use variables from the scope where it is written. This is called **capturing** them:',
        '',
        '```rust',
        'let limit = 10;',
        'let too_big = |n: i32| n > limit; // captures `limit`',
        'println!("{}", too_big(12)); // true',
        '```',
        '',
        'A closure captures as lightly as it can: by shared reference if it only reads, by mutable reference if it changes a value, and by value only when it must.',
      ),
    },
    {
      type: 'mcq', key: 'counter',
      prompt: 'After `let mut count = 0;` and `let mut increment = || count += 1;`, the program calls `increment()` twice. What does `println!("{count}")` print next?',
      options: [
        { text: '2', correct: true },
        { text: '0, because the closure changed a copy', correct: false },
        { text: 'Nothing: it does not compile', correct: false },
      ],
      explanation: 'The closure captures `count` by mutable reference, so each call changes the original variable. The closure binding itself must be `mut` because calling it changes its captured state.',
    },
    {
      type: 'text', key: 'passing', markdown: md(
        '## Passing closures to functions',
        '',
        'Every closure has its own unique type, so a function that accepts one uses a generic parameter bounded by a closure trait:',
        '',
        '```rust',
        'fn call_with_five<F: Fn(i32) -> i32>(f: F) -> i32 {',
        '    f(5)',
        '}',
        '',
        'println!("{}", call_with_five(|x| x * 2)); // 10',
        '```',
        '',
        'There are three closure traits:',
        '',
        '- `Fn`: only reads what it captured, so it can be called any number of times.',
        '- `FnMut`: may change what it captured.',
        '- `FnOnce`: may consume what it captured, so it can be called only once.',
        '',
        'The standard library uses closures everywhere, for example `words.sort_by_key(|w| w.len())` sorts by length.',
        '',
        '## move',
        '',
        'Writing `move` before the parameter list makes the closure take ownership of everything it captures. You need it when the closure outlives the variables it uses, for instance when a function returns a closure.',
      ),
    },
    {
      type: 'code', key: 'fix-move', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0373]: closure may outlive the current function, but it borrows `n`, which is owned by the current function**.',
        '',
        'The returned closure borrows `n`, but `n` is dropped when `make_adder` returns. Make the closure take ownership of `n` with the `move` keyword.',
      ),
      starter: `fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    |x| x + n
}

fn main() {
    let add_five = make_adder(5);
    println!("{}", add_five(3));
}
`,
      tests: `#[test]
fn adds_the_captured_number() {
    let add_five = make_adder(5);
    assert_eq!(add_five(3), 8);
    assert_eq!(add_five(-5), 0);
}

#[test]
fn each_adder_keeps_its_own_number() {
    let add_one = make_adder(1);
    let add_ten = make_adder(10);
    assert_eq!(add_one(1), 2);
    assert_eq!(add_ten(1), 11);
}`,
      solution: `fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n
}

fn main() {
    let add_five = make_adder(5);
    println!("{}", add_five(3));
}
`,
    },
    {
      type: 'fill', key: 'move-keyword',
      prompt: 'To make a closure take ownership of the variables it captures, write the `{{blank}}` keyword before its parameter list.',
      answers: [['move']],
      explanation: '`move |x| x + n` moves `n` into the closure, so the closure stays valid after the original scope ends.',
    },
    {
      type: 'code', key: 'apply-twice',
      instructions: md(
        'Complete `apply_twice` so it calls `f` on `x`, then calls `f` again on that result, and returns the final value.',
        '',
        'For example, `apply_twice(|n| n + 3, 1)` is `(1 + 3) + 3`, which is 7.',
      ),
      starter: `fn apply_twice<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 {
    x
}

fn main() {
    println!("{}", apply_twice(|n| n + 3, 1));
}
`,
      tests: `#[test]
fn adds_twice() {
    assert_eq!(apply_twice(|n| n + 3, 1), 7);
}

#[test]
fn squares_twice() {
    assert_eq!(apply_twice(|n| n * n, 3), 81);
}

#[test]
fn uses_a_captured_value() {
    let step = 10;
    assert_eq!(apply_twice(|n| n - step, 0), -20);
}`,
      solution: `fn apply_twice<F: Fn(i32) -> i32>(f: F, x: i32) -> i32 {
    f(f(x))
}

fn main() {
    println!("{}", apply_twice(|n| n + 3, 1));
}
`,
    },
    {
      type: 'code', key: 'sort-by-length',
      instructions: md(
        'Complete `sort_by_length` so it sorts `words` from shortest to longest.',
        '',
        'Call `sort_by_key` on the vector and pass it a closure that returns each word\'s length. Words of the same length keep their original order, because `sort_by_key` is stable.',
      ),
      starter: `fn sort_by_length(words: &mut Vec<String>) {
}

fn main() {
    let mut words = vec![String::from("banana"), String::from("fig"), String::from("apple")];
    sort_by_length(&mut words);
    println!("{:?}", words);
}
`,
      tests: `#[test]
fn sorts_from_shortest_to_longest() {
    let mut words = vec![String::from("banana"), String::from("fig"), String::from("kiwi")];
    sort_by_length(&mut words);
    assert_eq!(words, vec!["fig", "kiwi", "banana"]);
}

#[test]
fn keeps_the_order_of_equal_lengths() {
    let mut words = vec![String::from("pear"), String::from("ox"), String::from("plum")];
    sort_by_length(&mut words);
    assert_eq!(words, vec!["ox", "pear", "plum"]);
}`,
      solution: `fn sort_by_length(words: &mut Vec<String>) {
    words.sort_by_key(|w| w.len());
}

fn main() {
    let mut words = vec![String::from("banana"), String::from("fig"), String::from("apple")];
    sort_by_length(&mut words);
    println!("{:?}", words);
}
`,
    },
  ],
} satisfies Lesson;

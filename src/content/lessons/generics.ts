import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'generics',
  title: 'Generics',
  description: 'Write one function or type that works for many types.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'You have already used generic types: `Vec<i32>` and `Vec<String>` are the same `Vec` code holding different element types, and `Option<T>` works for any `T`. You can write your own generic code the same way.',
        '',
        'A **type parameter**, by convention a short name like `T`, goes in angle brackets after the function name, and then stands for a type in the signature:',
        '',
        '```rust',
        'fn first<T>(items: &[T]) -> Option<&T> {',
        '    if items.is_empty() { None } else { Some(&items[0]) }',
        '}',
        '',
        'first(&[3, 1, 2]);          // T is i32',
        'first(&["red", "green"]);   // T is &str',
        '```',
        '',
        'Without generics you would write `first_i32`, `first_str`, and so on, with identical bodies.',
      ),
    },
    {
      type: 'code', key: 'first-or',
      instructions: md(
        'Complete the generic function `first_or`. It returns the first element of `items`, or `default` when `items` is empty.',
        '',
        '`items.into_iter().next()` takes the first element out of the vector as an `Option<T>`.',
      ),
      starter: `fn first_or<T>(items: Vec<T>, default: T) -> T {
    default
}

fn main() {
    println!("{}", first_or(vec![7, 8, 9], 0));
}
`,
      tests: `#[test]
fn returns_the_first_number() {
    assert_eq!(first_or(vec![7, 8, 9], 0), 7);
}

#[test]
fn returns_the_first_string() {
    let words = vec![String::from("alpha"), String::from("beta")];
    assert_eq!(first_or(words, String::from("none")), "alpha");
}

#[test]
fn returns_the_default_for_an_empty_vector() {
    assert_eq!(first_or(Vec::new(), 'x'), 'x');
}`,
      solution: `fn first_or<T>(items: Vec<T>, default: T) -> T {
    match items.into_iter().next() {
        Some(item) => item,
        None => default,
    }
}

fn main() {
    println!("{}", first_or(vec![7, 8, 9], 0));
}
`,
    },
    {
      type: 'text', key: 'generic-structs', markdown: md(
        '## Generic structs and methods',
        '',
        'Structs and enums take type parameters too. For methods, write the parameter after `impl` as well, so `T` is declared before `Point<T>` uses it:',
        '',
        '```rust',
        'struct Point<T> {',
        '    x: T,',
        '    y: T,',
        '}',
        '',
        'impl<T> Point<T> {',
        '    fn x(&self) -> &T {',
        '        &self.x',
        '    }',
        '}',
        '',
        'let whole = Point { x: 5, y: 10 };     // Point<i32>',
        'let precise = Point { x: 1.5, y: 4.0 }; // Point<f64>',
        '```',
        '',
        'Both fields share `T`, so `Point { x: 5, y: 4.0 }` does not compile. If the fields may differ, use two parameters: `struct Point<T, U> { x: T, y: U }`.',
      ),
    },
    {
      type: 'fill', key: 'declare-parameter',
      prompt: 'Complete the definition of a pair whose two fields share one type: `struct Pair<{{blank}}> { first: T, second: T }`.',
      answers: [['T']],
      explanation: 'The type parameter must be declared in the angle brackets before the fields can use it.',
    },
    {
      type: 'code', key: 'generic-stack',
      instructions: md(
        'Complete the methods of the generic `Stack<T>`, a last-in, first-out list built on a `Vec<T>`:',
        '',
        '- `push` adds an item on top.',
        '- `pop` removes and returns the top item, or `None` when the stack is empty.',
        '- `peek` returns a reference to the top item without removing it.',
        '- `len` returns how many items the stack holds.',
        '',
        '`Vec` has `push`, `pop`, `last` and `len` methods that do most of the work.',
      ),
      starter: `struct Stack<T> {
    items: Vec<T>,
}

impl<T> Stack<T> {
    fn new() -> Self {
        Stack { items: Vec::new() }
    }

    fn push(&mut self, item: T) {
    }

    fn pop(&mut self) -> Option<T> {
        None
    }

    fn peek(&self) -> Option<&T> {
        None
    }

    fn len(&self) -> usize {
        0
    }
}

fn main() {
    let mut stack = Stack::new();
    stack.push(1);
    stack.push(2);
    println!("{:?}", stack.pop());
}
`,
      tests: `#[test]
fn pops_in_reverse_order() {
    let mut stack = Stack::new();
    stack.push(1);
    stack.push(2);
    assert_eq!(stack.pop(), Some(2));
    assert_eq!(stack.pop(), Some(1));
    assert_eq!(stack.pop(), None);
}

#[test]
fn peeks_without_removing() {
    let mut stack = Stack::new();
    stack.push("bottom");
    stack.push("top");
    assert_eq!(stack.peek(), Some(&"top"));
    assert_eq!(stack.len(), 2);
}

#[test]
fn a_new_stack_is_empty() {
    let stack: Stack<String> = Stack::new();
    assert_eq!(stack.len(), 0);
    assert_eq!(stack.peek(), None);
}`,
      solution: `struct Stack<T> {
    items: Vec<T>,
}

impl<T> Stack<T> {
    fn new() -> Self {
        Stack { items: Vec::new() }
    }

    fn push(&mut self, item: T) {
        self.items.push(item);
    }

    fn pop(&mut self) -> Option<T> {
        self.items.pop()
    }

    fn peek(&self) -> Option<&T> {
        self.items.last()
    }

    fn len(&self) -> usize {
        self.items.len()
    }
}

fn main() {
    let mut stack = Stack::new();
    stack.push(1);
    stack.push(2);
    println!("{:?}", stack.pop());
}
`,
    },
    {
      type: 'text', key: 'bounds-preview', markdown: md(
        '## When T must be able to do something',
        '',
        'Inside a generic function, Rust only lets you do what works for **every** possible `T`. Moving and borrowing a `T` is fine. Comparing two `T`s with `>` is not, because some types cannot be compared.',
        '',
        'You state the requirement with a **trait bound**. `T: PartialOrd` means "any `T` that can be compared with `<` and `>`":',
        '',
        '```rust',
        'fn max_of<T: PartialOrd>(a: T, b: T) -> T {',
        '    if a > b { a } else { b }',
        '}',
        '```',
        '',
        'The next lesson, Traits, explains what traits are and how to define your own.',
      ),
    },
    {
      type: 'code', key: 'fix-missing-bound', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0369]: binary operation `>` cannot be applied to type `&T`**.',
        '',
        'Add a trait bound so `largest` accepts only types that can be compared, then it returns the largest element of a non-empty slice.',
      ),
      starter: `fn largest<T>(list: &[T]) -> &T {
    let mut largest = &list[0];
    for item in list {
        if item > largest {
            largest = item;
        }
    }
    largest
}

fn main() {
    println!("{}", largest(&[34, 50, 25, 100, 65]));
}
`,
      tests: `#[test]
fn finds_the_largest_number() {
    assert_eq!(*largest(&[34, 50, 25, 100, 65]), 100);
}

#[test]
fn finds_the_largest_char() {
    assert_eq!(*largest(&['y', 'm', 'a', 'q']), 'y');
}`,
      solution: `fn largest<T: PartialOrd>(list: &[T]) -> &T {
    let mut largest = &list[0];
    for item in list {
        if item > largest {
            largest = item;
        }
    }
    largest
}

fn main() {
    println!("{}", largest(&[34, 50, 25, 100, 65]));
}
`,
    },
    {
      type: 'mcq', key: 'runtime-cost',
      prompt: 'Your program calls a generic function with an `i32` in one place and an `f64` in another. What does it cost at run time compared with two hand-written versions?',
      options: [
        { text: 'Nothing: the compiler generates a separate copy of the function for each concrete type', correct: true },
        { text: 'A small check on every call to find out which type `T` is', correct: false },
        { text: 'An extra heap allocation for each generic argument', correct: false },
      ],
      explanation: 'Rust compiles generic code by **monomorphization**: it fills in each concrete type it sees and compiles each copy separately, so generic code runs as fast as code written for one type.',
    },
  ],
} satisfies Lesson;

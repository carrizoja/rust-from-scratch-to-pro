import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'box',
  title: 'Box and the heap',
  description: 'Put a value on the heap and own it through a pointer.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'A **smart pointer** is a value that points at data somewhere else and also manages it. You have used two already: `String` and `Vec` own heap memory and free it when they are dropped.',
        '',
        'The simplest smart pointer is **`Box<T>`**. `Box::new(value)` moves the value to the heap and gives you a box that owns it. The box itself is just a pointer, so it has the same small size whatever it holds:',
        '',
        '```rust',
        'let b = Box::new(5);',
        'println!("{}", *b + 1); // 6: `*` reaches the value inside',
        '```',
        '',
        'When the box goes out of scope, the value on the heap is dropped with it. Methods work through the box directly, so `b.to_string()` calls the method on the number inside.',
        '',
        '## Recursive types',
        '',
        'The compiler must know the size of every type. A type that contains itself directly would be infinitely large:',
        '',
        '```rust',
        'enum List {',
        '    Cons(i32, List), // a List inside a List inside a List...',
        '    Nil,',
        '}',
        '```',
        '',
        'Putting the inner list in a box breaks the cycle: `Cons(i32, Box<List>)` holds a number and a pointer, which both have a known size.',
      ),
    },
    {
      type: 'mcq', key: 'why-box',
      prompt: 'Why does `enum List { Cons(i32, List), Nil }` fail to compile?',
      options: [
        { text: 'Its size cannot be computed, because a `List` would contain a whole `List`', correct: true },
        { text: 'Enums cannot hold numbers and other enums together', correct: false },
        { text: '`Nil` needs a value', correct: false },
      ],
      explanation: 'To lay out a `Cons`, the compiler needs the size of the inner `List`, which needs the size of its inner `List`, and so on forever. A `Box<List>` is a pointer with a fixed size, so the recursion stops.',
    },
    {
      type: 'code', key: 'fix-recursive-type', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0072]: recursive type `List` has infinite size**.',
        '',
        'Change the `Cons` variant to hold a `Box<List>`, and wrap the inner lists in `main` with `Box::new(...)`. `sum` can stay as it is: a `&Box<List>` is accepted where a `&List` is expected.',
      ),
      starter: `enum List {
    Cons(i32, List),
    Nil,
}

use List::{Cons, Nil};

fn sum(list: &List) -> i32 {
    match list {
        Cons(value, rest) => value + sum(rest),
        Nil => 0,
    }
}

fn main() {
    let list = Cons(1, Cons(2, Cons(3, Nil)));
    println!("{}", sum(&list));
}
`,
      tests: `#[test]
fn sums_every_element() {
    let list = List::Cons(1, Box::new(List::Cons(2, Box::new(List::Cons(3, Box::new(List::Nil))))));
    assert_eq!(sum(&list), 6);
}

#[test]
fn an_empty_list_sums_to_zero() {
    assert_eq!(sum(&List::Nil), 0);
}`,
      solution: `enum List {
    Cons(i32, Box<List>),
    Nil,
}

use List::{Cons, Nil};

fn sum(list: &List) -> i32 {
    match list {
        Cons(value, rest) => value + sum(rest),
        Nil => 0,
    }
}

fn main() {
    let list = Cons(1, Box::new(Cons(2, Box::new(Cons(3, Box::new(Nil))))));
    println!("{}", sum(&list));
}
`,
    },
    {
      type: 'fill', key: 'box-new',
      prompt: 'Store the number on the heap: `let on_heap = {{blank}}::new(42);`',
      answers: [['Box']],
      explanation: '`Box::new(42)` moves 42 to the heap and returns a `Box<i32>` that owns it.',
    },
    {
      type: 'text', key: 'trait-objects', markdown: md(
        '## Boxes of different types',
        '',
        'A `Vec` holds values of one type. To keep different types that share a trait in one list, box them as **trait objects**, written `Box<dyn Trait>`:',
        '',
        '```rust',
        'trait Shape {',
        '    fn area(&self) -> f64;',
        '}',
        '',
        'let shapes: Vec<Box<dyn Shape>> = vec![',
        '    Box::new(Square { side: 2.0 }),',
        '    Box::new(Rect { width: 1.0, height: 3.0 }),',
        '];',
        '```',
        '',
        'Each element is a box pointing at some type that implements `Shape`. Calling `shape.area()` runs the right method for whichever type is inside.',
      ),
    },
    {
      type: 'mcq', key: 'deref',
      prompt: 'After `let b = Box::new(10);`, which expression gives the `i32` value 11?',
      options: [
        { text: '`*b + 1`', correct: true },
        { text: '`b + 1`', correct: false },
        { text: '`&b + 1`', correct: false },
      ],
      explanation: '`*b` dereferences the box and reaches the `i32` inside. `Box<i32>` itself does not implement `+`.',
    },
    {
      type: 'code', key: 'total-area',
      instructions: md(
        '`Square` and `Rect` both implement `Shape`. Complete `total_area` so it returns the sum of the areas of all the boxed shapes.',
        '',
        'Loop over `shapes` (or use `iter().map(...).sum()`) and call `area()` on each one.',
      ),
      starter: `trait Shape {
    fn area(&self) -> f64;
}

struct Square {
    side: f64,
}

struct Rect {
    width: f64,
    height: f64,
}

impl Shape for Square {
    fn area(&self) -> f64 {
        self.side * self.side
    }
}

impl Shape for Rect {
    fn area(&self) -> f64 {
        self.width * self.height
    }
}

fn total_area(shapes: &[Box<dyn Shape>]) -> f64 {
    0.0
}

fn main() {
    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Square { side: 2.0 }), Box::new(Rect { width: 1.0, height: 3.0 })];
    println!("{}", total_area(&shapes));
}
`,
      tests: `#[test]
fn adds_the_areas_of_mixed_shapes() {
    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Square { side: 2.0 }), Box::new(Rect { width: 1.0, height: 3.0 })];
    assert_eq!(total_area(&shapes), 7.0);
}

#[test]
fn no_shapes_have_no_area() {
    assert_eq!(total_area(&[]), 0.0);
}`,
      solution: `trait Shape {
    fn area(&self) -> f64;
}

struct Square {
    side: f64,
}

struct Rect {
    width: f64,
    height: f64,
}

impl Shape for Square {
    fn area(&self) -> f64 {
        self.side * self.side
    }
}

impl Shape for Rect {
    fn area(&self) -> f64 {
        self.width * self.height
    }
}

fn total_area(shapes: &[Box<dyn Shape>]) -> f64 {
    shapes.iter().map(|shape| shape.area()).sum()
}

fn main() {
    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Square { side: 2.0 }), Box::new(Rect { width: 1.0, height: 3.0 })];
    println!("{}", total_area(&shapes));
}
`,
    },
  ],
} satisfies Lesson;

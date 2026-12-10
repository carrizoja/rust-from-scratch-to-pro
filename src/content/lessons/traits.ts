import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'traits',
  title: 'Traits',
  description: 'Describe shared behavior and require it with trait bounds.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'A **trait** names a set of methods that different types can share. It lists their signatures; each type then supplies its own bodies with `impl Trait for Type`:',
        '',
        '```rust',
        'trait Summary {',
        '    fn summarize(&self) -> String;',
        '}',
        '',
        'struct Article { title: String, author: String }',
        '',
        'impl Summary for Article {',
        '    fn summarize(&self) -> String {',
        '        format!("{}, by {}", self.title, self.author)',
        '    }',
        '}',
        '```',
        '',
        'Any other type, such as a `Tweet`, can implement `Summary` too, with its own idea of a summary. Code that only needs "something that can be summarized" works with all of them.',
      ),
    },
    {
      type: 'fill', key: 'impl-for',
      prompt: 'To implement the `Summary` trait for the `Tweet` type, start the block with `impl Summary {{blank}} Tweet {`.',
      answers: [['for']],
      explanation: '`impl Trait for Type` says which trait you are implementing and for which type. Methods of the type itself use plain `impl Type`.',
    },
    {
      type: 'code', key: 'implement-shape',
      instructions: md(
        'Implement the `Shape` trait for both `Rectangle` and `Circle`:',
        '',
        '- A rectangle\'s area is `width * height`.',
        '- A circle\'s area is π × radius². Use `std::f64::consts::PI`.',
      ),
      starter: `use std::f64::consts::PI;

trait Shape {
    fn area(&self) -> f64;
}

struct Rectangle {
    width: f64,
    height: f64,
}

struct Circle {
    radius: f64,
}

impl Shape for Rectangle {
    fn area(&self) -> f64 {
        0.0
    }
}

impl Shape for Circle {
    fn area(&self) -> f64 {
        0.0
    }
}

fn main() {
    let room = Rectangle { width: 3.0, height: 4.0 };
    println!("{}", room.area());
}
`,
      tests: `#[test]
fn computes_a_rectangle_area() {
    assert_eq!(Rectangle { width: 3.0, height: 4.0 }.area(), 12.0);
}

#[test]
fn computes_a_circle_area() {
    let area = Circle { radius: 2.0 }.area();
    assert!((area - 4.0 * PI).abs() < 1e-9, "got {area}");
}`,
      solution: `use std::f64::consts::PI;

trait Shape {
    fn area(&self) -> f64;
}

struct Rectangle {
    width: f64,
    height: f64,
}

struct Circle {
    radius: f64,
}

impl Shape for Rectangle {
    fn area(&self) -> f64 {
        self.width * self.height
    }
}

impl Shape for Circle {
    fn area(&self) -> f64 {
        PI * self.radius * self.radius
    }
}

fn main() {
    let room = Rectangle { width: 3.0, height: 4.0 };
    println!("{}", room.area());
}
`,
    },
    {
      type: 'text', key: 'default-methods', markdown: md(
        '## Default methods',
        '',
        'A trait can give a method a default body. Implementing types get it for free and may replace it. A type must still supply every method that has no default:',
        '',
        '```rust',
        'trait Greet {',
        '    fn name(&self) -> String;          // required',
        '    fn greeting(&self) -> String {     // default, built on name()',
        '        format!("Hello, {}!", self.name())',
        '    }',
        '}',
        '```',
        '',
        'Many standard traits work like this. You also often get a trait without writing any code: `#[derive(Debug, Clone, PartialEq)]` above a struct asks the compiler to implement those traits for it, which is what lets you print it with `{:?}` and compare it with `==`.',
      ),
    },
    {
      type: 'code', key: 'fix-missing-method', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0046]: not all trait items implemented, missing: `name`**.',
        '',
        'Complete the `impl Greet for Robot` block so a robot\'s name is `"Robot "` followed by its id, such as `"Robot 7"`. Keep the default `greeting`.',
      ),
      starter: `trait Greet {
    fn name(&self) -> String;

    fn greeting(&self) -> String {
        format!("Hello, {}!", self.name())
    }
}

struct Robot {
    id: u32,
}

impl Greet for Robot {
}

fn main() {
    println!("{}", Robot { id: 7 }.greeting());
}
`,
      tests: `#[test]
fn names_the_robot_by_id() {
    assert_eq!(Robot { id: 7 }.name(), "Robot 7");
}

#[test]
fn uses_the_default_greeting() {
    assert_eq!(Robot { id: 42 }.greeting(), "Hello, Robot 42!");
}`,
      solution: `trait Greet {
    fn name(&self) -> String;

    fn greeting(&self) -> String {
        format!("Hello, {}!", self.name())
    }
}

struct Robot {
    id: u32,
}

impl Greet for Robot {
    fn name(&self) -> String {
        format!("Robot {}", self.id)
    }
}

fn main() {
    println!("{}", Robot { id: 7 }.greeting());
}
`,
    },
    {
      type: 'text', key: 'bounds', markdown: md(
        '## Traits as requirements',
        '',
        'The Generics lesson used `T: PartialOrd` to require comparison. Your own traits work the same way. These two functions accept any type that implements `Summary`:',
        '',
        '```rust',
        'fn notify<T: Summary>(item: &T) {',
        '    println!("Breaking news! {}", item.summarize());',
        '}',
        '',
        'fn notify_short(item: &impl Summary) { // the same idea, written more briefly',
        '    println!("Breaking news! {}", item.summarize());',
        '}',
        '```',
        '',
        'Inside the function, you may call only the methods the bound promises. Passing a type that does not implement `Summary` is a compile error, not a crash at run time.',
      ),
    },
    {
      type: 'mcq', key: 'bound-meaning',
      prompt: 'Which values can you pass to `fn print_all(item: &impl Summary)`?',
      options: [
        { text: 'A reference to a value of any type that implements `Summary`', correct: true },
        { text: 'Only values of a type named `Summary`', correct: false },
        { text: 'Any reference at all; the check happens when the program runs', correct: false },
      ],
      explanation: '`impl Summary` in a parameter is a trait bound: the compiler accepts any type that implements the trait and rejects the rest before the program runs.',
    },
    {
      type: 'code', key: 'largest-area',
      instructions: md(
        'Complete the generic function `largest_area`. It accepts a slice of any type that implements `Shape`, and returns the largest area among them, or `0.0` for an empty slice.',
        '',
        'The bound `T: Shape` is what lets you call `.area()` on each item.',
      ),
      starter: `trait Shape {
    fn area(&self) -> f64;
}

struct Square {
    side: f64,
}

impl Shape for Square {
    fn area(&self) -> f64 {
        self.side * self.side
    }
}

fn largest_area<T: Shape>(shapes: &[T]) -> f64 {
    0.0
}

fn main() {
    let squares = [Square { side: 2.0 }, Square { side: 5.0 }, Square { side: 3.0 }];
    println!("{}", largest_area(&squares));
}
`,
      tests: `#[test]
fn finds_the_largest_square() {
    let squares = [Square { side: 2.0 }, Square { side: 5.0 }, Square { side: 3.0 }];
    assert_eq!(largest_area(&squares), 25.0);
}

#[test]
fn works_for_any_shape_type() {
    struct Strip { length: f64 }
    impl Shape for Strip {
        fn area(&self) -> f64 { self.length }
    }
    assert_eq!(largest_area(&[Strip { length: 1.5 }, Strip { length: 0.5 }]), 1.5);
}

#[test]
fn an_empty_slice_has_zero_area() {
    let none: [Square; 0] = [];
    assert_eq!(largest_area(&none), 0.0);
}`,
      solution: `trait Shape {
    fn area(&self) -> f64;
}

struct Square {
    side: f64,
}

impl Shape for Square {
    fn area(&self) -> f64 {
        self.side * self.side
    }
}

fn largest_area<T: Shape>(shapes: &[T]) -> f64 {
    let mut largest = 0.0;
    for shape in shapes {
        let area = shape.area();
        if area > largest {
            largest = area;
        }
    }
    largest
}

fn main() {
    let squares = [Square { side: 2.0 }, Square { side: 5.0 }, Square { side: 3.0 }];
    println!("{}", largest_area(&squares));
}
`,
    },
  ],
} satisfies Lesson;

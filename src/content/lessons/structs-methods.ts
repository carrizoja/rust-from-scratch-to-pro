import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'structs-methods',
  title: 'Structs & methods',
  description: 'Group related data and put behavior beside it.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'A **struct** gives a name to a group of related values, called **fields**:',
        '',
        '```rust',
        'struct User {',
        '    name: String,',
        '    active: bool,',
        '    logins: u32,',
        '}',
        '',
        'let mut user = User {',
        '    name: String::from("ferris"),',
        '    active: true,',
        '    logins: 1,',
        '};',
        'user.logins += 1; // the whole instance must be mut',
        'println!("{} logged in {} times", user.name, user.logins);',
        '```',
        '',
        'Read and write fields with dot syntax. Mutability belongs to the binding, so you cannot mark just one field as `mut`.',
      ),
    },
    {
      type: 'text', key: 'shorthand', markdown: md(
        '## Handy syntax',
        '',
        '- **Field init shorthand**: when a variable has the same name as a field, write `User { name, active: true, logins: 0 }`.',
        '- **Tuple structs** have unnamed fields: `struct Point(i32, i32);` and you read them as `p.0` and `p.1`.',
        '- `#[derive(Debug)]` above a struct lets you print it with `println!("{:?}", value)`.',
      ),
    },
    {
      type: 'text', key: 'methods', markdown: md(
        '## Methods',
        '',
        'Put behavior next to the data in an `impl` block. A **method** takes `self` as its first parameter, in one of three forms:',
        '',
        '- `&self` borrows the instance to read it.',
        '- `&mut self` borrows it mutably to change it.',
        '- `self` takes ownership, consuming the instance.',
        '',
        'Functions in `impl` without `self` are **associated functions**, often used as constructors and called with `::`.',
        '',
        '```rust',
        'struct Rectangle { width: u32, height: u32 }',
        '',
        'impl Rectangle {',
        '    fn square(size: u32) -> Self {',
        '        Self { width: size, height: size }',
        '    }',
        '',
        '    fn perimeter(&self) -> u32 {',
        '        2 * (self.width + self.height)',
        '    }',
        '}',
        '',
        'let sq = Rectangle::square(3);',
        'println!("{}", sq.perimeter()); // 12',
        '```',
        '',
        '`Self` is an alias for the type the `impl` block is for.',
      ),
    },
    {
      type: 'mcq', key: 'receiver',
      prompt: 'A method `grow` adds 1 to `self.width`. Which first parameter should it take?',
      options: [
        { text: '`&mut self`', correct: true },
        { text: '`&self`', correct: false },
        { text: '`self`', correct: false },
        { text: 'No `self` parameter; it is an associated function.', correct: false },
      ],
      explanation: 'Changing a field through a borrow needs a mutable borrow, `&mut self`. `&self` is read-only, and `self` would consume the rectangle, which is more than `grow` needs.',
    },
    {
      type: 'fill', key: 'call-associated',
      prompt: 'Call the associated function `square` on the `Rectangle` type with `Rectangle{{blank}}square(3)`.',
      answers: [['::']],
      explanation: 'Associated functions belong to the type, not to an instance, so they are called with `::`. Methods use a dot: `sq.perimeter()`.',
    },
    {
      type: 'code', key: 'rectangle',
      instructions: md(
        'Implement two methods on `Rectangle`:',
        '',
        '- `area` returns `width * height`.',
        '- `can_hold` returns `true` when `other` fits strictly inside `self`: both its width and its height are smaller.',
      ),
      starter: `struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn area(&self) -> u32 {
        0
    }

    fn can_hold(&self, other: &Rectangle) -> bool {
        false
    }
}

fn main() {
    let big = Rectangle { width: 30, height: 50 };
    let small = Rectangle { width: 10, height: 40 };
    println!("{} {}", big.area(), big.can_hold(&small));
}
`,
      tests: `#[test]
fn computes_area() {
    assert_eq!(Rectangle { width: 30, height: 50 }.area(), 1500);
}

#[test]
fn holds_a_smaller_rectangle() {
    let big = Rectangle { width: 30, height: 50 };
    let small = Rectangle { width: 10, height: 40 };
    assert!(big.can_hold(&small));
}

#[test]
fn does_not_hold_a_wider_rectangle() {
    let big = Rectangle { width: 30, height: 50 };
    let wide = Rectangle { width: 60, height: 45 };
    assert!(!big.can_hold(&wide));
}

#[test]
fn does_not_hold_an_equal_rectangle() {
    let a = Rectangle { width: 30, height: 50 };
    let b = Rectangle { width: 30, height: 50 };
    assert!(!a.can_hold(&b));
}`,
      solution: `struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn area(&self) -> u32 {
        self.width * self.height
    }

    fn can_hold(&self, other: &Rectangle) -> bool {
        other.width < self.width && other.height < self.height
    }
}

fn main() {
    let big = Rectangle { width: 30, height: 50 };
    let small = Rectangle { width: 10, height: 40 };
    println!("{} {}", big.area(), big.can_hold(&small));
}
`,
    },
    {
      type: 'code', key: 'fix-counter-receiver', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0594]: cannot assign to `self.count`, which is behind a `&` reference**: `increment` only borrows the counter for reading.',
        '',
        'Fix the method so it can change the counter. After two calls to `increment`, `value` must return 2.',
      ),
      starter: `struct Counter {
    count: u32,
}

impl Counter {
    fn new() -> Self {
        Self { count: 0 }
    }

    fn increment(&self) {
        self.count += 1;
    }

    fn value(&self) -> u32 {
        self.count
    }
}

fn main() {
    let mut counter = Counter::new();
    counter.increment();
    println!("{}", counter.value());
}
`,
      tests: `#[test]
fn starts_at_zero() {
    assert_eq!(Counter::new().value(), 0);
}

#[test]
fn counts_increments() {
    let mut counter = Counter::new();
    counter.increment();
    counter.increment();
    assert_eq!(counter.value(), 2);
}`,
      solution: `struct Counter {
    count: u32,
}

impl Counter {
    fn new() -> Self {
        Self { count: 0 }
    }

    fn increment(&mut self) {
        self.count += 1;
    }

    fn value(&self) -> u32 {
        self.count
    }
}

fn main() {
    let mut counter = Counter::new();
    counter.increment();
    println!("{}", counter.value());
}
`,
    },
  ],
} satisfies Lesson;

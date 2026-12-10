import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'operator-overloading',
  title: 'Operator overloading',
  description: 'Make +, -, * and friends work on your own types.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'In Rust, operators are trait methods. Writing `a + b` is shorthand for `Add::add(a, b)`, where `Add` comes from `std::ops`. Any type that implements `Add` can be used with `+`:',
        '',
        '```rust',
        'use std::ops::Add;',
        '',
        '#[derive(Debug, Clone, Copy, PartialEq)]',
        'struct Point { x: i32, y: i32 }',
        '',
        'impl Add for Point {',
        '    type Output = Point;',
        '',
        '    fn add(self, other: Point) -> Point {',
        '        Point { x: self.x + other.x, y: self.y + other.y }',
        '    }',
        '}',
        '',
        'let p = Point { x: 1, y: 2 } + Point { x: 3, y: 4 }; // Point { x: 4, y: 6 }',
        '```',
        '',
        '`type Output` is an associated type, like `Item` in the previous lesson. It names the type the operator produces, which does not have to be the same as the inputs.',
        '',
        'Notice that `add` takes `self` by value. Deriving `Copy` keeps small values like `Point` usable after you add them.',
      ),
    },
    {
      type: 'mcq', key: 'output-meaning',
      prompt: 'In `impl Add for Point`, what does `type Output = Point;` decide?',
      options: [
        { text: 'The type of the result of `a + b`', correct: true },
        { text: 'The type of the value on the right of the `+`', correct: false },
        { text: 'Which type `println!` uses to display a `Point`', correct: false },
      ],
      explanation: '`Output` is the result type of the operation. The right-hand side is a different, generic parameter of `Add`, which defaults to `Self`, so `impl Add for Point` means "a `Point` plus a `Point`".',
    },
    {
      type: 'code', key: 'fix-missing-add', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0369]: cannot add `Money` to `Money`**.',
        '',
        'Implement `std::ops::Add` for `Money` so that adding two amounts adds their cents.',
      ),
      starter: `#[derive(Debug, Clone, Copy, PartialEq)]
struct Money {
    cents: u64,
}

fn total(a: Money, b: Money) -> Money {
    a + b
}

fn main() {
    let sum = total(Money { cents: 250 }, Money { cents: 199 });
    println!("{sum:?}");
}
`,
      tests: `#[test]
fn adds_the_cents() {
    assert_eq!(total(Money { cents: 250 }, Money { cents: 199 }), Money { cents: 449 });
}

#[test]
fn plus_works_directly() {
    assert_eq!(Money { cents: 1 } + Money { cents: 2 }, Money { cents: 3 });
}`,
      solution: `use std::ops::Add;

#[derive(Debug, Clone, Copy, PartialEq)]
struct Money {
    cents: u64,
}

impl Add for Money {
    type Output = Money;

    fn add(self, other: Money) -> Money {
        Money { cents: self.cents + other.cents }
    }
}

fn total(a: Money, b: Money) -> Money {
    a + b
}

fn main() {
    let sum = total(Money { cents: 250 }, Money { cents: 199 });
    println!("{sum:?}");
}
`,
    },
    {
      type: 'fill', key: 'mul-trait',
      prompt: 'To make the `*` operator work on your type, implement the std::ops:: {{blank}} trait.',
      answers: [['Mul']],
      explanation: 'Each operator has its own trait: `Add` for `+`, `Sub` for `-`, `Mul` for `*`, `Div` for `/`, and `Neg` for unary `-`.',
    },
    {
      type: 'text', key: 'more-operators', markdown: md(
        '## Other right-hand sides, unary operators, and `+=`',
        '',
        '`Add` and its siblings take the right-hand type as a generic parameter, `Add<Rhs = Self>`. Implement `Mul<f64>` to multiply a vector by a plain number:',
        '',
        '```rust',
        'use std::ops::{Mul, Neg, AddAssign};',
        '',
        'impl Mul<f64> for Vector2 {',
        '    type Output = Vector2;',
        '    fn mul(self, k: f64) -> Vector2 {',
        '        Vector2 { x: self.x * k, y: self.y * k }',
        '    }',
        '}',
        '```',
        '',
        'This makes `v * 2.0` work. It does **not** make `2.0 * v` work: that would be `impl Mul<Vector2> for f64`, a separate implementation.',
        '',
        'Unary minus is `Neg`, whose method `neg(self)` takes no other operand. Compound assignment such as `+=` is `AddAssign`, whose method `add_assign(&mut self, other)` changes the left side in place instead of returning a new value.',
        '',
        'Comparisons work the same way through `PartialEq` (`==`) and `PartialOrd` (`<`, `>`). You usually derive those rather than write them.',
        '',
        'Overload an operator only when its meaning is obvious. Adding two points or two amounts of money reads naturally. Using `+` to send a message would only confuse readers.',
      ),
    },
    {
      type: 'mcq', key: 'rhs-order',
      prompt: 'A crate contains `impl Mul<f64> for Vector2` and nothing else for `*`. Which expression compiles?',
      options: [
        { text: '`v * 3.0`', correct: true },
        { text: '`3.0 * v`', correct: false },
        { text: 'Both, because multiplication is commutative', correct: false },
      ],
      explanation: 'The implementing type is the left operand and `Rhs` is the right one. The compiler does not assume `*` is commutative, so `3.0 * v` would need its own `impl Mul<Vector2> for f64`.',
    },
    {
      type: 'code', key: 'vector-ops',
      instructions: md(
        '`Add` is already implemented for `Vector2`. Replace each `todo!()` so that:',
        '',
        '- `a - b` subtracts each component.',
        '- `v * k` multiplies both components by the number `k`.',
        '- `-v` flips the sign of both components.',
      ),
      starter: `use std::ops::{Add, Mul, Neg, Sub};

#[derive(Debug, Clone, Copy, PartialEq)]
struct Vector2 {
    x: f64,
    y: f64,
}

impl Add for Vector2 {
    type Output = Vector2;

    fn add(self, other: Vector2) -> Vector2 {
        Vector2 { x: self.x + other.x, y: self.y + other.y }
    }
}

impl Sub for Vector2 {
    type Output = Vector2;

    fn sub(self, other: Vector2) -> Vector2 {
        todo!()
    }
}

impl Mul<f64> for Vector2 {
    type Output = Vector2;

    fn mul(self, k: f64) -> Vector2 {
        todo!()
    }
}

impl Neg for Vector2 {
    type Output = Vector2;

    fn neg(self) -> Vector2 {
        todo!()
    }
}

fn main() {
    let v = Vector2 { x: 1.0, y: 2.0 };
    println!("{:?}", v + v);
}
`,
      tests: `#[test]
fn subtracts_each_component() {
    let a = Vector2 { x: 5.0, y: 3.0 };
    let b = Vector2 { x: 1.0, y: 4.0 };
    assert_eq!(a - b, Vector2 { x: 4.0, y: -1.0 });
}

#[test]
fn scales_by_a_number() {
    assert_eq!(Vector2 { x: 1.5, y: -2.0 } * 2.0, Vector2 { x: 3.0, y: -4.0 });
}

#[test]
fn negates_both_components() {
    assert_eq!(-Vector2 { x: 1.0, y: -2.0 }, Vector2 { x: -1.0, y: 2.0 });
}

#[test]
fn operators_combine() {
    let v = Vector2 { x: 1.0, y: 1.0 };
    assert_eq!(-(v + v) * 0.5 - v, Vector2 { x: -2.0, y: -2.0 });
}`,
      solution: `use std::ops::{Add, Mul, Neg, Sub};

#[derive(Debug, Clone, Copy, PartialEq)]
struct Vector2 {
    x: f64,
    y: f64,
}

impl Add for Vector2 {
    type Output = Vector2;

    fn add(self, other: Vector2) -> Vector2 {
        Vector2 { x: self.x + other.x, y: self.y + other.y }
    }
}

impl Sub for Vector2 {
    type Output = Vector2;

    fn sub(self, other: Vector2) -> Vector2 {
        Vector2 { x: self.x - other.x, y: self.y - other.y }
    }
}

impl Mul<f64> for Vector2 {
    type Output = Vector2;

    fn mul(self, k: f64) -> Vector2 {
        Vector2 { x: self.x * k, y: self.y * k }
    }
}

impl Neg for Vector2 {
    type Output = Vector2;

    fn neg(self) -> Vector2 {
        Vector2 { x: -self.x, y: -self.y }
    }
}

fn main() {
    let v = Vector2 { x: 1.0, y: 2.0 };
    println!("{:?}", v + v);
}
`,
    },
  ],
} satisfies Lesson;

import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'modules',
  title: 'Modules',
  description: 'Organize code into modules and choose what is public.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'As a program grows, you group related items into **modules**. A module is a named scope declared with `mod`, and you reach its items through a path joined by `::`:',
        '',
        '```rust',
        'mod geometry {',
        '    pub fn square_area(side: f64) -> f64 {',
        '        side * side',
        '    }',
        '',
        '    fn helper() {} // private: only usable inside `geometry`',
        '}',
        '',
        'fn main() {',
        '    println!("{}", geometry::square_area(3.0));',
        '}',
        '```',
        '',
        'Everything in a module is **private by default**. Code outside the module can only use items marked `pub`. Code inside a module can always use its own private items, and the items of its parent modules.',
        '',
        'In a real project you usually keep each module in its own file: writing `mod geometry;` in `main.rs` tells Cargo to load `src/geometry.rs`. The rules about paths and `pub` stay exactly the same.',
      ),
    },
    {
      type: 'mcq', key: 'private-default',
      prompt: 'A module declares `mod bank { fn fee() -> u32 { 2 } }`. Can `main` call `bank::fee()`?',
      options: [
        { text: 'No, because `fee` is private to `bank`', correct: true },
        { text: 'Yes, because `main` is in the same file', correct: false },
        { text: 'Yes, but only with `use bank::fee;` first', correct: false },
      ],
      explanation: 'Items are private unless marked `pub`, whichever file they are in. A `use` declaration only shortens the path; it does not change who may see the item.',
    },
    {
      type: 'code', key: 'fix-private', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0603]: function `fee` is private**.',
        '',
        '`total_cost` lives outside the `bank` module, so it can only call public items. Make `fee` public with `pub`.',
      ),
      starter: `mod bank {
    fn fee(amount: u32) -> u32 {
        amount / 100
    }
}

fn total_cost(amount: u32) -> u32 {
    amount + bank::fee(amount)
}

fn main() {
    println!("{}", total_cost(500));
}
`,
      tests: `#[test]
fn adds_a_one_percent_fee() {
    assert_eq!(total_cost(500), 505);
}

#[test]
fn small_amounts_have_no_fee() {
    assert_eq!(total_cost(99), 99);
}`,
      solution: `mod bank {
    pub fn fee(amount: u32) -> u32 {
        amount / 100
    }
}

fn total_cost(amount: u32) -> u32 {
    amount + bank::fee(amount)
}

fn main() {
    println!("{}", total_cost(500));
}
`,
    },
    {
      type: 'text', key: 'paths', markdown: md(
        '## Shorter paths with use',
        '',
        'Long paths get repetitive. A `use` declaration brings a name into scope once:',
        '',
        '```rust',
        'use std::collections::HashMap;',
        'use geometry::square_area;',
        '```',
        '',
        'Inside a module, two path starts are handy: `super::` refers to the parent module, and `crate::` starts at the root of the crate.',
        '',
        '## Private fields protect rules',
        '',
        'Struct fields are private too, even when the struct itself is `pub`. Code outside the module cannot touch those fields directly, so it must go through your methods. That lets the module guarantee a rule, for example that a stock count never goes below zero.',
      ),
    },
    {
      type: 'fill', key: 'use-keyword',
      prompt: 'Bring the function into scope so you can call `area(2.0)` directly: `{{blank}} geometry::circle::area;`',
      answers: [['use']],
      explanation: '`use geometry::circle::area;` creates a shortcut, so `area(2.0)` means `geometry::circle::area(2.0)`.',
    },
    {
      type: 'mcq', key: 'super-path',
      prompt: 'Inside `mod reports`, which call reaches a function `format_total` defined at the crate root, the parent of `reports`?',
      options: [
        { text: '`super::format_total()`', correct: true },
        { text: '`self::format_total()`', correct: false },
        { text: '`reports::format_total()`', correct: false },
      ],
      explanation: '`super::` starts at the parent module, which here is the crate root, so `crate::format_total()` would work too. `self::` and `reports::` look inside `reports` itself.',
    },
    {
      type: 'code', key: 'stock',
      instructions: md(
        'The `inventory` module keeps `count` private, so only its methods can change it.',
        '',
        'Complete `take` so it removes `amount` items and returns `true` when enough are in stock. When there are not enough, leave the count unchanged and return `false`.',
      ),
      starter: `mod inventory {
    pub struct Stock {
        count: u32,
    }

    impl Stock {
        pub fn new(count: u32) -> Stock {
            Stock { count }
        }

        pub fn count(&self) -> u32 {
            self.count
        }

        pub fn take(&mut self, amount: u32) -> bool {
            false
        }
    }
}

fn main() {
    let mut stock = inventory::Stock::new(5);
    println!("{} {}", stock.take(3), stock.count());
}
`,
      tests: `use super::inventory::Stock;

#[test]
fn takes_items_that_are_in_stock() {
    let mut stock = Stock::new(5);
    assert!(stock.take(3));
    assert_eq!(stock.count(), 2);
}

#[test]
fn can_take_everything() {
    let mut stock = Stock::new(4);
    assert!(stock.take(4));
    assert_eq!(stock.count(), 0);
}

#[test]
fn refuses_to_take_too_many() {
    let mut stock = Stock::new(2);
    assert!(!stock.take(3));
    assert_eq!(stock.count(), 2);
}`,
      solution: `mod inventory {
    pub struct Stock {
        count: u32,
    }

    impl Stock {
        pub fn new(count: u32) -> Stock {
            Stock { count }
        }

        pub fn count(&self) -> u32 {
            self.count
        }

        pub fn take(&mut self, amount: u32) -> bool {
            if amount > self.count {
                return false;
            }
            self.count -= amount;
            true
        }
    }
}

fn main() {
    let mut stock = inventory::Stock::new(5);
    println!("{} {}", stock.take(3), stock.count());
}
`,
    },
  ],
} satisfies Lesson;

import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'associated-types',
  title: 'Associated types',
  description: 'Let a trait name a type that each implementation chooses.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Some traits need a type that is not known until someone implements them. The `Iterator` trait is the classic example. An iterator over words yields `String`s and an iterator over a range yields numbers, but every iterator has a `next` method:',
        '',
        '```rust',
        'pub trait Iterator {',
        '    type Item;',
        '    fn next(&mut self) -> Option<Self::Item>;',
        '}',
        '```',
        '',
        '`type Item;` declares an **associated type**: a placeholder name inside the trait. Each implementation fills it in once, and `Self::Item` then refers to that choice:',
        '',
        '```rust',
        'struct Countdown { remaining: u32 }',
        '',
        'impl Iterator for Countdown {',
        '    type Item = u32;',
        '',
        '    fn next(&mut self) -> Option<Self::Item> {',
        '        if self.remaining == 0 {',
        '            return None;',
        '        }',
        '        self.remaining -= 1;',
        '        Some(self.remaining + 1)',
        '    }',
        '}',
        '```',
        '',
        'Once `next` exists, every other iterator method, such as `map`, `filter`, `sum` and `collect`, works on `Countdown` for free.',
      ),
    },
    {
      type: 'mcq', key: 'item-type',
      prompt: 'In the `Countdown` implementation above, what is the full return type of `next`?',
      options: [
        { text: '`Option<u32>`', correct: true },
        { text: '`u32`', correct: false },
        { text: '`Option<Countdown>`', correct: false },
      ],
      explanation: '`Self::Item` is `u32` because the implementation says `type Item = u32;`, so `Option<Self::Item>` is `Option<u32>`. The `Option` is how an iterator says it has run out.',
    },
    {
      type: 'code', key: 'fix-missing-item', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0046]: not all trait items implemented, missing: `Item`**.',
        '',
        'An implementation must fill in every item the trait declares, including its associated types. Add the missing line so `Countdown` yields `u32` values.',
      ),
      starter: `struct Countdown {
    remaining: u32,
}

impl Iterator for Countdown {
    fn next(&mut self) -> Option<u32> {
        if self.remaining == 0 {
            return None;
        }
        self.remaining -= 1;
        Some(self.remaining + 1)
    }
}

fn main() {
    for n in (Countdown { remaining: 3 }) {
        println!("{n}");
    }
}
`,
      tests: `#[test]
fn counts_down_to_one() {
    let values: Vec<u32> = Countdown { remaining: 3 }.collect();
    assert_eq!(values, vec![3, 2, 1]);
}

#[test]
fn works_with_iterator_methods() {
    assert_eq!(Countdown { remaining: 4 }.sum::<u32>(), 10);
}`,
      solution: `struct Countdown {
    remaining: u32,
}

impl Iterator for Countdown {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.remaining == 0 {
            return None;
        }
        self.remaining -= 1;
        Some(self.remaining + 1)
    }
}

fn main() {
    for n in (Countdown { remaining: 3 }) {
        println!("{n}");
    }
}
`,
    },
    {
      type: 'fill', key: 'item-name',
      prompt: 'Inside `impl Iterator for Words`, this line says the iterator yields strings: type {{blank}} = String;',
      answers: [['Item']],
      explanation: 'The name must match the one the trait declares. `Iterator` calls its associated type `Item`, so an implementation writes `type Item = ...;`.',
    },
    {
      type: 'text', key: 'own-traits', markdown: md(
        '## Your own traits, and bounds on associated types',
        '',
        'You can declare associated types in your own traits too:',
        '',
        '```rust',
        'trait Storage {',
        '    type Key;',
        '    fn get(&self, key: &Self::Key) -> Option<String>;',
        '}',
        '```',
        '',
        'Why not a generic trait, `trait Storage<Key>`? A generic trait can be implemented many times for the same type, once per `Key`, so every call might need an annotation to say which one you mean. An associated type allows **exactly one** choice per implementing type, and the compiler always knows it.',
        '',
        'When a function accepts any iterator, it can still require a particular item type. Put the requirement in the bound with `Item = ...`:',
        '',
        '```rust',
        'fn longest<I: Iterator<Item = String>>(words: I) -> usize {',
        '    words.map(|w| w.len()).max().unwrap_or(0)',
        '}',
        '```',
        '',
        'This accepts any iterator, as long as it yields `String`s.',
      ),
    },
    {
      type: 'mcq', key: 'why-associated',
      prompt: 'Why is `Item` an associated type in `Iterator` rather than a generic parameter, as in `Iterator<T>`?',
      options: [
        { text: 'Each iterator type yields one kind of item, so it should implement the trait only once and callers never have to say which item type they mean.', correct: true },
        { text: 'Associated types run faster than generic parameters.', correct: false },
        { text: 'Generic parameters cannot appear in a method\'s return type.', correct: false },
      ],
      explanation: 'With `Iterator<T>`, one type could implement both `Iterator<u32>` and `Iterator<String>`, and `next()` calls would be ambiguous. An associated type rules that out. Both forms compile to equally fast code.',
    },
    {
      type: 'code', key: 'fibonacci',
      instructions: md(
        'Finish two pieces of code:',
        '',
        '1. Complete `next` so `Fibonacci` yields 0, 1, 1, 2, 3, 5, 8, and so on. Each number is the sum of the two before it.',
        '2. Complete `sum_of_evens` so it adds up the even numbers from **any** iterator of `u64` values. Its bound already uses `Item = u64`.',
      ),
      starter: `struct Fibonacci {
    current: u64,
    next: u64,
}

impl Fibonacci {
    fn new() -> Self {
        Fibonacci { current: 0, next: 1 }
    }
}

impl Iterator for Fibonacci {
    type Item = u64;

    fn next(&mut self) -> Option<Self::Item> {
        None
    }
}

fn sum_of_evens<I: Iterator<Item = u64>>(numbers: I) -> u64 {
    0
}

fn main() {
    let first: Vec<u64> = Fibonacci::new().take(8).collect();
    println!("{first:?}");
}
`,
      tests: `#[test]
fn yields_the_fibonacci_sequence() {
    let first: Vec<u64> = Fibonacci::new().take(10).collect();
    assert_eq!(first, vec![0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);
}

#[test]
fn sums_even_numbers_from_any_iterator() {
    assert_eq!(sum_of_evens(vec![1, 2, 3, 4].into_iter()), 6);
    assert_eq!(sum_of_evens(Fibonacci::new().take(10)), 44);
}`,
      solution: `struct Fibonacci {
    current: u64,
    next: u64,
}

impl Fibonacci {
    fn new() -> Self {
        Fibonacci { current: 0, next: 1 }
    }
}

impl Iterator for Fibonacci {
    type Item = u64;

    fn next(&mut self) -> Option<Self::Item> {
        let value = self.current;
        self.current = self.next;
        self.next += value;
        Some(value)
    }
}

fn sum_of_evens<I: Iterator<Item = u64>>(numbers: I) -> u64 {
    numbers.filter(|n| n % 2 == 0).sum()
}

fn main() {
    let first: Vec<u64> = Fibonacci::new().take(8).collect();
    println!("{first:?}");
}
`,
    },
  ],
} satisfies Lesson;

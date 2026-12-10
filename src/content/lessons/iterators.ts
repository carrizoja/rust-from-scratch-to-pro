import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'iterators',
  title: 'Iterators',
  description: 'Transform sequences step by step with map, filter, and collect.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'An **iterator** produces a sequence of values, one at a time. Every `for` loop you have written used one. You can also drive it by hand: `next()` returns `Some(value)` until the sequence ends, then `None`.',
        '',
        '```rust',
        'let names = vec!["Ada", "Grace"];',
        'let mut it = names.iter();',
        'println!("{:?}", it.next()); // Some("Ada")',
        'println!("{:?}", it.next()); // Some("Grace")',
        'println!("{:?}", it.next()); // None',
        '```',
        '',
        '`iter()` borrows each element, so the iterator yields references such as `&i32`. `into_iter()` takes ownership of the collection and yields the values themselves.',
        '',
        '## Adapters and consumers',
        '',
        'Iterators come with many methods that take closures. **Adapters** such as `map` and `filter` turn one iterator into another. **Consumers** such as `sum`, `count`, and `collect` run the iterator and produce a result:',
        '',
        '```rust',
        'let nums = vec![1, 2, 3, 4, 5];',
        'let total: i32 = nums.iter().filter(|n| **n > 2).sum(); // 3 + 4 + 5 = 12',
        'let doubled: Vec<i32> = nums.iter().map(|n| n * 2).collect(); // [2, 4, 6, 8, 10]',
        '```',
        '',
        '`filter` passes its closure a reference to each item. Because `iter()` already yields `&i32`, the closure receives a `&&i32`, and `**n` reaches the number underneath.',
        '',
        'Adapters are **lazy**: nothing happens until a consumer asks for values. A chain with no consumer at the end does no work at all.',
      ),
    },
    {
      type: 'mcq', key: 'chain-result',
      prompt: 'What does `vec![1, 2, 3, 4].iter().filter(|n| **n % 2 == 0).map(|n| n * 10).sum::<i32>()` return?',
      options: [
        { text: '60', correct: true },
        { text: '100', correct: false },
        { text: '40', correct: false },
      ],
      explanation: '`filter` keeps the even numbers 2 and 4, `map` turns them into 20 and 40, and `sum` adds them to 60.',
    },
    {
      type: 'code', key: 'fix-collect-type', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0282]: type annotations needed**.',
        '',
        '`collect` can build many kinds of collection, and the compiler must know which one before `evens.len()` is called. Give `evens` the type `Vec<i32>`.',
      ),
      starter: `fn even_numbers(nums: &[i32]) -> Vec<i32> {
    let evens = nums.iter().filter(|n| *n % 2 == 0).copied().collect();
    println!("found {} even numbers", evens.len());
    evens
}

fn main() {
    println!("{:?}", even_numbers(&[1, 2, 3, 4]));
}
`,
      tests: `#[test]
fn keeps_only_even_numbers() {
    assert_eq!(even_numbers(&[1, 2, 3, 4, 6]), vec![2, 4, 6]);
}

#[test]
fn returns_an_empty_vec_when_nothing_matches() {
    assert_eq!(even_numbers(&[1, 3, 5]), Vec::<i32>::new());
}`,
      solution: `fn even_numbers(nums: &[i32]) -> Vec<i32> {
    let evens: Vec<i32> = nums.iter().filter(|n| *n % 2 == 0).copied().collect();
    println!("found {} even numbers", evens.len());
    evens
}

fn main() {
    println!("{:?}", even_numbers(&[1, 2, 3, 4]));
}
`,
    },
    {
      type: 'fill', key: 'sum',
      prompt: 'Complete the line so it adds up every price: `let total: u32 = prices.iter().{{blank}}();`',
      answers: [['sum']],
      explanation: '`sum` consumes the iterator and adds the values. The type annotation on `total` tells it which number type to produce.',
    },
    {
      type: 'code', key: 'squares-of-odds',
      instructions: md(
        'Complete `squares_of_odds` so it returns the square of every odd number in `nums`, in their original order.',
        '',
        'Chain `filter`, `map`, and `collect`. For example, `[1, 2, 3]` gives `[1, 9]`.',
      ),
      starter: `fn squares_of_odds(nums: &[i32]) -> Vec<i32> {
    Vec::new()
}

fn main() {
    println!("{:?}", squares_of_odds(&[1, 2, 3, 4, 5]));
}
`,
      tests: `#[test]
fn squares_the_odd_numbers() {
    assert_eq!(squares_of_odds(&[1, 2, 3, 4, 5]), vec![1, 9, 25]);
}

#[test]
fn handles_negative_odd_numbers() {
    assert_eq!(squares_of_odds(&[-3, -2]), vec![9]);
}

#[test]
fn returns_nothing_for_even_numbers() {
    assert_eq!(squares_of_odds(&[2, 4]), Vec::<i32>::new());
}`,
      solution: `fn squares_of_odds(nums: &[i32]) -> Vec<i32> {
    nums.iter().filter(|n| *n % 2 != 0).map(|n| n * n).collect()
}

fn main() {
    println!("{:?}", squares_of_odds(&[1, 2, 3, 4, 5]));
}
`,
    },
    {
      type: 'code', key: 'count-long-words',
      instructions: md(
        'Complete `count_long_words` so it returns how many words in `text` have at least `min` characters.',
        '',
        'Start from `text.split_whitespace()`, keep the long words with `filter`, and finish with `count()`.',
      ),
      starter: `fn count_long_words(text: &str, min: usize) -> usize {
    0
}

fn main() {
    println!("{}", count_long_words("iterators are lazy until consumed", 5));
}
`,
      tests: `#[test]
fn counts_words_at_or_above_the_minimum() {
    assert_eq!(count_long_words("iterators are lazy until consumed", 5), 3);
}

#[test]
fn counts_nothing_in_blank_text() {
    assert_eq!(count_long_words("   ", 1), 0);
}

#[test]
fn a_minimum_of_zero_counts_every_word() {
    assert_eq!(count_long_words("a bb ccc", 0), 3);
}`,
      solution: `fn count_long_words(text: &str, min: usize) -> usize {
    text.split_whitespace().filter(|word| word.len() >= min).count()
}

fn main() {
    println!("{}", count_long_words("iterators are lazy until consumed", 5));
}
`,
    },
  ],
} satisfies Lesson;

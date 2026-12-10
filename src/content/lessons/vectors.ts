import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'vectors',
  title: 'Vectors',
  description: 'Keep a growable list of values in a Vec.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'An array has a fixed length. A **vector**, `Vec<T>`, is a list of values of one type `T` that can grow and shrink while the program runs. Its elements live on the heap, and the vector owns them.',
        '',
        '```rust',
        'let mut scores: Vec<i32> = Vec::new(); // empty; the type says what it will hold',
        'scores.push(90);',
        'scores.push(75);',
        '',
        'let primes = vec![2, 3, 5, 7]; // the vec! macro builds one with initial values',
        'println!("{} primes, {} scores", primes.len(), scores.len());',
        '```',
        '',
        '`push` changes the vector, so the binding must be `mut`, just as with any other value you modify.',
      ),
    },
    {
      type: 'code', key: 'fix-immutable-vec', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0596]: cannot borrow `scores` as mutable, as it is not declared as mutable**.',
        '',
        'Fix `build_scores` so it returns a vector holding 90 and then 75.',
      ),
      starter: `fn build_scores() -> Vec<i32> {
    let scores = Vec::new();
    scores.push(90);
    scores.push(75);
    scores
}

fn main() {
    println!("{:?}", build_scores());
}
`,
      tests: `#[test]
fn holds_both_scores_in_order() {
    assert_eq!(build_scores(), vec![90, 75]);
}`,
      solution: `fn build_scores() -> Vec<i32> {
    let mut scores = Vec::new();
    scores.push(90);
    scores.push(75);
    scores
}

fn main() {
    println!("{:?}", build_scores());
}
`,
    },
    {
      type: 'text', key: 'reading', markdown: md(
        '## Reading elements',
        '',
        'There are two ways to read an element by position, and they differ in what happens when the position does not exist:',
        '',
        '```rust',
        'let primes = vec![2, 3, 5, 7];',
        '',
        'let third: i32 = primes[2];               // 5; primes[10] would panic',
        'let maybe: Option<&i32> = primes.get(10); // None, no panic',
        '```',
        '',
        'Indexing with `[]` is for positions you know are valid. `get` returns an `Option`, so you handle the missing case with `match` or `if let`.',
        '',
        '`{:?}` in `println!` prints a whole vector, such as `[2, 3, 5, 7]`.',
      ),
    },
    {
      type: 'mcq', key: 'get-out-of-range',
      prompt: '`let v = vec![10, 20, 30];` What does `v.get(3)` return?',
      options: [
        { text: '`None`', correct: true },
        { text: '`Some(&30)`, the last element', correct: false },
        { text: 'Nothing: the program panics with "index out of bounds"', correct: false },
      ],
      explanation: 'Positions start at 0, so the valid ones are 0, 1 and 2. `get` reports a missing position as `None`; it is `v[3]` that would panic.',
    },
    {
      type: 'text', key: 'iterating', markdown: md(
        '## Looping over a vector',
        '',
        'A `for` loop over `&v` borrows the vector and gives you a reference to each element. Over `&mut v` you get mutable references, and `*` reaches the value behind each one:',
        '',
        '```rust',
        'let mut prices = vec![100, 250, 40];',
        '',
        'for price in &prices {',
        '    println!("{price}");',
        '}',
        '',
        'for price in &mut prices {',
        '    *price += 10; // prices is now [110, 260, 50]',
        '}',
        '```',
        '',
        'Looping over `prices` without `&` would move the vector into the loop, and you could not use it afterwards.',
        '',
        'A function that only reads the elements can take a slice, `&[i32]`. A `&Vec<i32>` converts to it automatically, and so does a reference to an array.',
      ),
    },
    {
      type: 'fill', key: 'borrow-in-loop',
      prompt: 'To loop over `scores` and still use it after the loop, write `for score in {{blank}}scores { ... }`.',
      answers: [['&']],
      explanation: '`&scores` borrows the vector for the loop. Without the `&`, the loop takes ownership and `scores` is moved.',
    },
    {
      type: 'code', key: 'keep-evens',
      instructions: md(
        'Complete `evens` so it returns a new vector with only the even numbers from `numbers`, in their original order.',
        '',
        'A number `n` is even when `n % 2 == 0`.',
      ),
      starter: `fn evens(numbers: &[i32]) -> Vec<i32> {
    Vec::new()
}

fn main() {
    let numbers = vec![1, 2, 3, 4, 5, 6];
    println!("{:?}", evens(&numbers));
}
`,
      tests: `#[test]
fn keeps_even_numbers_in_order() {
    assert_eq!(evens(&[1, 2, 3, 4, 5, 6]), vec![2, 4, 6]);
}

#[test]
fn handles_negative_numbers_and_zero() {
    assert_eq!(evens(&[-4, -3, 0, 7]), vec![-4, 0]);
}

#[test]
fn returns_empty_when_nothing_is_even() {
    assert_eq!(evens(&[1, 3, 5]), Vec::<i32>::new());
}`,
      solution: `fn evens(numbers: &[i32]) -> Vec<i32> {
    let mut result = Vec::new();
    for &n in numbers {
        if n % 2 == 0 {
            result.push(n);
        }
    }
    result
}

fn main() {
    let numbers = vec![1, 2, 3, 4, 5, 6];
    println!("{:?}", evens(&numbers));
}
`,
    },
    {
      type: 'code', key: 'double-in-place',
      instructions: 'Complete `double_all` so it doubles every element of `numbers` in place. It returns nothing: the caller sees the change in its own vector.',
      starter: `fn double_all(numbers: &mut Vec<i32>) {
}

fn main() {
    let mut numbers = vec![1, 2, 3];
    double_all(&mut numbers);
    println!("{:?}", numbers);
}
`,
      tests: `#[test]
fn doubles_each_element() {
    let mut numbers = vec![1, 2, 3];
    double_all(&mut numbers);
    assert_eq!(numbers, vec![2, 4, 6]);
}

#[test]
fn leaves_an_empty_vector_empty() {
    let mut numbers: Vec<i32> = Vec::new();
    double_all(&mut numbers);
    assert!(numbers.is_empty());
}`,
      solution: `fn double_all(numbers: &mut Vec<i32>) {
    for n in numbers.iter_mut() {
        *n *= 2;
    }
}

fn main() {
    let mut numbers = vec![1, 2, 3];
    double_all(&mut numbers);
    println!("{:?}", numbers);
}
`,
    },
  ],
} satisfies Lesson;

import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'async-await',
  title: 'Async and await',
  description: 'Write functions that wait without blocking a thread.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Many programs spend most of their time waiting: for a network reply, a file, or a timer. Threads can wait in parallel, but each thread costs memory. **Async** code lets one thread juggle many waiting tasks instead.',
        '',
        'An `async fn` does not run when you call it. It returns a **future**, a value that describes work still to be done. Writing `.await` on a future runs it to completion and gives you its result:',
        '',
        '```rust',
        'async fn double(n: u32) -> u32 {',
        '    n * 2',
        '}',
        '',
        'async fn quadruple(n: u32) -> u32 {',
        '    let twice = double(n).await;',
        '    double(twice).await',
        '}',
        '```',
        '',
        '`.await` is only allowed inside an `async fn` or an `async` block. While a future waits, `.await` hands control back so other tasks can make progress.',
        '',
        '## The runtime',
        '',
        'Something has to drive futures forward. The standard library does not include that piece, called a **runtime**. The most widely used one is the `tokio` crate. Marking `main` with `#[tokio::main]` starts a runtime and lets `main` itself be `async`:',
        '',
        '```rust',
        '#[tokio::main]',
        'async fn main() {',
        '    println!("{}", quadruple(5).await); // 20',
        '}',
        '```',
        '',
        'In a Cargo project you add `tokio` to `Cargo.toml`. The exercises here run on the Rust Playground, which already includes it.',
      ),
    },
    {
      type: 'mcq', key: 'lazy',
      prompt: 'What happens when code calls an `async fn`, such as `let f = load_profile();`, without `.await`?',
      options: [
        { text: 'It creates a future, but none of the function body runs yet', correct: true },
        { text: 'The function runs in the background', correct: false },
        { text: 'The function runs immediately and `f` holds its result', correct: false },
      ],
      explanation: 'Futures in Rust are lazy. The body runs only when the future is awaited or handed to a runtime. The compiler even warns about futures that are created and never used.',
    },
    {
      type: 'code', key: 'fix-await-outside', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0728]: `await` is only allowed inside `async` functions and blocks**.',
        '',
        '`total` awaits `fetch_price`, so it must be async itself. Mark it `async fn`; `main` already awaits its result.',
      ),
      starter: `async fn fetch_price(item: &str) -> u32 {
    match item {
        "apple" => 3,
        "bread" => 5,
        _ => 0,
    }
}

fn total(items: &[&str]) -> u32 {
    let mut sum = 0;
    for item in items {
        sum += fetch_price(item).await;
    }
    sum
}

#[tokio::main]
async fn main() {
    println!("{}", total(&["apple", "bread"]).await);
}
`,
      tests: `#[tokio::test]
async fn adds_every_price() {
    assert_eq!(total(&["apple", "bread"]).await, 8);
}

#[tokio::test]
async fn unknown_items_cost_nothing() {
    assert_eq!(total(&["apple", "stone"]).await, 3);
}`,
      solution: `async fn fetch_price(item: &str) -> u32 {
    match item {
        "apple" => 3,
        "bread" => 5,
        _ => 0,
    }
}

async fn total(items: &[&str]) -> u32 {
    let mut sum = 0;
    for item in items {
        sum += fetch_price(item).await;
    }
    sum
}

#[tokio::main]
async fn main() {
    println!("{}", total(&["apple", "bread"]).await);
}
`,
    },
    {
      type: 'fill', key: 'await',
      prompt: 'Inside an async function, wait for the price: `let price = fetch_price("apple").{{blank}};`',
      answers: [['await']],
      explanation: '`.await` is written after the future, like a field. It waits for the future and evaluates to its output, here a `u32`.',
    },
    {
      type: 'text', key: 'blocking', markdown: md(
        '## Do not block the runtime',
        '',
        'Async tasks share threads, so a task must not hold its thread while it waits. `std::thread::sleep` blocks the whole thread, and every task on it stops. Use the async version instead, which lets other tasks run during the pause:',
        '',
        '```rust',
        'use std::time::Duration;',
        '',
        'tokio::time::sleep(Duration::from_millis(100)).await;',
        '```',
        '',
        'The same applies to files and sockets: inside async code, prefer the async APIs that tokio provides.',
      ),
    },
    {
      type: 'mcq', key: 'sleep',
      prompt: 'Why should async code call `tokio::time::sleep(...).await` instead of `std::thread::sleep(...)`?',
      options: [
        { text: '`std::thread::sleep` blocks the thread, so other tasks on it cannot run while it waits', correct: true },
        { text: '`std::thread::sleep` does not compile inside an `async fn`', correct: false },
        { text: '`tokio::time::sleep` waits more precisely', correct: false },
      ],
      explanation: '`std::thread::sleep` compiles anywhere, which is what makes it a trap. It parks the thread itself, while the tokio version only pauses the current task and frees the thread for others.',
    },
    {
      type: 'code', key: 'first-available',
      instructions: md(
        'Complete `first_available` so it checks each id in order with `is_available(id).await` and returns the first available one as `Some(id)`.',
        '',
        'If none is available, return `None`.',
      ),
      starter: `async fn is_available(id: u32) -> bool {
    id % 2 == 0
}

async fn first_available(ids: &[u32]) -> Option<u32> {
    None
}

#[tokio::main]
async fn main() {
    println!("{:?}", first_available(&[3, 5, 8, 10]).await);
}
`,
      tests: `#[tokio::test]
async fn finds_the_first_available_id() {
    assert_eq!(first_available(&[3, 5, 8, 10]).await, Some(8));
}

#[tokio::test]
async fn returns_none_when_nothing_is_available() {
    assert_eq!(first_available(&[1, 3]).await, None);
}

#[tokio::test]
async fn no_ids_means_none() {
    assert_eq!(first_available(&[]).await, None);
}`,
      solution: `async fn is_available(id: u32) -> bool {
    id % 2 == 0
}

async fn first_available(ids: &[u32]) -> Option<u32> {
    for &id in ids {
        if is_available(id).await {
            return Some(id);
        }
    }
    None
}

#[tokio::main]
async fn main() {
    println!("{:?}", first_available(&[3, 5, 8, 10]).await);
}
`,
    },
  ],
} satisfies Lesson;

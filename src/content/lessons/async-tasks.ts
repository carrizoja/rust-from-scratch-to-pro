import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'async-tasks',
  title: 'Running futures concurrently',
  description: 'Wait for several futures at once with join! and spawned tasks.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Awaiting futures one after another runs them one after another. If each one waits 100 milliseconds, two of them take 200:',
        '',
        '```rust',
        'let a = load("a").await; // 100 ms',
        'let b = load("b").await; // another 100 ms',
        '```',
        '',
        'When the futures do not depend on each other, let them wait at the same time. `tokio::join!` drives several futures together and returns all their results as a tuple once every one has finished:',
        '',
        '```rust',
        'let (a, b) = tokio::join!(load("a"), load("b")); // about 100 ms in total',
        '```',
        '',
        'This is **concurrency**: one thread switches between futures whenever one is waiting, so their waits overlap.',
      ),
    },
    {
      type: 'mcq', key: 'join-time',
      prompt: '`pause()` is an async function that sleeps for 100 ms. About how long does `tokio::join!(pause(), pause(), pause())` take?',
      options: [
        { text: 'About 100 ms', correct: true },
        { text: 'About 300 ms', correct: false },
        { text: 'It returns immediately without waiting', correct: false },
      ],
      explanation: 'All three futures start waiting at the same time, so their sleeps overlap and the whole `join!` finishes after roughly the longest one.',
    },
    {
      type: 'text', key: 'spawn', markdown: md(
        '## Spawning tasks',
        '',
        '`tokio::spawn` hands a future to the runtime as an independent **task**, much like `thread::spawn` does with a closure. It starts running right away and returns a `JoinHandle`:',
        '',
        '```rust',
        'let handle = tokio::spawn(async {',
        '    40 + 2',
        '});',
        'let answer = handle.await.unwrap(); // 42',
        '```',
        '',
        'Awaiting a `JoinHandle` gives a `Result`: `Ok` with the task\'s output, or `Err` if the task panicked or was cancelled. Like threads, spawned tasks may outlive the code that started them, so they must own their data; pass values in or use `async move`.',
        '',
        'Use `join!` for a fixed handful of futures, and spawn tasks when the number of jobs is only known at run time.',
      ),
    },
    {
      type: 'code', key: 'fix-join-handle', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0308]: mismatched types**.',
        '',
        '`handle` is a `JoinHandle<usize>`, not the count itself. Await it and unwrap the `Result`: `handle.await.unwrap()`.',
      ),
      starter: `async fn count_words(text: String) -> usize {
    text.split_whitespace().count()
}

async fn count_in_task(text: String) -> usize {
    let handle = tokio::spawn(count_words(text));
    let count: usize = handle;
    count
}

#[tokio::main]
async fn main() {
    println!("{}", count_in_task(String::from("tasks run concurrently")).await);
}
`,
      tests: `#[tokio::test]
async fn counts_words_in_a_task() {
    assert_eq!(count_in_task(String::from("tasks run concurrently")).await, 3);
}

#[tokio::test]
async fn blank_text_has_no_words() {
    assert_eq!(count_in_task(String::from("  ")).await, 0);
}`,
      solution: `async fn count_words(text: String) -> usize {
    text.split_whitespace().count()
}

async fn count_in_task(text: String) -> usize {
    let handle = tokio::spawn(count_words(text));
    let count: usize = handle.await.unwrap();
    count
}

#[tokio::main]
async fn main() {
    println!("{}", count_in_task(String::from("tasks run concurrently")).await);
}
`,
    },
    {
      type: 'fill', key: 'join-macro',
      prompt: 'Run both futures at the same time: `let (a, b) = tokio::{{blank}}!(first(), second());`',
      answers: [['join']],
      explanation: '`tokio::join!` polls every future it is given until all are done, then returns their outputs as a tuple in the same order.',
    },
    {
      type: 'mcq', key: 'handle-result',
      prompt: 'Why does `handle.await` on a `JoinHandle<u32>` return a `Result` instead of a plain `u32`?',
      options: [
        { text: 'The task might have panicked or been cancelled, so there may be no value', correct: true },
        { text: 'Every async function returns a `Result`', correct: false },
        { text: 'The runtime could not start the task until it is awaited', correct: false },
      ],
      explanation: 'A spawned task runs on its own. If it panics, the panic is caught and reported to whoever awaits the handle as an `Err`, instead of crashing the program.',
    },
    {
      type: 'code', key: 'fetch-all',
      instructions: md(
        '`fetch_all` works, but it awaits each `fetch` before starting the next, so 20 ids take a whole second. Make it concurrent.',
        '',
        'First spawn one task per id with `tokio::spawn(fetch(id))` and keep the handles in a `Vec`. Then await each handle in order and collect the results. The results must stay in the same order as `ids`.',
      ),
      starter: `use std::time::Duration;

async fn fetch(id: u32) -> u32 {
    tokio::time::sleep(Duration::from_millis(50)).await;
    id * 10
}

async fn fetch_all(ids: Vec<u32>) -> Vec<u32> {
    let mut results = Vec::new();
    for id in ids {
        results.push(fetch(id).await);
    }
    results
}

#[tokio::main]
async fn main() {
    println!("{:?}", fetch_all(vec![1, 2, 3]).await);
}
`,
      tests: `#[tokio::test]
async fn keeps_the_results_in_order() {
    assert_eq!(fetch_all(vec![1, 2, 3]).await, vec![10, 20, 30]);
}

#[tokio::test]
async fn fetches_at_the_same_time() {
    let start = std::time::Instant::now();
    let results = fetch_all((1..=20).collect()).await;
    assert_eq!(results.len(), 20);
    assert!(start.elapsed() < Duration::from_millis(500), "took {:?}; the fetches ran one after another", start.elapsed());
}`,
      solution: `use std::time::Duration;

async fn fetch(id: u32) -> u32 {
    tokio::time::sleep(Duration::from_millis(50)).await;
    id * 10
}

async fn fetch_all(ids: Vec<u32>) -> Vec<u32> {
    let mut handles = Vec::new();
    for id in ids {
        handles.push(tokio::spawn(fetch(id)));
    }
    let mut results = Vec::new();
    for handle in handles {
        results.push(handle.await.unwrap());
    }
    results
}

#[tokio::main]
async fn main() {
    println!("{:?}", fetch_all(vec![1, 2, 3]).await);
}
`,
    },
  ],
} satisfies Lesson;

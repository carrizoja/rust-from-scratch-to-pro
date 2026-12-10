import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'shared-state',
  title: 'Shared state with Arc and Mutex',
  description: 'Let several threads read and change the same data safely.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Channels move data between threads. Sometimes threads need to work on the **same** data instead, such as a shared counter. A **`Mutex<T>`** (mutual exclusion) makes sure only one thread at a time can touch the value inside:',
        '',
        '```rust',
        'use std::sync::Mutex;',
        '',
        'let m = Mutex::new(5);',
        '{',
        '    let mut num = m.lock().unwrap(); // wait for the lock',
        '    *num += 1;',
        '} // the lock is released here',
        '```',
        '',
        '`lock()` waits until no other thread holds the lock, then returns a guard. The guard works like a mutable reference to the value, and it releases the lock automatically when it is dropped.',
        '',
        '## Arc: Rc for threads',
        '',
        'To give every thread its own handle to the mutex, you need shared ownership. `Rc` cannot do this, because its counter is not updated safely when two threads change it at once. **`Arc<T>`** (atomically reference counted) has the same API as `Rc` but a thread-safe counter:',
        '',
        '```rust',
        'use std::sync::{Arc, Mutex};',
        'use std::thread;',
        '',
        'let counter = Arc::new(Mutex::new(0));',
        'let handle = {',
        '    let counter = Arc::clone(&counter);',
        '    thread::spawn(move || *counter.lock().unwrap() += 1)',
        '};',
        'handle.join().unwrap();',
        '```',
        '',
        'The compiler enforces this. Types that are safe to move to another thread implement the **`Send`** trait. `Rc` does not, so trying to send one to a thread fails to compile.',
      ),
    },
    {
      type: 'mcq', key: 'unlock',
      prompt: 'When is a `Mutex` unlocked after `let mut num = m.lock().unwrap();`?',
      options: [
        { text: 'When `num`, the guard, goes out of scope', correct: true },
        { text: 'When you call `m.unlock()`', correct: false },
        { text: 'Right after the `lock()` call returns', correct: false },
      ],
      explanation: 'The guard releases the lock in its `drop`. There is no `unlock` method, so you cannot forget to call it; you end the lock by ending the guard\'s scope.',
    },
    {
      type: 'code', key: 'fix-rc-thread', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0277]: `Rc<std::sync::Mutex<u32>>` cannot be sent between threads safely**.',
        '',
        'Replace `Rc` with `Arc` from `std::sync`: import it with `use std::sync::{Arc, Mutex};`, then use `Arc::new` and `Arc::clone`.',
      ),
      starter: `use std::rc::Rc;
use std::sync::Mutex;
use std::thread;

fn count_in_threads(threads: usize, per_thread: u32) -> u32 {
    let counter = Rc::new(Mutex::new(0));
    let mut handles = Vec::new();
    for _ in 0..threads {
        let counter = Rc::clone(&counter);
        handles.push(thread::spawn(move || {
            for _ in 0..per_thread {
                *counter.lock().unwrap() += 1;
            }
        }));
    }
    for handle in handles {
        handle.join().unwrap();
    }
    let total = *counter.lock().unwrap();
    total
}

fn main() {
    println!("{}", count_in_threads(4, 1000));
}
`,
      tests: `#[test]
fn counts_every_increment_from_every_thread() {
    assert_eq!(count_in_threads(4, 1000), 4000);
}

#[test]
fn no_threads_count_nothing() {
    assert_eq!(count_in_threads(0, 1000), 0);
}`,
      solution: `use std::sync::{Arc, Mutex};
use std::thread;

fn count_in_threads(threads: usize, per_thread: u32) -> u32 {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = Vec::new();
    for _ in 0..threads {
        let counter = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            for _ in 0..per_thread {
                *counter.lock().unwrap() += 1;
            }
        }));
    }
    for handle in handles {
        handle.join().unwrap();
    }
    let total = *counter.lock().unwrap();
    total
}

fn main() {
    println!("{}", count_in_threads(4, 1000));
}
`,
    },
    {
      type: 'fill', key: 'lock',
      prompt: 'Get access to the number inside a mutex: `let mut n = counter.{{blank}}().unwrap();`',
      answers: [['lock']],
      explanation: '`lock()` waits for the lock and returns a `Result` holding the guard. It is an error only if another thread panicked while holding the lock.',
    },
    {
      type: 'mcq', key: 'why-arc',
      prompt: 'Why do threads share a value through `Arc` rather than `Rc`?',
      options: [
        { text: '`Arc` updates its reference count atomically, so it stays correct when threads clone and drop it at the same time', correct: true },
        { text: '`Arc` lets every thread change the value without a lock', correct: false },
        { text: '`Arc` copies the value into each thread', correct: false },
      ],
      explanation: '`Arc` shares ownership just like `Rc`, and like `Rc` it only gives shared access. To change the value from several threads you still wrap it in a `Mutex`.',
    },
    {
      type: 'code', key: 'parallel-sum',
      instructions: md(
        'Complete `parallel_sum` so it starts one thread per chunk. Each thread adds the numbers of its chunk to a shared total of type `Arc<Mutex<u64>>`.',
        '',
        'Join every thread before reading the total, then return it.',
      ),
      starter: `use std::sync::{Arc, Mutex};
use std::thread;

fn parallel_sum(chunks: Vec<Vec<u64>>) -> u64 {
    0
}

fn main() {
    println!("{}", parallel_sum(vec![vec![1, 2], vec![3, 4], vec![5]]));
}
`,
      tests: `#[test]
fn adds_every_chunk() {
    assert_eq!(parallel_sum(vec![vec![1, 2], vec![3, 4], vec![5]]), 15);
}

#[test]
fn adds_many_chunks() {
    let chunks: Vec<Vec<u64>> = (0..8).map(|i| vec![i; 100]).collect();
    assert_eq!(parallel_sum(chunks), 2800);
}

#[test]
fn no_chunks_sum_to_zero() {
    assert_eq!(parallel_sum(Vec::new()), 0);
}`,
      solution: `use std::sync::{Arc, Mutex};
use std::thread;

fn parallel_sum(chunks: Vec<Vec<u64>>) -> u64 {
    let total = Arc::new(Mutex::new(0));
    let mut handles = Vec::new();
    for chunk in chunks {
        let total = Arc::clone(&total);
        handles.push(thread::spawn(move || {
            let sum: u64 = chunk.iter().sum();
            *total.lock().unwrap() += sum;
        }));
    }
    for handle in handles {
        handle.join().unwrap();
    }
    let result = *total.lock().unwrap();
    result
}

fn main() {
    println!("{}", parallel_sum(vec![vec![1, 2], vec![3, 4], vec![5]]));
}
`,
    },
  ],
} satisfies Lesson;

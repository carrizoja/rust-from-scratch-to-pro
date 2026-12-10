import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'threads',
  title: 'Threads and channels',
  description: 'Run code at the same time and pass messages between threads.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'A **thread** runs code at the same time as the rest of your program. `std::thread::spawn` starts one and takes a closure with the work to do:',
        '',
        '```rust',
        'use std::thread;',
        '',
        'let handle = thread::spawn(|| {',
        '    (1..=10).sum::<i32>()',
        '});',
        'let total = handle.join().unwrap(); // waits, then gives back 55',
        '```',
        '',
        '`spawn` returns a `JoinHandle`. Calling `join()` waits for the thread to finish and returns a `Result` holding the closure\'s return value, or an error if the thread panicked.',
        '',
        'A spawned thread may keep running after the function that started it has returned. So its closure must not borrow local variables: it has to own what it uses. Writing `move` before the closure transfers ownership into the thread.',
      ),
    },
    {
      type: 'mcq', key: 'join',
      prompt: 'What does calling `join()` on a `JoinHandle` do?',
      options: [
        { text: 'Waits for the thread to finish and returns its result', correct: true },
        { text: 'Starts the thread, which was paused until now', correct: false },
        { text: 'Stops the thread immediately', correct: false },
      ],
      explanation: 'The thread starts running as soon as `spawn` is called. `join()` blocks the current thread until the spawned one finishes, then hands back what its closure returned.',
    },
    {
      type: 'code', key: 'fix-thread-move', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0373]: closure may outlive the current function, but it borrows `numbers`, which is owned by the current function**.',
        '',
        'The new thread could outlive `sum_in_thread`, so it cannot borrow `numbers`. Add `move` before the closure so the thread takes ownership of the vector.',
      ),
      starter: `use std::thread;

fn sum_in_thread(numbers: Vec<i32>) -> i32 {
    let handle = thread::spawn(|| numbers.iter().sum::<i32>());
    handle.join().unwrap()
}

fn main() {
    println!("{}", sum_in_thread(vec![1, 2, 3]));
}
`,
      tests: `#[test]
fn sums_in_another_thread() {
    assert_eq!(sum_in_thread(vec![1, 2, 3]), 6);
}

#[test]
fn an_empty_vector_sums_to_zero() {
    assert_eq!(sum_in_thread(Vec::new()), 0);
}`,
      solution: `use std::thread;

fn sum_in_thread(numbers: Vec<i32>) -> i32 {
    let handle = thread::spawn(move || numbers.iter().sum::<i32>());
    handle.join().unwrap()
}

fn main() {
    println!("{}", sum_in_thread(vec![1, 2, 3]));
}
`,
    },
    {
      type: 'text', key: 'channels', markdown: md(
        '## Passing messages with channels',
        '',
        'Threads often talk by sending values to each other instead of sharing memory. A **channel** has a sending end and a receiving end:',
        '',
        '```rust',
        'use std::sync::mpsc;',
        'use std::thread;',
        '',
        'let (tx, rx) = mpsc::channel();',
        'thread::spawn(move || {',
        '    for word in ["one", "two"] {',
        '        tx.send(word).unwrap();',
        '    }',
        '}); // `tx` is dropped when the thread ends',
        '',
        'for message in rx {',
        '    println!("{message}");',
        '}',
        '```',
        '',
        '`mpsc` stands for "multiple producer, single consumer": you can clone `tx` for more senders, but there is one receiver. `send` moves the value into the channel, so the sending thread no longer owns it.',
      ),
    },
    {
      type: 'fill', key: 'channel',
      prompt: 'Create a sender and a receiver: `let (tx, rx) = mpsc::{{blank}}();`',
      answers: [['channel']],
      explanation: '`mpsc::channel()` returns a `(Sender, Receiver)` pair. By convention they are named `tx` (transmit) and `rx` (receive).',
    },
    {
      type: 'mcq', key: 'loop-ends',
      prompt: 'When does the loop `for message in rx` stop?',
      options: [
        { text: 'When every sender has been dropped and the channel is empty', correct: true },
        { text: 'As soon as the channel is empty', correct: false },
        { text: 'Never: it waits for messages forever', correct: false },
      ],
      explanation: 'An empty channel only makes the loop wait for the next message. Once all senders are gone, no more messages can arrive, so the loop ends after the last one is received.',
    },
    {
      type: 'code', key: 'squares-channel',
      instructions: md(
        'Complete `squares_via_channel` so a spawned thread sends the square of each number in `nums` through a channel, and the calling thread collects them into a `Vec` in the order they were sent.',
        '',
        'Create the channel, move `nums` and `tx` into the thread, then gather the results with `rx.iter().collect()` or a `for` loop.',
      ),
      starter: `use std::sync::mpsc;
use std::thread;

fn squares_via_channel(nums: Vec<i32>) -> Vec<i32> {
    Vec::new()
}

fn main() {
    println!("{:?}", squares_via_channel(vec![1, 2, 3]));
}
`,
      tests: `#[test]
fn receives_every_square_in_order() {
    assert_eq!(squares_via_channel(vec![1, 2, 3, 4]), vec![1, 4, 9, 16]);
}

#[test]
fn nothing_sent_means_nothing_received() {
    assert_eq!(squares_via_channel(Vec::new()), Vec::<i32>::new());
}`,
      solution: `use std::sync::mpsc;
use std::thread;

fn squares_via_channel(nums: Vec<i32>) -> Vec<i32> {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        for n in nums {
            tx.send(n * n).unwrap();
        }
    });
    rx.iter().collect()
}

fn main() {
    println!("{:?}", squares_via_channel(vec![1, 2, 3]));
}
`,
    },
  ],
} satisfies Lesson;

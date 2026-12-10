import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'rc-refcell',
  title: 'Rc and RefCell',
  description: 'Share ownership of a value and change it through shared handles.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Normally every value has exactly one owner. Sometimes several parts of a program need to own the same data, and none of them knows which will finish last. **`Rc<T>`** (reference counted) allows that:',
        '',
        '```rust',
        'use std::rc::Rc;',
        '',
        'let a = Rc::new(String::from("shared"));',
        'let b = Rc::clone(&a); // a second owner; the string is not copied',
        'println!("{}", Rc::strong_count(&a)); // 2',
        '```',
        '',
        '`Rc::clone` only increases a counter. Each time an `Rc` is dropped the counter goes down, and when it reaches zero the value itself is dropped.',
        '',
        'An `Rc` gives out shared access only, so you cannot change the value through it. Because many owners could be reading at once, mutating would break the borrowing rules.',
      ),
    },
    {
      type: 'mcq', key: 'strong-count',
      prompt: 'After `let a = Rc::new(5); let b = Rc::clone(&a); { let c = Rc::clone(&a); }`, what is `Rc::strong_count(&a)`?',
      options: [
        { text: '2', correct: true },
        { text: '3', correct: false },
        { text: '1', correct: false },
      ],
      explanation: '`a`, `b`, and `c` brought the count to 3, but `c` was dropped at the end of its block, so 2 owners remain.',
    },
    {
      type: 'text', key: 'refcell', markdown: md(
        '## Changing shared data with RefCell',
        '',
        '**`RefCell<T>`** moves the borrowing rules from compile time to run time. You can call `borrow()` for shared access or `borrow_mut()` for mutable access, even through a shared reference:',
        '',
        '```rust',
        'use std::cell::RefCell;',
        '',
        'let cell = RefCell::new(vec![1, 2, 3]);',
        'cell.borrow_mut().push(4);',
        'println!("{:?}", cell.borrow()); // [1, 2, 3, 4]',
        '```',
        '',
        'The rules still apply: many readers or one writer. If you break them, for example by asking for two mutable borrows at once, the program panics instead of failing to compile.',
        '',
        'Combine the two to get data that has several owners and can still change: `Rc<RefCell<T>>`.',
      ),
    },
    {
      type: 'code', key: 'fix-rc-mutation', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0596]: cannot borrow data in an `Rc` as mutable**.',
        '',
        'Let the shared log change: make its type `Rc<RefCell<Vec<String>>>` in `record` and in `main`. Import `RefCell` with `use std::cell::RefCell;`, create the log with `Rc::new(RefCell::new(Vec::new()))`, and push through `log.borrow_mut()`.',
      ),
      starter: `use std::rc::Rc;

fn record(log: &Rc<Vec<String>>, entry: &str) {
    log.push(entry.to_string());
}

fn main() {
    let log = Rc::new(Vec::new());
    let other_owner = Rc::clone(&log);
    record(&log, "started");
    record(&other_owner, "finished");
    println!("{:?}", log);
}
`,
      tests: `#[test]
fn both_owners_write_to_the_same_log() {
    let log = std::rc::Rc::new(std::cell::RefCell::new(Vec::new()));
    let other_owner = std::rc::Rc::clone(&log);
    record(&log, "started");
    record(&other_owner, "finished");
    assert_eq!(*log.borrow(), vec!["started", "finished"]);
}`,
      solution: `use std::cell::RefCell;
use std::rc::Rc;

fn record(log: &Rc<RefCell<Vec<String>>>, entry: &str) {
    log.borrow_mut().push(entry.to_string());
}

fn main() {
    let log = Rc::new(RefCell::new(Vec::new()));
    let other_owner = Rc::clone(&log);
    record(&log, "started");
    record(&other_owner, "finished");
    println!("{:?}", log);
}
`,
    },
    {
      type: 'fill', key: 'borrow-mut',
      prompt: 'Add 4 to the vector inside a `RefCell`: `cell.{{blank}}().push(4);`',
      answers: [['borrow_mut']],
      explanation: '`borrow_mut()` returns a guard that gives mutable access until it is dropped, here at the end of the statement.',
    },
    {
      type: 'mcq', key: 'double-borrow',
      prompt: 'What happens if code calls `cell.borrow_mut()` while an earlier mutable borrow of the same `RefCell` is still alive?',
      options: [
        { text: 'The program panics at run time', correct: true },
        { text: 'The program does not compile', correct: false },
        { text: 'The second borrow waits until the first one ends', correct: false },
      ],
      explanation: '`RefCell` checks the borrowing rules while the program runs. Breaking them causes a panic with an "already borrowed" message. Waiting for access is what a `Mutex` does between threads.',
    },
    {
      type: 'code', key: 'shared-counter',
      instructions: md(
        'Several handles share one counter of type `Rc<RefCell<u32>>`.',
        '',
        'Complete `hit` so it adds 1 to the shared count, and `owners` so it returns how many `Rc` handles currently point at the counter (use `Rc::strong_count`).',
      ),
      starter: `use std::cell::RefCell;
use std::rc::Rc;

fn hit(counter: &Rc<RefCell<u32>>) {
}

fn owners(counter: &Rc<RefCell<u32>>) -> usize {
    0
}

fn main() {
    let counter = Rc::new(RefCell::new(0));
    let page_a = Rc::clone(&counter);
    hit(&page_a);
    hit(&counter);
    println!("{} hits, {} owners", counter.borrow(), owners(&counter));
}
`,
      tests: `#[test]
fn every_handle_adds_to_the_same_count() {
    let counter = Rc::new(RefCell::new(0));
    let page_a = Rc::clone(&counter);
    let page_b = Rc::clone(&counter);
    hit(&page_a);
    hit(&page_b);
    hit(&counter);
    assert_eq!(*counter.borrow(), 3);
}

#[test]
fn counts_the_owners() {
    let counter = Rc::new(RefCell::new(0));
    assert_eq!(owners(&counter), 1);
    let handle = Rc::clone(&counter);
    assert_eq!(owners(&handle), 2);
    drop(handle);
    assert_eq!(owners(&counter), 1);
}`,
      solution: `use std::cell::RefCell;
use std::rc::Rc;

fn hit(counter: &Rc<RefCell<u32>>) {
    *counter.borrow_mut() += 1;
}

fn owners(counter: &Rc<RefCell<u32>>) -> usize {
    Rc::strong_count(counter)
}

fn main() {
    let counter = Rc::new(RefCell::new(0));
    let page_a = Rc::clone(&counter);
    hit(&page_a);
    hit(&counter);
    println!("{} hits, {} owners", counter.borrow(), owners(&counter));
}
`,
    },
  ],
} satisfies Lesson;

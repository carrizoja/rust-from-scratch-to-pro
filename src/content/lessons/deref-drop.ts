import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'deref-drop',
  title: 'Deref and Drop',
  description: 'Build your own smart pointer and run code when a value goes away.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        '`Box`, `Rc` and `String` all behave like pointers: you can use `*` on them and call methods of the value inside. That comes from the `Deref` trait in `std::ops`, and you can implement it too:',
        '',
        '```rust',
        'use std::ops::Deref;',
        '',
        'struct Wrapper<T>(T);',
        '',
        'impl<T> Deref for Wrapper<T> {',
        '    type Target = T;',
        '',
        '    fn deref(&self) -> &T {',
        '        &self.0',
        '    }',
        '}',
        '',
        'let w = Wrapper(5);',
        'assert_eq!(*w, 5); // *w means *(w.deref())',
        '```',
        '',
        '`Deref` also enables **deref coercion**. When you pass a reference whose type does not match, the compiler calls `deref` as many times as needed to make it fit. A `&Wrapper<String>` becomes a `&String`, and a `&String` becomes a `&str`:',
        '',
        '```rust',
        'fn greet(name: &str) -> String { format!("Hello, {name}!") }',
        '',
        'let name = Wrapper(String::from("Ana"));',
        'greet(&name); // &Wrapper<String> -> &String -> &str',
        '```',
        '',
        'The same rule lets you call `String` methods such as `len()` directly on a `Wrapper<String>`.',
      ),
    },
    {
      type: 'mcq', key: 'coercion',
      prompt: 'With the code above, why does `greet(&name)` compile even though `greet` expects a `&str`?',
      options: [
        { text: 'The compiler applies `deref` twice: `&Wrapper<String>` to `&String`, then `&String` to `&str`.', correct: true },
        { text: '`Wrapper` converts itself to text automatically because it holds a `String`.', correct: false },
        { text: 'Every reference can be passed where a `&str` is expected.', correct: false },
      ],
      explanation: 'Deref coercion follows `Deref` implementations step by step. `Wrapper<String>` derefs to `String`, and the standard library implements `Deref<Target = str>` for `String`. A `&i32` could never become a `&str`, because no chain of `Deref` implementations leads there.',
    },
    {
      type: 'code', key: 'fix-missing-deref', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0614]: type `Wrapper<{integer}>` cannot be dereferenced**.',
        '',
        'Implement `std::ops::Deref` for `Wrapper<T>` so that `*w` gives the value inside.',
      ),
      starter: `struct Wrapper<T>(T);

fn main() {
    let w = Wrapper(5);
    println!("{}", *w + 1);
}
`,
      tests: `#[test]
fn star_reaches_the_inner_value() {
    let w = Wrapper(5);
    assert_eq!(*w + 1, 6);
}

#[test]
fn methods_of_the_inner_value_work() {
    let w = Wrapper(String::from("hello"));
    assert_eq!(w.len(), 5);
    assert!(w.starts_with("he"));
}`,
      solution: `use std::ops::Deref;

struct Wrapper<T>(T);

impl<T> Deref for Wrapper<T> {
    type Target = T;

    fn deref(&self) -> &T {
        &self.0
    }
}

fn main() {
    let w = Wrapper(5);
    println!("{}", *w + 1);
}
`,
    },
    {
      type: 'fill', key: 'drop-method',
      prompt: 'The Drop trait has a single method, written as fn {{blank}} (&mut self) inside the implementation.',
      answers: [['drop']],
      explanation: '`Drop` has one method, `drop(&mut self)`. Rust calls it for you when the value goes out of scope.',
    },
    {
      type: 'text', key: 'drop', markdown: md(
        '## Running code at the end with Drop',
        '',
        'When a value goes out of scope, Rust frees its memory. If the type implements `Drop`, Rust calls its `drop` method first. That is how `File` closes itself, how `MutexGuard` unlocks the mutex, and how `Rc` lowers its count:',
        '',
        '```rust',
        'struct Noisy(&\'static str);',
        '',
        'impl Drop for Noisy {',
        '    fn drop(&mut self) {',
        '        println!("dropping {}", self.0);',
        '    }',
        '}',
        '',
        'fn main() {',
        '    let a = Noisy("a");',
        '    let b = Noisy("b");',
        '    println!("end of main");',
        '}',
        '```',
        '',
        'Local variables are dropped in **reverse** order of creation, so this prints `end of main`, then `dropping b`, then `dropping a`. The last value created may depend on earlier ones, so it is cleaned up first.',
        '',
        'You may not call `a.drop()` yourself: Rust would call it again at the end of the scope (error E0040). To clean up early, pass the value to `drop(a)`. That function takes ownership, so the value ends right there and nothing can use it afterwards.',
      ),
    },
    {
      type: 'mcq', key: 'early-drop',
      prompt: 'In `main` above, a line `drop(a);` is added right after `let b = Noisy("b");`. What is printed?',
      options: [
        { text: '`dropping a`, `end of main`, `dropping b`', correct: true },
        { text: '`end of main`, `dropping b`, `dropping a`', correct: false },
        { text: '`dropping a`, `end of main`, `dropping b`, `dropping a`', correct: false },
      ],
      explanation: '`drop(a)` moves `a` into the function, which ends it immediately and runs its `Drop` code. Rust knows `a` was moved, so it does not drop it a second time at the end of `main`.',
    },
    {
      type: 'code', key: 'release-guard',
      instructions: md(
        'A `Guard` holds a shared log. Complete its `Drop` implementation so that when a guard ends, it pushes `"released <name>"` onto the log. For example, a guard named `db` adds `"released db"`.',
        '',
        'The tests check both the message and the order in which guards are released.',
      ),
      starter: `use std::cell::RefCell;
use std::rc::Rc;

struct Guard {
    name: String,
    log: Rc<RefCell<Vec<String>>>,
}

impl Drop for Guard {
    fn drop(&mut self) {
    }
}

fn main() {
    let log = Rc::new(RefCell::new(Vec::new()));
    {
        let _db = Guard { name: String::from("db"), log: Rc::clone(&log) };
        let _cache = Guard { name: String::from("cache"), log: Rc::clone(&log) };
    }
    println!("{:?}", log.borrow());
}
`,
      tests: `fn guard(name: &str, log: &Rc<RefCell<Vec<String>>>) -> Guard {
    Guard { name: name.to_string(), log: Rc::clone(log) }
}

#[test]
fn releases_in_reverse_order() {
    let log = Rc::new(RefCell::new(Vec::new()));
    {
        let _db = guard("db", &log);
        let _cache = guard("cache", &log);
    }
    assert_eq!(*log.borrow(), vec!["released cache", "released db"]);
}

#[test]
fn early_drop_releases_first() {
    let log = Rc::new(RefCell::new(Vec::new()));
    {
        let db = guard("db", &log);
        let _cache = guard("cache", &log);
        drop(db);
        assert_eq!(*log.borrow(), vec!["released db"]);
    }
    assert_eq!(*log.borrow(), vec!["released db", "released cache"]);
}`,
      solution: `use std::cell::RefCell;
use std::rc::Rc;

struct Guard {
    name: String,
    log: Rc<RefCell<Vec<String>>>,
}

impl Drop for Guard {
    fn drop(&mut self) {
        self.log.borrow_mut().push(format!("released {}", self.name));
    }
}

fn main() {
    let log = Rc::new(RefCell::new(Vec::new()));
    {
        let _db = Guard { name: String::from("db"), log: Rc::clone(&log) };
        let _cache = Guard { name: String::from("cache"), log: Rc::clone(&log) };
    }
    println!("{:?}", log.borrow());
}
`,
    },
  ],
} satisfies Lesson;

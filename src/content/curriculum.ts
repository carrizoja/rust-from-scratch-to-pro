import type { Curriculum } from '../domain/types.ts';

const lesson = (id: string, title: string, description: string) => ({ id, title, description });

export default [
  {
    id: 'beginner', title: 'Beginner', description: 'Read and write small Rust programs.',
    lessons: [
      lesson('hello-cargo-rust', 'Hello Cargo & Rust', 'Meet Cargo and write your first Rust program.'),
      lesson('variables-mutability', 'Variables & mutability', 'Bind names and choose when values can change.'),
      lesson('scalar-compound-types', 'Scalar & compound types', 'Work with numbers, booleans, tuples, and arrays.'),
      lesson('functions-expressions', 'Functions & expressions', 'Break programs into functions that return values.'),
      lesson('control-flow', 'Control flow', 'Use conditionals and loops to direct execution.'),
      lesson('string-basics', 'String basics', 'Distinguish owned strings from string literals.'),
    ],
  },
  {
    id: 'core', title: 'Core', description: 'Model data and reason about ownership.',
    lessons: [
      lesson('ownership-moves', 'Ownership & moves', 'Track who owns a value after a move.'),
      lesson('borrowing-references', 'Borrowing & references', 'Access values through shared and mutable references.'),
      lesson('slices', 'Slices', 'Borrow a contiguous portion of a collection.'),
      lesson('structs-methods', 'Structs & methods', 'Group related data and put behavior beside it.'),
      lesson('enums-option', 'Enums & Option', 'Represent alternatives and optional values.'),
      lesson('match-if-let', 'match & if let', 'Handle alternatives using pattern matching.'),
    ],
  },
  {
    id: 'intermediate', title: 'Intermediate', description: 'Store data in collections, handle errors, and write code that works for many types.',
    lessons: [
      lesson('vectors', 'Vectors', 'Keep a growable list of values in a Vec.'),
      lesson('strings-in-depth', 'Strings in depth', 'Build, slice, and iterate over UTF-8 text.'),
      lesson('hash-maps', 'Hash maps', 'Look up values by key with HashMap.'),
      lesson('error-handling', 'Error handling with Result', 'Return errors as values and pass them on with ?.'),
      lesson('generics', 'Generics', 'Write one function or type that works for many types.'),
      lesson('traits', 'Traits', 'Describe shared behavior and require it with trait bounds.'),
    ],
  },
  {
    id: 'idiomatic', title: 'Idiomatic Rust', description: 'Reason about how long references live, pass behavior as closures, chain iterators, and organize code into modules.',
    lessons: [
      lesson('lifetimes', 'Lifetimes', 'Tell the compiler how long references stay valid.'),
      lesson('closures', 'Closures', 'Write small anonymous functions that capture their surroundings.'),
      lesson('iterators', 'Iterators', 'Transform sequences step by step with map, filter, and collect.'),
      lesson('modules', 'Modules', 'Organize code into modules and choose what is public.'),
    ],
  },
  {
    id: 'advanced', title: 'Advanced', description: 'Manage data with smart pointers and run code on many threads safely.',
    lessons: [
      lesson('box', 'Box and the heap', 'Put a value on the heap and own it through a pointer.'),
      lesson('rc-refcell', 'Rc and RefCell', 'Share ownership of a value and change it through shared handles.'),
      lesson('threads', 'Threads and channels', 'Run code at the same time and pass messages between threads.'),
      lesson('shared-state', 'Shared state with Arc and Mutex', 'Let several threads read and change the same data safely.'),
    ],
  },
  {
    id: 'expert', title: 'Expert', description: 'Match complex data with patterns, write macros, and run asynchronous code.',
    lessons: [
      lesson('patterns', 'Advanced patterns', 'Destructure data and match it with guards, ranges, and bindings.'),
      lesson('macros', 'Declarative macros', 'Write macros that generate code with macro_rules!.'),
      lesson('async-await', 'Async and await', 'Write functions that wait without blocking a thread.'),
      lesson('async-tasks', 'Running futures concurrently', 'Wait for several futures at once with join! and spawned tasks.'),
    ],
  },
  {
    id: 'traits-in-depth', title: 'Traits in depth', description: 'Use the traits behind iterators and operators, build smart pointers, and step outside the borrow checker safely.',
    lessons: [
      lesson('associated-types', 'Associated types', 'Let a trait name a type that each implementation chooses.'),
      lesson('operator-overloading', 'Operator overloading', 'Make +, -, * and friends work on your own types.'),
      lesson('deref-drop', 'Deref and Drop', 'Build your own smart pointer and run code when a value goes away.'),
      lesson('unsafe-rust', 'Unsafe Rust', 'Use raw pointers inside unsafe blocks and wrap them in safe functions.'),
    ],
  },
  {
    id: 'capstone', title: 'Capstone', description: 'Leave the browser and build a task tracker you can put on GitHub.',
    lessons: [
      lesson('leave-the-browser', 'Leave the browser', 'Install Rust, start a Cargo project and make your first commit.'),
      lesson('model-and-commands', 'Model and commands', 'Describe tasks with structs and enums, and turn arguments into commands.'),
      lesson('save-to-disk', 'Save to disk', 'Store tasks in a file and grow a custom error type that works with ?.'),
      lesson('organize-and-test', 'Organize and test', 'Split the project into modules and test it from the outside.'),
      lesson('ship-it', 'Ship it', 'Polish the project, publish it on GitHub and make it your own.'),
    ],
  },
] satisfies Curriculum;

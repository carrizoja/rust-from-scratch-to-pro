const lesson = (id, title, description) => ({ id, title, description });
const planned = (id, title, description) => ({ ...lesson(id, title, description), planned: true });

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
      planned('strings-in-depth', 'Strings in depth', 'Build, slice, and iterate over UTF-8 text.'),
      planned('hash-maps', 'Hash maps', 'Look up values by key with HashMap.'),
      planned('error-handling', 'Error handling with Result', 'Return errors as values and pass them on with ?.'),
      planned('generics', 'Generics', 'Write one function or type that works for many types.'),
      planned('traits', 'Traits', 'Describe shared behavior and require it with trait bounds.'),
    ],
  },
];

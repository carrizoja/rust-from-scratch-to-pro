const lesson = (id, title, description, planned = true) => ({ id, title, description, planned });

export default [
  {
    id: 'beginner', title: 'Beginner', description: 'Read and write small Rust programs.',
    lessons: [
      lesson('hello-cargo-rust', 'Hello Cargo & Rust', 'Meet Cargo and write your first Rust program.', false),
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
];

export default {
  id: 'hello-cargo-rust',
  title: 'Hello Cargo & Rust',
  description: 'Meet Cargo and write your first Rust program.',
  blocks: [
    { type: 'text', key: 'intro', markdown: '**Cargo** builds and runs Rust projects.\n\nCreate one with `cargo new hello`, then run it:\n\n```sh\ncargo run\n```' },
    { type: 'diagram', key: 'build-flow', diagramId: 'cargo-run-flow',
      caption: 'Cargo compiles src/main.rs into an executable under target/debug.' },
    { type: 'mcq', key: 'cargo-new', prompt: 'Which command creates a new Cargo project?',
      options: [{ text: '`cargo new`', correct: true }, { text: '`cargo init --run`', correct: false }, { text: '`rustc new`', correct: false }],
      explanation: '`cargo new <name>` creates a directory with Cargo.toml and src/main.rs.' },
    { type: 'fill', key: 'cargo-run', prompt: 'Build and run your program with cargo {{blank}}.',
      answers: [['run']], explanation: 'cargo run builds the program if needed, then executes it.' },
    { type: 'code', key: 'greeting', instructions: 'Return "Hello, Rust!" from greeting.',
      starter: 'fn greeting() -> &\'static str { "" }\nfn main() {}',
      tests: '#[test]\nfn greets_rust() { assert_eq!(greeting(), "Hello, Rust!"); }',
      solution: 'fn greeting() -> &\'static str { "Hello, Rust!" }\nfn main() {}' },
  ],
};

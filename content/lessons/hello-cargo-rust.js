export default {
  id: 'hello-cargo-rust',
  title: 'Hello Cargo & Rust',
  description: 'Meet Cargo and write your first Rust program.',
  blocks: [
    { type: 'text', key: 'intro', markdown: 'Cargo builds and runs Rust projects.' },
    { type: 'fill', key: 'cargo-run', prompt: 'Build and run your program with cargo {{blank}}.',
      answers: [['run']], explanation: 'cargo run builds the program if needed, then executes it.' },
    { type: 'code', key: 'greeting', instructions: 'Return "Hello, Rust!" from greeting.',
      starter: 'fn greeting() -> &\'static str { "" }\nfn main() {}',
      tests: '#[test]\nfn greets_rust() { assert_eq!(greeting(), "Hello, Rust!"); }',
      solution: 'fn greeting() -> &\'static str { "Hello, Rust!" }\nfn main() {}' },
  ],
};

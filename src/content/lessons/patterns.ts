import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'patterns',
  title: 'Advanced patterns',
  description: 'Destructure data and match it with guards, ranges, and bindings.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'Patterns do much more than match enum variants. They can take apart structs, tuples, and nested data in one step, which is called **destructuring**:',
        '',
        '```rust',
        'struct Point { x: i32, y: i32 }',
        '',
        'let p = Point { x: 3, y: -1 };',
        'let Point { x, y } = p; // now x is 3 and y is -1',
        '',
        'let (first, .., last) = (1, 2, 3, 4); // `..` skips the middle',
        '```',
        '',
        'Inside `match`, you can combine several alternatives with `|` and match a whole range of values with `..=`:',
        '',
        '```rust',
        'let size = match n {',
        '    0 => "none",',
        '    1 | 2 => "small",',
        '    3..=9 => "medium",',
        '    _ => "large",',
        '};',
        '```',
        '',
        'The compiler checks that a `match` covers every possible value. If one case is missing, it refuses to compile and names the case.',
      ),
    },
    {
      type: 'mcq', key: 'range-match',
      prompt: 'With the `match` above, what is `size` when `n` is 9?',
      options: [
        { text: '"medium"', correct: true },
        { text: '"large"', correct: false },
        { text: '"small"', correct: false },
      ],
      explanation: '`3..=9` is an inclusive range, so it includes 9. `3..9` would stop at 8, but exclusive ranges in patterns are newer and less common.',
    },
    {
      type: 'code', key: 'fix-non-exhaustive', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0004]: non-exhaustive patterns: `&Command::Quit` not covered**.',
        '',
        'Add an arm for `Command::Quit` that returns `String::from("quit")`.',
      ),
      starter: `enum Command {
    Move { x: i32, y: i32 },
    Say(String),
    Quit,
}

fn describe(cmd: &Command) -> String {
    match cmd {
        Command::Move { x, y } => format!("move to {x},{y}"),
        Command::Say(text) => format!("say {text}"),
    }
}

fn main() {
    println!("{}", describe(&Command::Move { x: 1, y: 2 }));
}
`,
      tests: `#[test]
fn describes_every_command() {
    assert_eq!(describe(&Command::Move { x: 1, y: 2 }), "move to 1,2");
    assert_eq!(describe(&Command::Say(String::from("hi"))), "say hi");
    assert_eq!(describe(&Command::Quit), "quit");
}`,
      solution: `enum Command {
    Move { x: i32, y: i32 },
    Say(String),
    Quit,
}

fn describe(cmd: &Command) -> String {
    match cmd {
        Command::Move { x, y } => format!("move to {x},{y}"),
        Command::Say(text) => format!("say {text}"),
        Command::Quit => String::from("quit"),
    }
}

fn main() {
    println!("{}", describe(&Command::Move { x: 1, y: 2 }));
}
`,
    },
    {
      type: 'fill', key: 'ignore-rest',
      prompt: 'Bind only `x` and ignore every other field: `let Point { x, {{blank}} } = p;`',
      answers: [['..']],
      explanation: '`..` in a struct pattern means "and the remaining fields, whatever they are". It also works in tuples, as in `(first, .., last)`.',
    },
    {
      type: 'text', key: 'guards', markdown: md(
        '## Guards and bindings',
        '',
        'A **match guard** is an extra `if` condition after a pattern. The arm only matches when the pattern fits and the condition is true:',
        '',
        '```rust',
        'match reading {',
        '    Some(t) if t < 0 => println!("freezing: {t}"),',
        '    Some(t) => println!("{t} degrees"),',
        '    None => println!("no reading"),',
        '}',
        '```',
        '',
        'The `@` operator tests a value against a pattern and keeps it in a variable at the same time:',
        '',
        '```rust',
        'match id {',
        '    small @ 1..=99 => println!("short id {small}"),',
        '    other => println!("long id {other}"),',
        '}',
        '```',
        '',
        'Finally, `let ... else` handles the common "match or leave" case. If the pattern does not match, the `else` block must leave the function, for example with `return`:',
        '',
        '```rust',
        'let Some(name) = maybe_name else {',
        '    return String::from("anonymous");',
        '};',
        '```',
      ),
    },
    {
      type: 'mcq', key: 'at-binding',
      prompt: 'In the arm `n @ 10..=19 => ...`, what does `n` hold when the matched value is 15?',
      options: [
        { text: '15', correct: true },
        { text: 'The range `10..=19`', correct: false },
        { text: '`true`, the result of the range check', correct: false },
      ],
      explanation: '`@` binds the value being matched, here 15, after checking that it falls in the range. Without `@`, the arm would know the value is in range but would have no name for it.',
    },
    {
      type: 'code', key: 'classify-point',
      instructions: md(
        'Complete `classify` so it describes a point `(x, y)`:',
        '',
        '- `(0, 0)` is `"origin"`.',
        '- A point with `y` equal to 0 is `"x axis"`, and one with `x` equal to 0 is `"y axis"`.',
        '- A point whose `x` and `y` are equal is `"diagonal"`; use a match guard.',
        '- Anything else is `"elsewhere"`.',
      ),
      starter: `fn classify(point: (i32, i32)) -> &'static str {
    "elsewhere"
}

fn main() {
    println!("{}", classify((2, 2)));
}
`,
      tests: `#[test]
fn recognizes_the_origin() {
    assert_eq!(classify((0, 0)), "origin");
}

#[test]
fn recognizes_the_axes() {
    assert_eq!(classify((5, 0)), "x axis");
    assert_eq!(classify((0, -3)), "y axis");
}

#[test]
fn recognizes_the_diagonal() {
    assert_eq!(classify((2, 2)), "diagonal");
    assert_eq!(classify((-4, -4)), "diagonal");
}

#[test]
fn everything_else_is_elsewhere() {
    assert_eq!(classify((1, 2)), "elsewhere");
}`,
      solution: `fn classify(point: (i32, i32)) -> &'static str {
    match point {
        (0, 0) => "origin",
        (_, 0) => "x axis",
        (0, _) => "y axis",
        (x, y) if x == y => "diagonal",
        _ => "elsewhere",
    }
}

fn main() {
    println!("{}", classify((2, 2)));
}
`,
    },
  ],
} satisfies Lesson;

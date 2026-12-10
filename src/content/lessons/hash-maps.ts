import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'hash-maps',
  title: 'Hash maps',
  description: 'Look up values by key with HashMap.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'A vector finds values by position. A **hash map**, `HashMap<K, V>`, finds them by a **key** of your choosing: a name, an id, a word. Every key appears at most once, and each one maps to one value.',
        '',
        '`HashMap` is in the standard library but not imported by default, so bring it in with `use`:',
        '',
        '```rust',
        'use std::collections::HashMap;',
        '',
        'let mut ages: HashMap<String, u32> = HashMap::new();',
        'ages.insert(String::from("Ada"), 36);',
        'ages.insert(String::from("Linus"), 21);',
        'ages.insert(String::from("Ada"), 37); // same key: replaces 36',
        '',
        'let age: Option<&u32> = ages.get("Ada"); // Some(&37)',
        '```',
        '',
        '`get` returns an `Option`, because the key might not be there. A map does not keep any order: looping over it can visit the entries in any order.',
      ),
    },
    {
      type: 'code', key: 'fix-missing-use', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0425]: cannot find type `HashMap` in this scope**.',
        '',
        'Fix it so `capitals` returns a map from each country to its capital.',
      ),
      starter: `fn capitals() -> HashMap<String, String> {
    let mut map = HashMap::new();
    map.insert(String::from("France"), String::from("Paris"));
    map.insert(String::from("Japan"), String::from("Tokyo"));
    map
}

fn main() {
    println!("{:?}", capitals().get("Japan"));
}
`,
      tests: `#[test]
fn maps_each_country_to_its_capital() {
    let map = capitals();
    assert_eq!(map.get("France").map(String::as_str), Some("Paris"));
    assert_eq!(map.get("Japan").map(String::as_str), Some("Tokyo"));
    assert_eq!(map.len(), 2);
}`,
      solution: `use std::collections::HashMap;

fn capitals() -> HashMap<String, String> {
    let mut map = HashMap::new();
    map.insert(String::from("France"), String::from("Paris"));
    map.insert(String::from("Japan"), String::from("Tokyo"));
    map
}

fn main() {
    println!("{:?}", capitals().get("Japan"));
}
`,
    },
    {
      type: 'mcq', key: 'insert-twice',
      prompt: 'A map runs `scores.insert("blue", 10);` and then `scores.insert("blue", 25);`. What does `scores.get("blue")` return?',
      options: [
        { text: '`Some(&25)`: the second insert replaces the value', correct: true },
        { text: '`Some(&10)`: the first value for a key is kept', correct: false },
        { text: '`Some(&35)`: values for the same key are added together', correct: false },
      ],
      explanation: 'A key holds one value. Inserting an existing key overwrites its value (and `insert` returns the old one as `Some(10)`).',
    },
    {
      type: 'code', key: 'stock-level',
      instructions: md(
        'Complete `stock` so it returns how many of `item` are in `inventory`, or 0 when the item is not listed.',
        '',
        '`get` gives an `Option<&u32>`. Handle both cases with `match`, or use `.copied().unwrap_or(0)`, which turns the `Option<&u32>` into an `Option<u32>` and then supplies 0 for `None`.',
      ),
      starter: `use std::collections::HashMap;

fn stock(inventory: &HashMap<String, u32>, item: &str) -> u32 {
    0
}

fn main() {
    let inventory = HashMap::from([(String::from("apples"), 12)]);
    println!("{}", stock(&inventory, "apples"));
}
`,
      tests: `fn sample() -> HashMap<String, u32> {
    HashMap::from([(String::from("apples"), 12), (String::from("pears"), 0)])
}

#[test]
fn returns_the_listed_amount() {
    assert_eq!(stock(&sample(), "apples"), 12);
}

#[test]
fn returns_zero_for_an_item_listed_at_zero() {
    assert_eq!(stock(&sample(), "pears"), 0);
}

#[test]
fn returns_zero_for_a_missing_item() {
    assert_eq!(stock(&sample(), "plums"), 0);
}`,
      solution: `use std::collections::HashMap;

fn stock(inventory: &HashMap<String, u32>, item: &str) -> u32 {
    inventory.get(item).copied().unwrap_or(0)
}

fn main() {
    let inventory = HashMap::from([(String::from("apples"), 12)]);
    println!("{}", stock(&inventory, "apples"));
}
`,
    },
    {
      type: 'text', key: 'entry', markdown: md(
        '## Updating a value with entry',
        '',
        'A common job is "add to the value for this key, starting from zero if it is new". The `entry` API does it in one line. `or_insert(0)` inserts 0 when the key is missing, then returns a mutable reference to the value either way:',
        '',
        '```rust',
        'let mut counts: HashMap<char, u32> = HashMap::new();',
        'for c in "banana".chars() {',
        '    *counts.entry(c).or_insert(0) += 1;',
        '}',
        '// counts: a => 3, n => 2, b => 1',
        '```',
        '',
        'The `*` reaches through the reference to change the number stored in the map.',
      ),
    },
    {
      type: 'fill', key: 'or-insert',
      prompt: 'To add 1 to the count for `word`, starting at 0 for a new word, write `*counts.entry(word).{{blank}}(0) += 1;`.',
      answers: [['or_insert']],
      explanation: '`or_insert(0)` puts 0 in the map if `word` is new, and returns `&mut` to the stored count, which `*... += 1` then increases.',
    },
    {
      type: 'code', key: 'word-counts',
      instructions: md(
        'Complete `word_counts` so it returns how many times each word appears in `text`.',
        '',
        'Split the text with `split_whitespace`. Words are case-sensitive, so `"Rust"` and `"rust"` are different words. Each key is an owned `String`: `word.to_string()` makes one from a `&str`.',
      ),
      starter: `use std::collections::HashMap;

fn word_counts(text: &str) -> HashMap<String, u32> {
    HashMap::new()
}

fn main() {
    println!("{:?}", word_counts("the cat and the hat"));
}
`,
      tests: `#[test]
fn counts_repeated_words() {
    let counts = word_counts("the cat and the hat");
    assert_eq!(counts.get("the"), Some(&2));
    assert_eq!(counts.get("cat"), Some(&1));
    assert_eq!(counts.len(), 4);
}

#[test]
fn treats_case_as_different() {
    let counts = word_counts("Rust rust rust");
    assert_eq!(counts.get("Rust"), Some(&1));
    assert_eq!(counts.get("rust"), Some(&2));
}

#[test]
fn returns_an_empty_map_for_blank_text() {
    assert!(word_counts("  ").is_empty());
}`,
      solution: `use std::collections::HashMap;

fn word_counts(text: &str) -> HashMap<String, u32> {
    let mut counts = HashMap::new();
    for word in text.split_whitespace() {
        *counts.entry(word.to_string()).or_insert(0) += 1;
    }
    counts
}

fn main() {
    println!("{:?}", word_counts("the cat and the hat"));
}
`,
    },
  ],
} satisfies Lesson;

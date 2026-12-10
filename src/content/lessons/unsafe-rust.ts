import type { Lesson } from '../../domain/types.ts';

const md = (...lines: string[]): string => lines.join('\n');

export default {
  id: 'unsafe-rust',
  title: 'Unsafe Rust',
  description: 'Use raw pointers inside unsafe blocks and wrap them in safe functions.',
  blocks: [
    {
      type: 'text', key: 'intro', markdown: md(
        'The compiler rejects any program it cannot prove memory safe. Some correct programs are impossible for it to check, though, such as code that talks to the hardware or calls a C library. For those cases Rust has `unsafe` blocks.',
        '',
        'Inside an `unsafe` block you may do a few extra things. The most common is **dereferencing a raw pointer**. Raw pointers, written `*const T` and `*mut T`, are like references but come with no guarantees: they may be null, dangling, or aliased.',
        '',
        '```rust',
        'let mut value = 10;',
        'let ptr = &mut value as *mut i32; // creating a raw pointer is safe',
        '',
        'unsafe {',
        '    *ptr += 5; // reading or writing through it is not',
        '}',
        'assert_eq!(value, 15);',
        '```',
        '',
        '`unsafe` does **not** switch off the borrow checker or any other check. It only unlocks those few extra operations. In exchange, you promise that what they do is valid. If the promise is false, the program has undefined behavior: it may crash, or quietly corrupt data.',
        '',
        'The other extra operations are calling an `unsafe fn`, using a mutable `static`, implementing an `unsafe trait`, and accessing fields of a `union`.',
      ),
    },
    {
      type: 'mcq', key: 'what-needs-unsafe',
      prompt: 'Which of these lines needs an `unsafe` block?',
      options: [
        { text: '`let n = *ptr;` where `ptr` is a `*const i32`', correct: true },
        { text: '`let ptr = &n as *const i32;`', correct: false },
        { text: '`let r = &mut n;` while no other reference to `n` exists', correct: false },
      ],
      explanation: 'Creating a raw pointer is harmless: nothing reads memory yet. Dereferencing one reads memory the compiler cannot vouch for, so it must be inside `unsafe`. A normal `&mut` reference is checked by the borrow checker and never needs `unsafe`.',
    },
    {
      type: 'code', key: 'fix-raw-deref', kind: 'fix-error',
      instructions: md(
        'This program does not compile. The compiler reports **error[E0133]: dereference of raw pointer is unsafe and requires unsafe function or block**.',
        '',
        'Wrap the dereference in an `unsafe` block. The pointer comes from a valid `&mut i32`, so the promise holds.',
      ),
      starter: `fn add_five(value: &mut i32) {
    let ptr = value as *mut i32;
    *ptr += 5;
}

fn main() {
    let mut n = 10;
    add_five(&mut n);
    println!("{n}");
}
`,
      tests: `#[test]
fn adds_five_through_the_pointer() {
    let mut n = 10;
    add_five(&mut n);
    assert_eq!(n, 15);
}

#[test]
fn works_with_negative_numbers() {
    let mut n = -7;
    add_five(&mut n);
    assert_eq!(n, -2);
}`,
      solution: `fn add_five(value: &mut i32) {
    let ptr = value as *mut i32;
    unsafe {
        *ptr += 5;
    }
}

fn main() {
    let mut n = 10;
    add_five(&mut n);
    println!("{n}");
}
`,
    },
    {
      type: 'fill', key: 'mut-pointer',
      prompt: 'A raw pointer you can write through, pointing to an i32, has the type * {{blank}} i32.',
      answers: [['mut']],
      explanation: '`*mut i32` allows writing through the pointer, and `*const i32` only allows reading. You get one from a reference with `as`, for example `&mut x as *mut i32`.',
    },
    {
      type: 'text', key: 'safe-abstractions', markdown: md(
        '## Safe functions with unsafe inside',
        '',
        'Unsafe code is best kept small and hidden behind a safe function. The function checks everything the unsafe part relies on, so **no** caller can misuse it.',
        '',
        'The standard library does this all the time. Here is a simplified `split_at_mut`. The borrow checker cannot see that the two halves do not overlap, but the function can check it:',
        '',
        '```rust',
        'fn split_at_mut(values: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {',
        '    let len = values.len();',
        '    assert!(mid <= len);',
        '    let ptr = values.as_mut_ptr();',
        '    // SAFETY: mid <= len, so both halves are in bounds and do not overlap.',
        '    unsafe {',
        '        (',
        '            std::slice::from_raw_parts_mut(ptr, mid),',
        '            std::slice::from_raw_parts_mut(ptr.add(mid), len - mid),',
        '        )',
        '    }',
        '}',
        '```',
        '',
        'The `assert!` is what makes the function safe. Without it, a caller could pass a `mid` past the end and read memory outside the slice. By convention, a `// SAFETY:` comment states why the promise holds.',
        '',
        'An `unsafe fn` is the opposite: it says "the caller must check something before calling me", and every call site needs its own `unsafe` block. Reach for `unsafe` only when no safe API does the job, and keep each block as small as you can.',
      ),
    },
    {
      type: 'mcq', key: 'why-safe',
      prompt: 'Why can `split_at_mut` above be a normal, safe function even though it contains `unsafe` code?',
      options: [
        { text: 'It checks `mid <= len` before the unsafe part, so no input from safe code can make it read outside the slice or overlap the halves.', correct: true },
        { text: 'Because the `unsafe` block turns off the borrow checker only inside the function.', correct: false },
        { text: 'Because slices always have at least one element.', correct: false },
      ],
      explanation: 'A safe function must be correct for **every** input safe code can give it. The `assert!` rejects the only bad input, an out-of-range `mid`, before any raw pointer is used. `unsafe` never turns off the borrow checker.',
    },
    {
      type: 'code', key: 'first-last-mut',
      instructions: md(
        'Complete `first_last_mut`. It returns mutable references to the first and last elements of a slice, so callers can change both at once:',
        '',
        '- If the slice has fewer than 2 elements, return `None`, because the first and last elements would not be two different elements.',
        '- Otherwise use `as_mut_ptr()` and `add(len - 1)` to reach both elements inside an `unsafe` block, and write a `// SAFETY:` comment saying why it is valid.',
        '',
        'The standard library can solve this without `unsafe`, with `split_first_mut`. Here the point is to practice writing a safe wrapper by hand.',
      ),
      starter: `fn first_last_mut(values: &mut [i32]) -> Option<(&mut i32, &mut i32)> {
    None
}

fn main() {
    let mut numbers = [1, 2, 3, 4];
    if let Some((first, last)) = first_last_mut(&mut numbers) {
        std::mem::swap(first, last);
    }
    println!("{numbers:?}");
}
`,
      tests: `#[test]
fn swaps_the_ends() {
    let mut numbers = [1, 2, 3, 4];
    let (first, last) = first_last_mut(&mut numbers).unwrap();
    std::mem::swap(first, last);
    assert_eq!(numbers, [4, 2, 3, 1]);
}

#[test]
fn changes_both_ends_of_a_pair() {
    let mut pair = [10, 20];
    let (first, last) = first_last_mut(&mut pair).unwrap();
    *first += 1;
    *last += 2;
    assert_eq!(pair, [11, 22]);
}

#[test]
fn short_slices_give_none() {
    assert!(first_last_mut(&mut []).is_none());
    assert!(first_last_mut(&mut [7]).is_none());
}`,
      solution: `fn first_last_mut(values: &mut [i32]) -> Option<(&mut i32, &mut i32)> {
    let len = values.len();
    if len < 2 {
        return None;
    }
    let ptr = values.as_mut_ptr();
    // SAFETY: len >= 2, so index 0 and index len - 1 are two different
    // elements inside the slice, and the references cannot overlap.
    unsafe { Some((&mut *ptr, &mut *ptr.add(len - 1))) }
}

fn main() {
    let mut numbers = [1, 2, 3, 4];
    if let Some((first, last)) = first_last_mut(&mut numbers) {
        std::mem::swap(first, last);
    }
    println!("{numbers:?}");
}
`,
    },
  ],
} satisfies Lesson;

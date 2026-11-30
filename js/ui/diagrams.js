// Built-in diagrams. Each step is trusted, hand-authored SVG plus a text alternative.
const box = (x, label, active) =>
  `<g class="${active ? 'node is-active' : 'node'}"><rect x="${x}" y="20" width="150" height="56" rx="6"/>` +
  `<text x="${x + 75}" y="54" text-anchor="middle">${label}</text></g>`;
const arrow = x => `<path class="edge" d="M${x} 48h34" marker-end="url(#arrowhead)"/>`;
const flow = active => `<svg viewBox="0 0 590 96" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arrowhead" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
  <path d="M0 0L10 5L0 10z"/></marker></defs>
  ${box(10, 'src/main.rs', active === 0)}${arrow(162)}${box(220, 'cargo build', active === 1)}${arrow(372)}${box(430, 'target/debug', active === 2)}
</svg>`;

// The same flow stacked top to bottom, swapped in when the diagram column is narrow
// so its labels stay near body size on a phone.
const stackedBox = (y, label, active) =>
  `<g class="${active ? 'node is-active' : 'node'}"><rect x="10" y="${y}" width="200" height="56" rx="6"/>` +
  `<text x="110" y="${y + 34}" text-anchor="middle">${label}</text></g>`;
const downArrow = y => `<path class="edge" d="M110 ${y}v30" marker-end="url(#arrowhead-stacked)"/>`;
const stackedFlow = active => `<svg viewBox="0 0 220 268" xmlns="http://www.w3.org/2000/svg" style="--narrow-max: 17rem">
  <defs><marker id="arrowhead-stacked" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
  <path d="M0 0L10 5L0 10z"/></marker></defs>
  ${stackedBox(10, 'src/main.rs', active === 0)}${downArrow(69)}${stackedBox(106, 'cargo build', active === 1)}${downArrow(165)}${stackedBox(202, 'target/debug', active === 2)}
</svg>`;

// Stack/heap memory diagrams share two layouts: wide puts the stack frame left of the heap;
// narrow (for phones) stacks the heap under it, and its links run down a channel on the left.
// state: 'active' (highlighted), 'moved' (dashed and greyed: no longer usable), anything else is plain.
const nodeClass = state => ['node', state === 'active' && 'is-active', state === 'moved' && 'is-moved'].filter(Boolean).join(' ');
const slot = (y, label, state) =>
  `<g class="${nodeClass(state)}"><rect x="30" y="${y}" width="240" height="44" rx="6"/>` +
  `<text x="44" y="${y + 28}">${label}</text></g>`;
const cells = (x, y, chars, width, activeFrom = -1, activeTo = -1) => chars.split('').map((char, index) =>
  `<g class="${nodeClass(index >= activeFrom && index < activeTo ? 'active' : '')}">` +
  `<rect x="${x + index * width}" y="${y}" width="${width}" height="44"/>` +
  `<text x="${x + index * width + width / 2}" y="${y + 28}" text-anchor="middle">${char}</text></g>`).join('');
const link = (markerId, d, extra = '') =>
  `<path class="edge${extra}" d="${d}" marker-end="url(#${markerId})"/>`;
const marker = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
  <path d="M0 0L10 5L0 10z"/></marker></defs>`;
const memory = (markerId, content) => `<svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
  ${marker(markerId)}
  <rect class="region" x="10" y="30" width="280" height="180" rx="8"/><text class="label" x="20" y="20">stack (main)</text>
  <rect class="region" x="340" y="30" width="250" height="180" rx="8"/><text class="label" x="350" y="20">heap</text>
  ${content}
</svg>`;
const narrowMemory = (markerId, content) => `<svg viewBox="0 0 310 330" xmlns="http://www.w3.org/2000/svg" style="--narrow-max: 20rem">
  ${marker(markerId)}
  <rect class="region" x="10" y="30" width="290" height="170" rx="8"/><text class="label" x="20" y="20">stack (main)</text>
  <rect class="region" x="10" y="240" width="290" height="80" rx="8"/><text class="label" x="290" y="234" text-anchor="end">heap</text>
  ${content}
</svg>`;
// Geometry that differs between the two layouts. Heap cells sit at y 100 (wide) or 256 (narrow).
const wide = { svg: memory, heapY: 100, pairX: 400, sliceX: 362 };
const narrow = { svg: narrowMemory, heapY: 256, pairX: 100, sliceX: 40 };

const moveStep = (step, layout = wide) => {
  const id = layout === wide ? 'ownership-move-arrow' : 'ownership-move-arrow-narrow';
  return layout.svg(id, [
    slot(60, step === 2 ? 's1  (moved, unusable)' : 's1  ptr  len 2  cap 2', step === 0 ? 'active' : step === 2 ? 'moved' : ''),
    step < 2 ? link(id, layout === wide ? 'M270 82C330 82 340 112 396 112' : 'M30 82H20V225H112V252') : '',
    step > 0 ? slot(140, 's2  ptr  len 2  cap 2', 'active') : '',
    step > 0 ? link(id, layout === wide ? 'M270 162C330 162 340 132 396 132' : 'M136 184V252') : '',
    cells(layout.pairX, layout.heapY, 'hi', 50),
  ].join(''));
};

const borrowStep = (step, layout = wide) => {
  const id = layout === wide ? 'borrow-reference-arrow' : 'borrow-reference-arrow-narrow';
  return layout.svg(id, [
    slot(60, 's   ptr  len 2  cap 2', step === 0 ? 'active' : ''),
    link(id, layout === wide ? 'M270 82C330 82 340 122 396 122' : 'M30 82H20V225H125V252'),
    step === 1 ? slot(140, 'r = &amp;s  (shared)', 'active') : '',
    step === 2 ? slot(140, 'm = &amp;mut s  (exclusive)', 'active') : '',
    step > 0 ? link(id, 'M150 140V108', ' is-borrow') : '',
    cells(layout.pairX, layout.heapY, 'hi', 50),
  ].join(''));
};

const sliceDiagram = (layout = wide) => {
  const id = layout === wide ? 'string-slice-arrow' : 'string-slice-arrow-narrow';
  return layout.svg(id, [
    slot(60, 's    ptr len 11 cap 11', ''),
    link(id, layout === wide ? 'M270 82C320 82 330 122 360 122' : 'M30 82H20V225H50V252'),
    slot(140, 'word  ptr  len 5', 'active'),
    link(id, layout === wide ? 'M270 162C400 175 480 165 492 147' : 'M170 184V252', ' is-borrow'),
    cells(layout.sliceX, layout.heapY, 'hello world', 20, 6, 11),
  ].join(''));
};

export const diagrams = {
  'cargo-run-flow': {
    steps: [
      { svg: flow(0), narrowSvg: stackedFlow(0), description: 'You write Rust source code in `src/main.rs`.' },
      { svg: flow(1), narrowSvg: stackedFlow(1), description: '`cargo build` compiles the source and its dependencies.' },
      { svg: flow(2), narrowSvg: stackedFlow(2), description: 'The executable lands in `target/debug`, and `cargo run` starts it.' },
    ],
  },
  'ownership-move': {
    steps: [
      { svg: moveStep(0), narrowSvg: moveStep(0, narrow), description: '`let s1 = String::from("hi");` creates a `String`. On the stack, `s1` holds a pointer, a length of 2 and a capacity of 2. The pointer leads to the bytes `h` and `i` on the heap. `s1` owns that heap data.' },
      { svg: moveStep(1), narrowSvg: moveStep(1, narrow), description: '`let s2 = s1;` copies the pointer, length and capacity into `s2` on the stack. The heap bytes are not copied, so both `s1` and `s2` now point to the same heap data.' },
      { svg: moveStep(2), narrowSvg: moveStep(2, narrow), description: 'Rust treats `s1` as moved: it no longer points anywhere you may use, and reading it is compile error E0382 (borrow of moved value). Only `s2` owns the heap data, so it is freed exactly once, when `s2` goes out of scope.' },
    ],
  },
  'borrow-reference': {
    steps: [
      { svg: borrowStep(0), narrowSvg: borrowStep(0, narrow), description: '`let s = String::from("hi");` puts `s` on the stack. `s` holds a pointer, length and capacity, and owns the bytes `h` and `i` on the heap.' },
      { svg: borrowStep(1), narrowSvg: borrowStep(1, narrow), description: '`let r = &s;` creates a shared reference `r` on the stack. `r` points at `s`, not at the heap, and owns nothing: when `r` goes away, nothing is freed. While `r` is in use, `s` cannot be changed or moved.' },
      { svg: borrowStep(2), narrowSvg: borrowStep(2, narrow), description: 'After the last use of `r`, the shared borrow ends. Now `m = &mut s` borrows `s` mutably. A mutable reference is exclusive: no other reference to `s` may be used while `m` is in use.' },
    ],
  },
  'string-slice': {
    steps: [
      { svg: sliceDiagram(), narrowSvg: sliceDiagram(narrow), description: 'The `String` `s` owns the 11 bytes `"hello world"` on the heap. The slice `word = &s[6..11]` is a reference made of a pointer to byte 6 and a length of 5, so it views `"world"` without copying it and without owning it.' },
    ],
  },
};

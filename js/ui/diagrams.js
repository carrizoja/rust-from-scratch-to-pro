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

export const diagrams = {
  'cargo-run-flow': {
    steps: [
      { svg: flow(0), description: 'You write Rust source code in src/main.rs.' },
      { svg: flow(1), description: 'cargo build compiles the source and its dependencies.' },
      { svg: flow(2), description: 'The executable lands in target/debug, and cargo run starts it.' },
    ],
  },
};

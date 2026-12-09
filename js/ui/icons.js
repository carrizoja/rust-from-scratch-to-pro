// Inline SVG icons drawn on one 20px grid with a single stroke weight. They take
// currentColor and are always decorative: callers pair them with visible text.
const paths = {
  check: '<path d="M4.5 10.5l3.5 3.5 7.5-8"/>',
  cross: '<path d="M5.5 5.5l9 9M14.5 5.5l-9 9"/>',
  quiz: '<circle cx="10" cy="10" r="7.25"/><path d="M7.9 8.1a2.2 2.2 0 1 1 3.2 2c-.7.4-1.1.9-1.1 1.7"/><path d="M10 14.4v.1"/>',
  fill: '<path d="M3.5 15.5h4"/><path d="M12.6 4.4l3 3L8 15H5v-3z"/>',
  code: '<path d="M7 6l-4 4 4 4M13 6l4 4-4 4"/>',
  'fix-error': '<path d="M10 3.2l7.3 12.8H2.7z"/><path d="M10 8.2v3.4M10 14v.1"/>',
  checkpoint: '<path d="M5.5 3.5v13"/><path d="M5.5 4.5h8l-2.25 2.75 2.25 2.75h-8z"/>',
};

export const icon = name =>
  `<svg class="icon" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;

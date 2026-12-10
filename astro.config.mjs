import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// The course is served from a GitHub Pages project site, so every generated
// URL is rooted at /rust-from-scratch-to-pro/ (design D3). Files under
// public/ are copied verbatim and keep their relative links.
export default defineConfig({
  site: 'https://carrizoja.github.io',
  base: '/rust-from-scratch-to-pro/',
  // Keep the markup byte-for-byte as it was in the hand-written HTML; only the
  // bundled script tag changes in PR 2 (task 2.2 verification).
  compressHTML: false,
  // React islands only where there is interaction (design D1, task 4.1).
  integrations: [react()],
  build: {
    // Emit `lesson.astro` as `/lesson.html` and `dashboard.astro` as
    // `/dashboard.html` (their old addresses), while `/lessons/[id]/index.astro`
    // stays a directory route (design D2b).
    format: 'preserve',
  },
  vite: {
    build: {
      rolldownOptions: {
        // CodeMirror stays a runtime import map (esm.sh) until PR 6; the bundler
        // must leave these bare specifiers untouched.
        external: ['codemirror', '@codemirror/lang-rust', '@codemirror/language', '@lezer/highlight'],
      },
    },
  },
});

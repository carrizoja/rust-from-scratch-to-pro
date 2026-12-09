import { defineConfig } from 'astro/config';

// The course is served from a GitHub Pages project site, so every generated
// URL is rooted at /rust-from-scratch-to-pro/ (design D3). Files under
// public/ are copied verbatim and keep their relative links.
export default defineConfig({
  site: 'https://carrizoja.github.io',
  base: '/rust-from-scratch-to-pro/',
});

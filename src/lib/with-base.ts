// The one URL helper for internal links and assets (design D3): every
// internal link goes through here, never a hard-coded absolute path, so a
// future custom domain only changes `base` in astro.config.
//
// In Astro pages and islands `import.meta.env.BASE_URL` carries that base
// (build-time constant). Plain Node (unit tests) has no `env`, so callers
// there pass the base explicitly.
type ImportMetaWithEnv = ImportMeta & { env?: { BASE_URL?: string } };

const defaultBase = (import.meta as ImportMetaWithEnv).env?.BASE_URL ?? '/';

/**
 * Prefix `path` with the site base (`/rust-from-scratch-to-pro/`).
 * Accepts paths with or without a leading slash; the base may or may not
 * end with a slash. Query strings pass through untouched.
 */
export function withBase(path: string, base: string = defaultBase): string {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const normalizedPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${normalizedPath}`;
}

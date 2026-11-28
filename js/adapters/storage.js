import { emptyProgress, PROGRESS_VERSION } from '../domain/progress.js';

export const STORAGE_KEY = `rust-course:v${PROGRESS_VERSION}`;

function validateMap(map, isValue) {
  return map !== null && typeof map === 'object' && !Array.isArray(map) &&
    Object.values(map).every(isValue);
}

function restore(raw) {
  const state = JSON.parse(raw);
  if (state?.version !== PROGRESS_VERSION ||
      !validateMap(state.completedBlocks, value => value === true) ||
      !validateMap(state.drafts, value => typeof value === 'string')) return emptyProgress();
  return { version: state.version, completedBlocks: state.completedBlocks, drafts: state.drafts };
}

export function createProgressStorage(backing) {
  let current = emptyProgress();
  try {
    if (backing === undefined) backing = globalThis.localStorage;
    current = restore(backing?.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    // A denied read or invalid JSON leaves the initial state empty.
  }

  return {
    load: () => structuredClone(current),
    save(state) {
      current = structuredClone(state);
      try {
        backing?.setItem(STORAGE_KEY, JSON.stringify(current));
      } catch {
        // Keep this session usable even when writes are denied.
      }
    },
    clear() {
      current = emptyProgress();
      try {
        backing?.removeItem(STORAGE_KEY);
      } catch {
        // Clearing the session still works without persistent storage.
      }
    },
  };
}

import { emptyProgress, PROGRESS_VERSION } from '../domain/progress.ts';
import type { ProgressState } from '../domain/progress.ts';

export const STORAGE_KEY = `rust-course:v${PROGRESS_VERSION}`;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function validateMap(map: unknown, isValue: (value: unknown) => boolean): boolean {
  return map !== null && typeof map === 'object' && !Array.isArray(map) &&
    Object.values(map as Record<string, unknown>).every(isValue);
}

function restore(raw: string): ProgressState {
  const state = JSON.parse(raw) as ProgressState;
  if (state?.version !== PROGRESS_VERSION ||
      !validateMap(state.completedBlocks, value => value === true) ||
      !validateMap(state.drafts, value => typeof value === 'string')) return emptyProgress();
  return { version: state.version, completedBlocks: state.completedBlocks, drafts: state.drafts };
}

export function createProgressStorage(backing?: StorageLike | null) {
  let current = emptyProgress();
  try {
    if (backing === undefined) backing = globalThis.localStorage;
    current = restore(backing?.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    // A denied read or invalid JSON leaves the initial state empty.
  }

  return {
    load: (): ProgressState => structuredClone(current),
    save(state: ProgressState): void {
      current = structuredClone(state);
      try {
        backing?.setItem(STORAGE_KEY, JSON.stringify(current));
      } catch {
        // Keep this session usable even when writes are denied.
      }
    },
    clear(): void {
      current = emptyProgress();
      try {
        backing?.removeItem(STORAGE_KEY);
      } catch {
        // Clearing the session still works without persistent storage.
      }
    },
  };
}

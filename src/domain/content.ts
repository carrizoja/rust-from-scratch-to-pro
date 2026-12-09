import type { Block, Curriculum, Lesson, LessonEntry } from './types.ts';

export const blockId = (lessonId: string, block: { key: string }): string => `${lessonId}#${block.key}`;
export const isActivity = (block: { type: string }): boolean => ['mcq', 'fill', 'code', 'checkpoint'].includes(block.type);

const nonempty = (value: unknown): boolean => typeof value === 'string' && value.trim().length > 0;
const stableId = (value: unknown): boolean => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

const fields: Record<string, readonly string[]> = {
  text: ['markdown'],
  diagram: ['diagramId', 'caption'],
  mcq: ['prompt', 'explanation'],
  fill: ['prompt', 'explanation'],
  code: ['instructions', 'starter', 'tests', 'solution'],
  checkpoint: ['instructions', 'command'],
};

function validateBlocks(lesson: Lesson, errors: string[]): void {
  // The blocks come from untrusted lesson files, so the array check is real even though
  // the type says Block[].
  if (!Array.isArray(lesson.blocks) || !lesson.blocks.length) {
    errors.push(`Lesson ${lesson.id}: expected at least one block`);
    return;
  }
  const keys = new Set<string>();
  for (const [index, block] of lesson.blocks.entries()) {
    const report = (message: string) => errors.push(`Lesson ${lesson.id} block ${index + 1}: ${message}`);
    if (!Object.hasOwn(fields, block.type)) {
      report('Unsupported block type');
      continue;
    }
    if (!stableId(block.key)) report('Expected a stable block key');
    if (keys.has(block.key)) report(`Duplicate block key: ${block.key}`);
    keys.add(block.key);
    for (const field of fields[block.type]) {
      if (!nonempty((block as unknown as Record<string, unknown>)[field])) report(`Expected nonempty ${field}`);
    }
    if (block.type === 'mcq') {
      const { options } = block;
      if (options.length < 2 ||
          !options.every(option => nonempty(option?.text) && typeof option.correct === 'boolean')) {
        report('Expected at least two options with text and a boolean correct flag');
      } else if (options.filter(option => option.correct).length !== 1) {
        report('Expected exactly one correct option');
      }
    }
    if (block.type === 'fill') {
      const blanks = [...block.prompt.matchAll(/\{\{blank\}\}/g)].length;
      if (!blanks || block.answers.length !== blanks ||
          !block.answers.every(group => group.length && group.every(nonempty))) {
        report('Expected accepted answers for every {{blank}}');
      }
      // A blank may sit inside a code span, but an unclosed span would show raw backticks.
      if (blanks && (block.prompt.match(/`/g) ?? []).length % 2) {
        report('Expected every inline code span in the prompt to close');
      }
    }
    if (block.type === 'code' && block.kind !== undefined && block.kind !== 'fix-error') {
      report('Unsupported code exercise kind');
    }
    if (block.type === 'checkpoint' && block.files !== undefined) {
      // The files come from untrusted lesson data, so they may not be a well-formed array.
      const files = block.files as unknown;
      const wellFormed = Array.isArray(files) && files.every(file =>
        file && nonempty(file.path) && !file.path.startsWith('/') &&
        !file.path.split('/').includes('..') && nonempty(file.contents));
      if (!wellFormed) report('Expected files with a relative path and contents');
    }
  }
}

// The visible heading of an activity block: what kind of task it is, plus the compiler
// error code a fix-error exercise names in its instructions.
export function exerciseHeading(block: Block): { kind: string; label: string; detail: string | null } {
  if (block.type === 'mcq') return { kind: 'quiz', label: 'Quiz', detail: null };
  if (block.type === 'fill') {
    return { kind: 'fill', label: block.answers.length > 1 ? 'Fill in the blanks' : 'Fill in the blank', detail: null };
  }
  if (block.type === 'checkpoint') {
    return { kind: 'checkpoint', label: 'Checkpoint', detail: null };
  }
  if (block.type === 'code' && block.kind === 'fix-error') {
    const code = String(block.instructions).match(/error\[(E\d{4})\]/);
    return { kind: 'fix-error', label: 'Fix the compiler error', detail: code ? code[1] : null };
  }
  return { kind: 'code', label: 'Code exercise', detail: null };
}

// Accessible names for a lesson's blocks, in order: null for non-activities, and a number
// added to any name that repeats, so screen readers can tell same-kind sections apart.
export function activityNames(blocks: Block[]): (string | null)[] {
  const names = blocks.map(block => {
    if (!isActivity(block)) return null;
    const heading = exerciseHeading(block);
    return heading.detail ? `${heading.label} ${heading.detail}` : heading.label;
  });
  const totals = new Map<string, number>();
  for (const name of names) if (name) totals.set(name, (totals.get(name) ?? 0) + 1);
  const seen = new Map<string, number>();
  return names.map(name => {
    if (!name || totals.get(name) === 1) return name;
    seen.set(name, (seen.get(name) ?? 0) + 1);
    return `${name} ${seen.get(name)}`;
  });
}

export function validateContent(curriculum: Curriculum, lessons: Lesson[]): string[] {
  const errors: string[] = [];
  const levels = new Set<string>();
  const entries = new Map<string, LessonEntry>();
  const loaded = new Set<string>();
  function validateMetadata(item: { id?: unknown; title?: unknown; description?: unknown }, label: string): void {
    if (!stableId(item?.id) || !nonempty(item?.title) || !nonempty(item?.description)) {
      errors.push(`${label} ${String(item?.id ?? '(unknown)')}: expected a stable id, title, and description`);
    }
  }
  if (!Array.isArray(curriculum) || !curriculum.length) return ['Expected at least one curriculum level'];
  for (const level of curriculum) {
    validateMetadata(level, 'Level');
    if (!level) continue;
    if (levels.has(level.id)) errors.push(`Duplicate level id: ${level.id}`);
    levels.add(level.id);
    if (!Array.isArray(level.lessons) || !level.lessons.length) {
      errors.push(`Level ${level.id}: expected at least one lesson`);
      continue;
    }
    for (const entry of level.lessons) {
      validateMetadata(entry, 'Lesson entry');
      if (!entry) continue;
      if (entries.has(entry.id)) errors.push(`Duplicate lesson id: ${entry.id}`);
      entries.set(entry.id, entry);
    }
  }
  for (const lesson of lessons) {
    validateMetadata(lesson, 'Lesson');
    if (!lesson) continue;
    if (loaded.has(lesson.id)) errors.push(`Duplicate lesson module id: ${lesson.id}`);
    loaded.add(lesson.id);
    if (!entries.has(lesson.id)) errors.push(`Lesson ${lesson.id}: not listed in curriculum`);
    validateBlocks(lesson, errors);
  }
  for (const [id, entry] of entries) {
    if (!loaded.has(id) && entry.planned !== true) errors.push(`Lesson ${id}: missing module`);
  }
  return errors;
}

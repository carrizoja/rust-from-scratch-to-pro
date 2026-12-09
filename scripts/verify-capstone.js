import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

const execFilePromise = promisify(execFile);

// Where to find cargo. An explicit CARGO override wins; otherwise the first cargo on
// PATH; otherwise the rustup default ~/.cargo/bin/cargo (rustup --no-modify-path keeps
// it off PATH).
export function findCargo(env = process.env, exists = existsSync) {
  if (env.CARGO) return env.CARGO;
  for (const directory of (env.PATH ?? '').split(':').filter(Boolean)) {
    const candidate = join(directory, 'cargo');
    if (exists(candidate)) return candidate;
  }
  if (env.HOME) {
    const candidate = join(env.HOME, '.cargo', 'bin', 'cargo');
    if (exists(candidate)) return candidate;
  }
  return null;
}

async function writeFiles(dir, files) {
  for (const file of files) {
    const target = join(dir, file.path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, file.contents, 'utf8');
  }
}

// Verify every milestone's checkpoint tests compile and pass against the reference
// projects. For milestone N, the files of milestones 1..N are written in before cargo
// runs, so an earlier checkpoint that breaks at a later milestone is caught.
export async function verifyCapstone(milestones, { run, prepare }) {
  const errors = [];
  for (let index = 0; index < milestones.length; index++) {
    const milestone = milestones[index];
    const dir = await prepare(milestone.number);
    for (let earlier = 0; earlier <= index; earlier++) {
      await writeFiles(dir, milestones[earlier].files);
    }
    const commands = milestone.final
      ? [['fmt', '--check'], ['clippy', '--', '-D', 'warnings'], ['test']]
      : [['test']];
    for (const args of commands) {
      const { code, output } = await run(dir, args);
      if (code !== 0) {
        const tail = output.split('\n').slice(-20).join('\n');
        errors.push(`milestone ${milestone.number} (${milestone.lessonId}): cargo ${args.join(' ')} failed` +
          (tail ? `\n${tail}` : ''));
        break;
      }
    }
  }
  return { errors, milestones: milestones.length };
}

async function loadMilestones() {
  const curriculum = (await import(new URL('../public/content/curriculum.js', import.meta.url))).default;
  const capstone = curriculum.find(level => level.id === 'capstone');
  if (!capstone) return [];
  const lessonDirectory = new URL('../public/content/lessons/', import.meta.url);
  const milestones = [];
  for (const [index, entry] of capstone.lessons.entries()) {
    const lesson = (await import(new URL(encodeURIComponent(entry.id + '.js'), lessonDirectory))).default;
    const files = lesson.blocks
      .filter(block => block.type === 'checkpoint')
      .flatMap(block => block.files ?? []);
    milestones.push({
      number: index + 1,
      lessonId: entry.id,
      files,
      final: index === capstone.lessons.length - 1,
    });
  }
  return milestones;
}

// Copies capstone/reference/milestone-<number>/ (without the build output) to a fresh
// temp dir and returns its path, remembering it for cleanup.
function makePrepare(tempDirs) {
  const referenceRoot = fileURLToPath(new URL('../capstone/reference/', import.meta.url));
  return async number => {
    const dir = await mkdtemp(join(tmpdir(), 'capstone-'));
    tempDirs.push(dir);
    const source = join(referenceRoot, `milestone-${number}`);
    for (const entry of await readdir(source)) {
      if (entry === 'target') continue;
      await cp(join(source, entry), join(dir, entry), { recursive: true });
    }
    return dir;
  };
}

function makeRun(cargo) {
  return async (dir, args) => {
    try {
      const { stdout, stderr } = await execFilePromise(cargo, args, { cwd: dir });
      return { code: 0, output: `${stdout}${stderr}` };
    } catch (error) {
      return {
        code: typeof error.code === 'number' ? error.code : 1,
        output: `${error.stdout ?? ''}${error.stderr ?? ''}`,
      };
    }
  };
}

async function main() {
  const tempDirs = [];
  try {
    const milestones = await loadMilestones();
    if (!milestones.length) {
      console.log('No capstone milestones yet.');
      return;
    }
    const cargo = findCargo();
    if (!cargo) {
      console.error('cargo not found: install Rust with rustup (https://rustup.rs) or set CARGO.');
      process.exitCode = 1;
      return;
    }
    const result = await verifyCapstone(milestones, { run: makeRun(cargo), prepare: makePrepare(tempDirs) });
    if (result.errors.length) {
      console.error(result.errors.join('\n'));
      process.exitCode = 1;
    } else {
      console.log(`Verified ${result.milestones} capstone milestone(s) with cargo.`);
    }
  } catch (error) {
    console.error(`Could not verify capstone: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await Promise.all(tempDirs.map(dir => rm(dir, { recursive: true, force: true })));
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();

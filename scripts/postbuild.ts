// Post-build checks for Next.js 16 static export with basePath '/play':
// 1. Flattens nested __next.* RSC segment directories into flat dotted filenames that the client router fetches.
// 2. Checks the Cloudflare Workers static-asset file cap (CI fails above 19,000 files).
// 3. Checks that every HTML page references /play/_next/ rather than unprefixed /_next/.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';

const MAX_FILES = 19_000;
const out = resolve(process.cwd(), 'out');

if (!existsSync(out)) {
  console.error('Missing out/. Run next build first.');
  process.exit(1);
}

function flattenSegments(dir: string): number {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (!entry.isDirectory()) continue;
    if (entry.name.startsWith('__next.')) {
      const walk = (current: string, prefix: string): void => {
        for (const child of readdirSync(current, { withFileTypes: true })) {
          const childPath = join(current, child.name);
          const name = `${prefix}.${child.name}`;
          if (child.isDirectory()) walk(childPath, name);
          else {
            renameSync(childPath, join(dir, name));
            moved += 1;
          }
        }
      };
      walk(full, entry.name);
      rmSync(full, { recursive: true, force: true });
    } else if (entry.name !== '_next') {
      moved += flattenSegments(full);
    }
  }
  return moved;
}

function listFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(full) : [full];
  });
}

const flattened = flattenSegments(out);
const allFiles = listFiles(out);

if (allFiles.length > MAX_FILES) {
  console.error(`Output file count ${allFiles.length} exceeds limit ${MAX_FILES}.`);
  process.exit(1);
}

const bad = allFiles
  .filter((file) => file.endsWith('.html'))
  .filter((file) => /(?:src|href)="\/_next\//.test(readFileSync(file, 'utf8')));

if (bad.length > 0) {
  console.error(`Unprefixed /_next/ URLs in: ${bad.join(', ')}`);
  process.exit(1);
}

console.log(`postbuild: flattened ${flattened} RSC segment files.`);
console.log(
  `postbuild: ${allFiles.length} output files (limit ${MAX_FILES}), all assets under /play/_next/.`,
);

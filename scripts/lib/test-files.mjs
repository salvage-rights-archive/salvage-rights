// The unit test files, found the way vitest.config.mts includes them: `packages/<name>/{src,vite}/**` and `tests/**`,
// `*.test.ts` and `*.test.tsx`, without `tests/live`. Used by the Vitest config and by scripts/check-quick.mjs.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Every unit test file as a path from the repository root with forward slashes, sorted. */
export function testFiles(root = process.cwd()) {
  const folders = ["tests", ...readdirSync(join(root, "packages")).flatMap((name) => ["src", "vite"].map((sub) => `packages/${name}/${sub}`))];
  const found = [];
  for (const folder of folders) {
    if (!existsSync(join(root, folder))) continue;
    for (const entry of readdirSync(join(root, folder), { recursive: true })) {
      const file = `${folder}/${String(entry)}`.replaceAll("\\", "/");
      if (/\.test\.tsx?$/.test(file) && !file.startsWith("tests/live/")) found.push(file);
    }
  }
  return found.sort();
}

/** The test files whose text matches, as paths from the repository root. */
export function testFilesMatching(pattern, root = process.cwd()) {
  return testFiles(root).filter((file) => pattern.test(readFileSync(join(root, file), "utf8")));
}

/** Test files that import node:fs: they read the repository's own files, which no import graph can follow. */
export const DISK_READER = /from\s+["'](?:node:)?fs(?:\/promises)?["']/;

/**
 * Test files that replace a module (`vi.mock`, `vi.doMock`). A worker that keeps its modules between files (isolate: false)
 * has the real module cached from an earlier file, so a mock that file asks for is not applied to what it imports; such a
 * file needs a worker of its own.
 */
export const MOCKS_A_MODULE = /\bvi\.(?:mock|doMock)\(/;

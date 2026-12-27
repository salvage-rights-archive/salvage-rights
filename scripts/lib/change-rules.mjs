// What a change touches decides how much is tested. The rules live here once; check-quick, major-change and e2e-run
// read them, and tests/change-rules.test.ts keeps them honest. See AGENTS.md, "Tests".
import { readdirSync } from "node:fs";
import { join } from "node:path";

const norm = (file) => file.replaceAll("\\", "/");

/** A test or spec file: a change to it alone never makes a change major. */
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

// ---------------------------------------------------------------------------------------------------------------------
// 1. Full unit suite. `vitest --changed` follows the import graph, so it cannot see a change that alters how every test
//    runs: dependencies, TypeScript or build settings, the test setup. Those run the whole suite instead.
// ---------------------------------------------------------------------------------------------------------------------
export const FULL_UNIT_TRIGGERS = [
  /(^|\/)package(-lock)?\.json$/,
  /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)(vite|vitest|playwright)(\.[a-z]+)*\.config\.[cm]?[jt]s$/,
  /(^|\/)(setupTests?|test-setup)\.[cm]?[jt]sx?$/,
  /^tests\/setup[^/]*\.ts$/,
  /^scripts\/vitest\.mjs$/,
  /^scripts\/lib\/test-files\.mjs$/, // vitest.config.mts sorts the test files with it
  /^\.nvmrc$/,
];

/** Files that make eslint run over the whole repository instead of the changed files. */
export const FULL_LINT_TRIGGERS = [/(^|\/)package(-lock)?\.json$/, /^eslint\.config\.[cm]?js$/, /(^|\/)tsconfig[^/]*\.json$/];

export const matchesAny = (file, patterns) => patterns.some((pattern) => pattern.test(norm(file)));

// ---------------------------------------------------------------------------------------------------------------------
// 2. The major-change rule: a change that might break everything else, so the full check and the full browser run
//    happen on it (locally, at ship time). Anything else gets the quick check only; the nightly run covers the rest.
// ---------------------------------------------------------------------------------------------------------------------
export const MAJOR_AREAS = [
  {
    area: "dependencies",
    patterns: [/(^|\/)package(-lock)?\.json$/, /^\.nvmrc$/],
  },
  {
    area: "build, test and CI configuration",
    patterns: [
      /(^|\/)tsconfig[^/]*\.json$/,
      /(^|\/)(vite|vitest|playwright)(\.[a-z]+)*\.config\.[cm]?[jt]s$/,
      /^eslint\.config\.[cm]?js$/,
      /^tests\/setup[^/]*\.ts$/,
      // Not the scripts that only choose or start unit tests, nor the workflows: the app is the same without them.
      /^scripts\/(?!((check-quick|check-ship|major-change|vitest)\.mjs|test-lock\.sh|lib\/(changes|change-rules|test-files)\.mjs)$)/,
      /^site\.config\.json$/,
      /^packages\/host\/vite\//,
      /^packages\/host\/e2e\/(fixtures\.ts|urls\.ts|serve-pages\.mjs|test-games\.ts|test-site\.ts)$/,
    ],
  },
  {
    area: "packages/shared",
    patterns: [/^packages\/shared\//],
  },
  {
    area: "host core (shell, router, app entry)",
    patterns: [
      /^packages\/host\/index\.html$/,
      /^packages\/host\/public\/404\.html$/,
      /^packages\/host\/src\/[^/]+\.(ts|tsx)$/, // main, App, routes, settings, games, pwa: the files directly in src
      /^packages\/host\/src\/components\/(Header|Footer|AppErrorBoundary)\.tsx$/,
    ],
  },
];

/**
 * Sorts a change into the major areas. Returns [{ area, files }] for the areas it touches, empty when the change is
 * not major. Test files and documentation never count by themselves.
 */
export function majorAreas(files) {
  const found = [];
  for (const { area, patterns } of MAJOR_AREAS) {
    const hit = files.map(norm).filter((file) => !TEST_FILE.test(file) && !/\.md$/.test(file) && matchesAny(file, patterns));
    if (hit.length > 0) found.push({ area, files: hit });
  }
  return found;
}

// ---------------------------------------------------------------------------------------------------------------------
// 3. Browser specs, in packages/host/e2e.
// ---------------------------------------------------------------------------------------------------------------------
export const E2E_DIR = "packages/host/e2e";

/** The spec names (file name without .spec.ts) found in the e2e folder. */
export function allSpecs(root = process.cwd()) {
  return readdirSync(join(root, E2E_DIR))
    .filter((name) => name.endsWith(".spec.ts"))
    .map((name) => name.slice(0, -".spec.ts".length))
    .sort();
}

/** A shell-style pattern (`*` is any run of characters, `|` separates alternatives) as an anchored expression. */
export function glob(pattern) {
  const parts = pattern.split("|").map((part) => part.replace(/[.+?^${}()[\]\\]/g, "\\$&").replaceAll("*", ".*"));
  return new RegExp(`^(?:${parts.join("|")})$`);
}

// Changed path -> the specs that exercise it. First match wins for a file; a changed spec maps to itself first.
export const E2E_MAP = [
  ["*/e2e/*.spec.ts", null], // the spec itself, named by the path
  ["packages/host/*|packages/shared/*|site.config.json", "accessibility pwa modules game-apps"],
].map(([pattern, specs]) => ({ re: glob(pattern), specs: specs === null ? null : specs.split(" ") }));

/** The specs to run for a set of changed files: the mapped ones plus `shell` as a smoke test. Unknown names are dropped. */
export function specsForChanges(files, specs) {
  const wanted = new Set(["shell"]);
  for (const raw of files) {
    const file = norm(raw);
    if (/\.md$/.test(file) || /\.test\.[cm]?tsx?$/.test(file)) continue; // no browser sees a unit test or a text file
    const entry = E2E_MAP.find((candidate) => candidate.re.test(file));
    if (!entry) continue;
    if (entry.specs === null) wanted.add(file.split("/").at(-1).replace(/\.spec\.ts$/, ""));
    else for (const name of entry.specs) wanted.add(name);
  }
  return specs.filter((name) => wanted.has(name));
}

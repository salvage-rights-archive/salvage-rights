// The per-change check: `npm run check:quick`. It tests what the change could have touched and nothing else; the full
// run (`npm run check`, `npm run test:e2e`) is for a major change (scripts/major-change.mjs) and the nightly run.
//
//   1. typecheck of the whole repository (incremental);
//   2. eslint on the files changed since the base (the whole repository when a lint setting changed);
//   3. the unit tests that import a changed file (`vitest related`), plus the tests that read the repository's files
//      from disk, which no import graph can see; the whole suite instead when a dependency, a TypeScript or build
//      setting or the test setup changed, when the change is large, or when there is no base to measure from;
//   4. check:editions and the two edition builds (dist/free is what the Pages deploy publishes).
//
// The base is BASE_REF (a sha or ref; CI passes the push's `before`), else the merge-base of HEAD and origin/main. A base
// that is missing, all zeros or not in the clone means a full run. Usage: node scripts/check-quick.mjs [--full]
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { FULL_LINT_TRIGGERS, FULL_UNIT_TRIGGERS, matchesAny } from "./lib/change-rules.mjs";
import { changedFiles, resolveBase, short } from "./lib/changes.mjs";
import { node, npm, root, step } from "./lib/run.mjs";

/** More changed files than this and the whole suite is the cheaper, safer run. */
const MAX_CHANGED = 150;
/** Keeps a command line well under the Windows limit (about 8,000 characters). */
const MAX_ARG_CHARS = 6000;
const LINTABLE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;

/** The test files that import node:fs: they read the repository's own files, which `vitest related` cannot follow. */
function diskReaderTests() {
  const folders = ["tests", ...readdirSync(join(root, "packages")).flatMap((name) => ["src", "vite"].map((sub) => join("packages", name, sub)))];
  const found = [];
  for (const folder of folders) {
    if (!existsSync(join(root, folder))) continue;
    for (const entry of readdirSync(join(root, folder), { recursive: true })) {
      const file = `${folder}/${String(entry)}`.replaceAll("\\", "/");
      if (!/\.test\.tsx?$/.test(file) || file.startsWith("tests/live/")) continue;
      if (/from\s+["'](?:node:)?fs(?:\/promises)?["']/.test(readFileSync(join(root, file), "utf8"))) found.push(file);
    }
  }
  return found.sort();
}

/** Splits a file list into groups that fit on one command line. */
function batches(files) {
  const groups = [];
  let current = [];
  let size = 0;
  for (const file of files) {
    if (size + file.length + 1 > MAX_ARG_CHARS && current.length > 0) {
      groups.push(current);
      current = [];
      size = 0;
    }
    current.push(file);
    size += file.length + 1;
  }
  if (current.length > 0) groups.push(current);
  return groups;
}

const forceFull = process.argv.includes("--full");
const base = resolveBase();
let files = [];
let fullReason = forceFull ? "--full" : null;

if (!forceFull) {
  if (!base.sha) {
    fullReason = `no base to measure from (${base.why})`;
  } else {
    files = changedFiles(base.sha);
    if (files.length === 0) {
      console.log(`check:quick: nothing has changed since ${short(base.sha)} (${base.why}); nothing to check`);
      process.exit(0);
    }
    const trigger = files.find((file) => matchesAny(file, FULL_UNIT_TRIGGERS));
    if (trigger) fullReason = `${trigger} changed`;
    else if (files.length > MAX_CHANGED) fullReason = `${files.length} files changed`;
  }
}

console.log(
  fullReason
    ? `check:quick: FULL run (${fullReason})`
    : `check:quick: ${files.length} changed file(s) since ${short(base.sha)} (${base.why})`,
);

const results = [];
const run = (label, spec) => results.push([label, step(label, spec)]);

run("typecheck", npm("run", "typecheck"));

// --- lint -------------------------------------------------------------------------------------------------------------
if (fullReason || files.some((file) => matchesAny(file, FULL_LINT_TRIGGERS))) {
  run("lint (whole repository)", npm("run", "lint"));
} else {
  const lintable = files.filter((file) => LINTABLE.test(file) && existsSync(join(root, file)));
  if (lintable.length === 0) console.log("\n== lint: no changed source files");
  for (const group of batches(lintable)) {
    run(`lint (${group.length} changed file(s))`, node("node_modules/eslint/bin/eslint.js", "--no-warn-ignored", ...group));
  }
}

// --- unit tests -------------------------------------------------------------------------------------------------------
if (fullReason) {
  run("unit tests (whole suite)", node("scripts/vitest.mjs", "run"));
} else {
  const present = files.filter((file) => existsSync(join(root, file)));
  const readers = diskReaderTests();
  console.log(`\n(${readers.length} tests read the repository's files from disk and always run with a change)`);
  run(
    "unit tests (affected by the change)",
    node("scripts/vitest.mjs", "related", "--run", "--passWithNoTests", ...new Set([...present, ...readers])),
  );
}

// --- editions and builds ----------------------------------------------------------------------------------------------
run("check:editions", npm("run", "check:editions"));
run("build free (the Pages artifact)", npm("run", "build:free"));
run("build ten-thousand-fleets", npm("run", "build:tkf"));

const failed = results.filter(([, ok]) => !ok).map(([label]) => label);
console.log(`\ncheck:quick: ${failed.length === 0 ? "PASSED" : `FAILED (${failed.join(", ")})`}`);
process.exit(failed.length === 0 ? 0 : 1);

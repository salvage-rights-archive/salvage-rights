// The per-change check: `npm run check:quick`. It tests what the change could have touched and nothing else; the full
// run (`npm run check`, `npm run test:e2e`) is for a major change (scripts/major-change.mjs) and the nightly run.
//
//   1. typecheck of the whole repository (incremental);
//   2. eslint on the files changed since the base (the whole repository when a lint setting changed);
//   3. the unit tests that import a changed file (`vitest related`), plus the tests that read the repository's files
//      from disk, which no import graph can see; the whole suite instead when a dependency, a TypeScript or build
//      setting or the test setup changed, when the change is large, or when there is no base to measure from.
//      A new version number of our own is not such a change (scripts/lib/changes.mjs);
//   4. the build with the games of site.config.json (dist/site is what the Pages deploy publishes). `npm run games -- pages` gets them first.
//
// The base is BASE_REF (a sha or ref; CI passes the push's `before`), else the merge-base of HEAD and origin/main. A base
// that is missing, all zeros or not in the clone means a full run. Usage: node scripts/check-quick.mjs [--full]
import { existsSync } from "node:fs";
import { join } from "node:path";

import { FULL_LINT_TRIGGERS, FULL_UNIT_TRIGGERS, matchesAny } from "./lib/change-rules.mjs";
import { changedFiles, resolveBase, short, withoutReleaseEdits } from "./lib/changes.mjs";
import { DISK_READER, testFilesMatching } from "./lib/test-files.mjs";
import { node, npm, root, step } from "./lib/run.mjs";

/** More changed files than this and the whole suite is the cheaper, safer run. */
const MAX_CHANGED = 150;
/** Pictures do not count towards it: the one module that imports them says which tests they reach. */
const PICTURE = /\.(png|jpe?g|webp|svg)$/;
/** The longest command line Windows takes is about 32,000 characters; a longer list of files runs the whole suite. */
const MAX_RELATED_CHARS = 24_000;
/** Keeps a command line well under the Windows limit (about 8,000 characters). */
const MAX_ARG_CHARS = 6000;
const LINTABLE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;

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
let working = []; // the changed files without those that only got a new version number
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
    working = withoutReleaseEdits(files, base.sha);
    const counted = working.filter((file) => !PICTURE.test(file)).length;
    const trigger = working.find((file) => matchesAny(file, FULL_UNIT_TRIGGERS));
    if (trigger) fullReason = `${trigger} changed`;
    else if (counted > MAX_CHANGED) fullReason = `${counted} files changed`;
    else if (files.join(" ").length > MAX_RELATED_CHARS) fullReason = "too many files for one command line";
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
if (fullReason || working.some((file) => matchesAny(file, FULL_LINT_TRIGGERS))) {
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
  // Not the files that only got a new version number: Vitest runs every test when it is handed a package.json.
  const present = working.filter((file) => existsSync(join(root, file)));
  const readers = testFilesMatching(DISK_READER); // they read the repository's files by path, which `vitest related` cannot follow
  console.log(`\n(${readers.length} tests read the repository's files from disk and always run with a change)`);
  run(
    "unit tests (affected by the change)",
    node("scripts/vitest.mjs", "related", "--run", "--passWithNoTests", ...new Set([...present, ...readers])),
  );
}

// --- build ------------------------------------------------------------------------------------------------------------
run("build (the Pages artifact)", npm("run", "build"));

const failed = results.filter(([, ok]) => !ok).map(([label]) => label);
console.log(`\ncheck:quick: ${failed.length === 0 ? "PASSED" : `FAILED (${failed.join(", ")})`}`);
process.exit(failed.length === 0 ? 0 : 1);

// Says whether a change is major: one that might have broken everything else, so it gets the full check and the full
// browser run before it ships. Anything else gets `npm run check:quick` only; the nightly run covers the rest.
//
// A change is MAJOR when it touches (tests and Markdown alone never count):
//   - dependencies: package.json (root or any package), package-lock.json, .nvmrc;
//   - build, test or CI configuration: tsconfig*, vite/vitest/playwright/eslint configs, tests/setup.ts,
//     scripts/ (not the ones that only choose what to test), site.config.json, packages/host/vite/, the e2e fixtures and server;
//   - packages/shared;
//   - the host's core: index.html, the files directly in packages/host/src (entry, App, routes, settings, games, pwa),
//     the header, footer and error boundary.
// A new version number of our own, or of a game in site.config.json, is not a change to those files (scripts/lib/changes.mjs).
// With no base to compare against (see scripts/lib/changes.mjs) the answer is MAJOR: when unsure, test everything.
//
// Usage: node scripts/major-change.mjs [--files a b c]     (without --files: the change since BASE_REF or origin/main)
// Prints "MAJOR: ..." and exits 1, or prints "minor: ..." and exits 0.
import { majorAreas } from "./lib/change-rules.mjs";
import { changedFiles, resolveBase, short, withoutReleaseEdits } from "./lib/changes.mjs";

const args = process.argv.slice(2);
let files;
let from;
const at = args.indexOf("--files");
if (at !== -1) {
  files = args.slice(at + 1);
  from = "the files given";
} else {
  const base = resolveBase();
  if (!base.sha) {
    console.log(`MAJOR: no base to compare with (${base.why}); test everything`);
    process.exit(1);
  }
  files = withoutReleaseEdits(changedFiles(base.sha), base.sha);
  from = `${short(base.sha)} (${base.why})`;
}

const found = majorAreas(files);
if (found.length === 0) {
  console.log(`minor: ${files.length} changed file(s) since ${from}; none touches dependencies, configuration, packages/shared or the host core`);
  process.exit(0);
}
console.log(`MAJOR: ${files.length} changed file(s) since ${from}`);
for (const { area, files: hit } of found) {
  console.log(`  ${area}: ${hit.slice(0, 5).join(", ")}${hit.length > 5 ? `, and ${hit.length - 5} more` : ""}`);
}
process.exit(1);

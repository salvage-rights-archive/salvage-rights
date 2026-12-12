// Runs some of the browser specs (Playwright, packages/host/e2e) instead of all of them.
//
//   node scripts/e2e-run.mjs --changed            the specs mapped to the files changed since the base, plus shell as a
//                                                 smoke test (the map is E2E_MAP in scripts/lib/change-rules.mjs)
//   node scripts/e2e-run.mjs --app free           every spec of the BattleTech app (all but ten-thousand-fleets)
//   node scripts/e2e-run.mjs --app ten-thousand-fleets
// Options: --list (print the specs, run nothing), --no-build, --project chromium (default), --workers N (default 4
// outside CI), --retries N.
// It builds the dev and free editions first, as `npm run test:e2e` does, because the config serves both.
// The browser run is not part of the per-change check; use it for a major change (scripts/major-change.mjs), and let
// .github/workflows/nightly.yml run `--app` once a day.
import { allSpecs, E2E_DIR, specsForApp, specsForChanges } from "./lib/change-rules.mjs";
import { changedFiles, resolveBase, short } from "./lib/changes.mjs";
import { node, npm, step } from "./lib/run.mjs";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  return at === -1 ? fallback : args[at + 1];
};

const specs = allSpecs();
let chosen;
let why;
if (args.includes("--app")) {
  chosen = specsForApp(option("--app"), specs);
  why = `app ${option("--app")}`;
} else if (args.includes("--changed")) {
  const base = resolveBase();
  if (base.sha) {
    chosen = specsForChanges(changedFiles(base.sha), specs);
    why = `mapped from the change since ${short(base.sha)}`;
  } else {
    chosen = specs;
    why = `every spec, since there is no base (${base.why})`;
  }
} else {
  console.error("usage: node scripts/e2e-run.mjs (--changed | --app free|ten-thousand-fleets) [--list] [--no-build] [--project chromium] [--workers N] [--retries N]");
  process.exit(2);
}

console.log(`e2e-run: ${chosen.length} of ${specs.length} spec(s), ${why}`);
for (const name of chosen) console.log(`  ${E2E_DIR}/${name}.spec.ts`);
if (args.includes("--list")) process.exit(0);
if (chosen.length === 0) process.exit(0);

let ok = true;
if (!args.includes("--no-build")) {
  ok = step("build dev", npm("run", "build:dev")) && step("build free", npm("run", "build:free"));
}
if (ok) {
  const playwright = ["node_modules/@playwright/test/cli.js", "test", "-c", "packages/host/playwright.config.ts", `--project=${option("--project", "chromium")}`];
  // Four browsers at a time on a developer machine (Playwright's own default is half the cores); CI keeps its default.
  const workers = option("--workers", process.env.CI ? undefined : "4");
  if (workers) playwright.push(`--workers=${workers}`);
  if (option("--retries")) playwright.push(`--retries=${option("--retries")}`);
  // A filter is a regular expression on the path; the slash before the name works with both kinds of path separator.
  ok = step("playwright", node(...playwright, ...chosen.map((name) => `e2e[\\\\/]${name.replaceAll(".", "\\.")}\\.spec\\.ts$`)));
}
process.exit(ok ? 0 : 1);

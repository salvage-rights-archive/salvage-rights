// The check to run before a change ships: `npm run check:ship`.
//   - a major change (scripts/major-change.mjs says MAJOR): the full check, then the full browser run (`npm run check`,
//     then `npm run test:e2e`);
//   - anything else: the per-change check only (`npm run check:quick`). The browser specs run nightly, not per change.
import { majorAreas } from "./lib/change-rules.mjs";
import { changedFiles, resolveBase, short, withoutReleaseEdits } from "./lib/changes.mjs";
import { npm, step } from "./lib/run.mjs";

const base = resolveBase();
const found = base.sha ? majorAreas(withoutReleaseEdits(changedFiles(base.sha), base.sha)) : [{ area: `no base to compare with (${base.why})`, files: [] }];

if (found.length === 0) {
  console.log(`check:ship: not a major change since ${short(base.sha)}: the quick check is enough`);
  process.exit(step("check:quick", npm("run", "check:quick")) ? 0 : 1);
}

console.log(`check:ship: MAJOR change (${found.map(({ area }) => area).join("; ")}): the full check and the full browser run`);
const ok = step("npm run check", npm("run", "check")) && step("npm run test:e2e", npm("run", "test:e2e"));
process.exit(ok ? 0 : 1);

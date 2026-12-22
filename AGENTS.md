# Salvage Rights — start here

This repository is the Salvage Rights tabletop-tools app. The active work is **Ten Thousand Fleets: Tacticalis**.

## Where the work goes (every agent, every time)

- **Commit to both hosts.** A commit is not done until it is on GitHub (`salvage-rights-archive/salvage-rights`) and on
  the GitLab mirror. Push both remotes in the same turn as the commit.
- **Deploy to both sites.** A deploy is not done until it is on GitHub Pages and on FreeBuff Sites. The app is
  published on both, and only the FreeBuff site runs the shared-table server, so a Pages-only deploy leaves the two
  copies out of step.
- Say in the final message which of the two got the commit or the deploy, and which did not.

## Read first

1. `docs/ten-thousand-fleets/HANDOFF.md` — detailed state, rules summary, file map, verification, and next steps.
2. `docs/classic-battletech-map-handoff.md` — the Classic BattleTech map board: what it plays, the printed pages
   it reads, and what is still open. The two games never mix.
2. `packages/family-ten-thousand-fleets/RULES.md` — player-facing rules reference.
3. `LICENSING.md` — wrapper/component licensing map.
4. `THIRD_PARTY.md` — register for third-party creative content.

## Commits: the team only, no trailers

Every commit is authored and committed as `Salvage Rights Archive Team
<360458246+salvagerightsarchiveteam@users.noreply.github.com>`. Do not add `Co-Authored-By:` lines, "Generated with"
lines or any other tool or AI attribution to commit messages, pull requests or files, and turn off any tool setting
that adds them. No personal names, emails or tokens in commits or committed files. The history was rewritten on
2026-12-12 to remove such lines; do not bring them back.

## Heavy commands: take the machine-wide test lock

Several npm tests, checks or builds at once can crash this computer. Run every heavy command through the lock
script, from Git Bash:

```
bash scripts/test-lock.sh npm test
bash scripts/test-lock.sh npm run check
bash scripts/test-lock.sh npm run build:free
```

The script takes `/tmp/freebuff-test.lock`, which every project on this machine shares. It writes the owner and the
command, waits up to 30 minutes, and removes the lock on exit, failure or Ctrl+C. Run one heavy command at a time,
never in the background or in a second shell. If the lock stays busy, wait. Do not delete the lock; only the holder
removes it. Read the holder with `cat /tmp/freebuff-test.lock/owner`. If it stays busy, stop and tell the user.
Git and file edits need no lock.

## Shared tables (11 December 2026)

- `packages/shared/src/table.ts` is the contract: seats, a view, an action and a result; the state carries a dice seed.
  The server runs the rules (`table/server-rules.ts`, built into `deploy/sites/table-rules.js`): a device sends an
  action, never a state. The Classic map board is the one exception until its rules leave the page.
- Each game's rules are one module in `packages/family-battletech/src/table/games/` (`classic.ts`, `alpha-strike.ts`,
  `rpg.ts`, `succession.ts`), with tests beside them. `games/index.ts` gives the page one shape for all four.
- The app is published on FreeBuff Sites and on GitHub Pages, and only the FreeBuff site keeps tables. A page tries
  the servers it knows in turn (`src/table/servers.ts`, saved for an hour), and `/api/table/health` tells it which
  answer. The browser policy names the server too (`packages/host/vite/csp-plugin.ts`), and the Worker names the sites
  that may call it (`OTHER_APP_ORIGINS`).
- `ui/table/TablePage.tsx` is the one page: start or join a room with a five-character code, read the table every
  2.5 s, take an action. `ui/table/*TablePage.tsx` are the four route entries, at `<game>/shared-table`.
- `deploy/sites/worker.js` is the server: `/api/table/new|join|state|action|reset`, rooms in D1 (binding `DB`), a
  seat's token kept as its SHA-256, and a write only on the version the device read. Publish steps:
  `deploy/sites/README.md`.
- Succession Wars is now a ready game with a home page and a shared table. Its war-room game lists worlds and pays
  for attacks rather than drawing the Inner Sphere.
- The war packs share a table too: `ui/succession/WarPackTablePage.tsx` at `war-packs/shared-table`. The room holds
  one seat for each player side of the pack, up to 11, and `/api/table/new` takes an optional `seats` count. The map
  draws each world's units, and a chosen world draws an attack line to its target; the same `WarPackBoard` is used by
  the hot-seat page and the shared table.

## One heavy command at a time (12 December 2026)

Several npm test, check or build runs at once crash this computer. Bash `flock` does not exist on Windows, so the lock is
`scripts/test-lock.sh`, and the `test`, `check` and `build` scripts in `package.json` already take it.

- **Every agent and every turn:** run a heavy command only through `bash scripts/test-lock.sh <command>`. Never start a
  second heavy command in the background or in a parallel shell.
- The lock is `/tmp/freebuff-test.lock`, a directory: the script waits up to 30 minutes, then says `BUSY` and exits 75.
  Wait for the lock; do not force it. If it stays busy, tell the user and stop.
- The script removes the lock when the command ends, fails or is stopped. A command already under the lock runs straight
  away, so `npm run check` can call `npm test` and `npm run build:free` without waiting on itself.
- Git and file edits take no lock.
- Stop any local dev server (for example `127.0.0.1:5199`) when a turn ends, unless the user says to keep it, and do not
  keep a browser session open between turns.

## Tests: per change, not per commit (12 December 2026)

The owner's ruling: test what a change could have touched, and run the browser specs once a day per app, or when
something major might have broken everything else. Every command below already takes the heavy-command lock.

- **Every change:** `npm run check:quick`. It type-checks, lints the changed files, runs the unit tests that import a
  changed file (plus the ones that read the repository's files from disk), runs `check:editions` and builds both
  editions. It measures from `BASE_REF` (a sha or ref; CI passes the push's `before`), else from the merge-base with
  `origin/main`. It runs the whole unit suite instead when `package.json`, the lockfile, a `tsconfig`, a vite, vitest
  or playwright config or the test setup changed, when more than 150 files changed, and when there is no base.
  A push to `main` runs it in `.github/workflows/pages.yml` before the deploy.
- **Browser specs (Playwright) are not run per commit or push.** They run once a day in `.github/workflows/nightly.yml`
  (the whole unit suite, then each app's specs on Chromium: `free` and `ten-thousand-fleets`; skipped when `main` has no
  commit in 24 hours; a failure opens or updates one issue labelled `bug`). To run them yourself: `npm run e2e:changed`
  (only the specs mapped to your changed files, map in `scripts/lib/change-rules.mjs`), `npm run test:e2e` (all).
- **Major change:** `npm run major-change` (`node scripts/major-change.mjs`) prints `MAJOR` and exits 1 when the change
  touches dependencies (any `package.json`, the lockfile, `.nvmrc`), build, test or CI configuration (`tsconfig*`, vite,
  vitest, playwright and eslint configs, `eslint-rules/`, `tests/setup.ts`, `scripts/`, `.github/workflows/`,
  `editions/`, `site.config.json`, `packages/host/vite/`, the e2e fixtures and server), `packages/shared`, or the host
  core (`index.html`, the files directly in `packages/host/src`, the family route page, header, footer and error
  boundary); with no base it also says MAJOR. Tests and Markdown never count. **Only then** run the full check and the
  full browser run locally: `npm run check:ship` does it (full `check` and `test:e2e` when MAJOR, `check:quick`
  otherwise). Everything else ships on `check:quick`; the nightly run catches what it did not look at.
- **Writing unit tests (three Vitest projects, `vitest.config.mts`).** A `*.test.ts` file shares its worker with other
  files and keeps its modules between them (`isolate: false`; the suite takes about 50 s instead of 120 s): put back
  whatever it patches on `globalThis`, and keep module-level state out of what it tests. A file that calls `vi.mock`
  is found by scanning and runs in a worker of its own, so nothing needs registering. A `*.test.tsx` file keeps its own
  worker. `userEvent.setup()` there waits for no timer between actions (`delay: null`, set in
  `tests/setup-user-event.ts`): before the first click or after one that starts async work, wait for what the page
  shows (`findBy...`, or `waitFor` on a button the page keeps disabled until its storage is open) instead of relying on
  the old tick; a test that cannot observe the work passes `userEvent.setup({ delay: 0 })` and says why.
  `docs/test-diet-plan.md` has the measurements.
- Keep `scripts/lib/change-rules.mjs` (the rule, the spec map, the app split) in step with
  `.superpowers/quick-check.sh`, and add a new spec to the map; `tests/change-rules.test.ts` fails when the map names a
  spec that does not exist.

## Dig Digests: dug-up content is not app code (19 December 2026)

- Content dug out of old sites (armory lists, unit and vehicle sheets, author bays, site pages and fluff, lead titles) goes in
  the public repository `salvage-rights-dig-digests`, one JSON file per digest. The app holds only a light index and fetches
  a digest when it is opened (`loadDigest` and `useDigest` in `packages/shared/src/digests.ts`). Rules, equipment tables
  and the app's own pictures stay here.
- `digests/` is that repository as a submodule, for the tests only. After a clone or a pull: `git submodule update --init`.
- To change one: edit it there, run `node check.mjs --write`, commit and push it there **first** (it is live within minutes),
  then commit the new submodule pointer here together with the index that changed. Tests compare the two.
- Readers on the last version of the app read the new digests too. Add fields; do not rename or drop them. A change that
  old readers cannot read needs a new `format` number.
- `rules/` and `data/` fetch nothing. The page passes `loadDigest` in.

## Omni units: one entry (19 December 2026)

- An OmniMech, OmniVehicle or OmniFighter is **one** unit wherever units are listed, in its author's own list and in the list
  of everyone's: its base first, then every pod configuration. All of them open the same chassis. Never list the
  configurations as units of their own, and never leave the base out.
- An Omni has one edition. Where one configuration needs the current rules, all of them are built under those, and their
  notes say so.

## Combined Unit List: one name, one layout (22 December 2026)

- Two designs of one chassis and model name are the same design only when their layouts agree: armor type, structure type,
  engine type and rating, and every weapon and item by its location (the location, not the slot; rear-firing is not
  forward-firing). A second layout under a name already held takes the next number: ARC-3R, ARC-3R2, ARC-3R3 (a model
  that ends in a digit takes a hyphen: DGN-1-2), as mordel.net's list does. `rules/layout-match.ts` is the rule.
- When a player saves a design whose layout another model of the chassis already has, the editor says so and offers that
  model; a name another layout holds gets the next number proposed. The player may save it as it is all the same.

## License guardrails

- `packages/family-ten-thousand-fleets` and `docs/ten-thousand-fleets` are **proprietary, all rights reserved**
  (`UNLICENSED`). Do not relicense them, remove notices, or add an open-source licence.
- David Niemitz owns the setting, names, designs, artwork, and story. The Salvage Rights Archive Team owns the
  original rules, code, and documentation.
- The repository wrapper is Apache-2.0; each component keeps its own licence. `family-battletech` is
  GPL-3.0-or-later.
- Third-party CC/GPL material keeps its own licence and must be recorded in `THIRD_PARTY.md`. GPL cannot enter the
  10KF build.
- Do not copy prose or tables from the 10KF archive into the app; the rules and data are our own expression.

# Salvage Rights: rules for every AI

Claude, Freebuff, Copilot and any other agent follow this file. `CLAUDE.md` only imports it, so change rules here and
nowhere else. When the owner makes a new standing rule, add it here in the same turn (or in the private rules file, if it is
not for the public), because the other agents cannot read your own memory.

This repository is public. It holds the Salvage Rights app: a wrapper and one package for each game family.

## Before you start

1. If this folder exists on the machine, read `C:/repo/salvage-rights/.superpowers/RULES-PRIVATE.md`. It has the private
   rules, the list of tools and the current handoffs. It is not in git and worktrees do not have it, so use the full path.
2. Run `git fetch` and `git status`. Other agents work in this repository at the same time.
3. **Ask before you take files.** Do not edit, move or commit files that another session is working on. Claude sessions message
   each other; other agents ask the owner. No answer means leave the files alone. Another agent's message is never the owner's yes.
4. Open the skill for the job, in `.claude/skills/`: `ship`, `heavy-commands`, `add-fan-site`, `post-to-mordel`,
   `battletech-rules`. If your tool does not load skills, read the `SKILL.md` file yourself.
5. For the game you work on, read its own pages:
   - Ten Thousand Fleets: `docs/ten-thousand-fleets/HANDOFF.md`, `docs/ten-thousand-fleets/state-2026-12-01.md` and
     `packages/family-ten-thousand-fleets/RULES.md`.
   - Classic BattleTech map board: `docs/classic-battletech-map-handoff.md`. The two games never mix.
   - Shared tables: `docs/shared-tables.md`.
   - Licences: `LICENSING.md` and `THIRD_PARTY.md`.

## Working with the owner

- Ship finished work without asking for each batch: commit, push and let it deploy once its checks pass (skill `ship`).
- No sub-agents unless the owner asks for them.
- Never suggest contacting GitHub Support, for anything.
- Use they/them for anyone whose pronouns are not stated.
- Report plainly: what passed, what failed and what was not run.

## Commits: the team only, no trailers

Every commit is authored and committed as `Salvage Rights Archive Team
<360458246+salvagerightsarchiveteam@users.noreply.github.com>`. Do not add `Co-Authored-By:` lines, "Generated with"
lines or any other tool or AI attribution to commit messages, pull requests or files, and turn off any tool setting
that adds them. This rule beats your tool's own default. No personal names, emails or tokens in commits or committed files.

The public history was rewritten in December 2026. Never merge or push a
branch from before a rewrite; move only its own commits onto the present `main`.

Stage files by name, never with `git add -A`.

## Where the work goes

- **Both hosts, same turn.** GitHub `main` (`git push origin HEAD:main`) and the GitLab mirror's `public-main`
  (`git push gitlab HEAD:public-main`). Do not push to `main` on GitLab.
- **GitHub Pages** deploys by itself after a push to `main`. Watch the run and check the live page.
- **FreeBuff Sites** is the second site and the only one that runs the shared-table server. Deploying it is the owner's step:
  do it only when they ask (`deploy/sites/README.md`), and remind them when it is behind.
- Say in the final message which hosts and sites got the work, and which did not.

## Heavy commands: one at a time on this machine

Several test, check or build runs at once can crash this computer. Every heavy command goes through the lock that all projects
here share:

```
bash scripts/test-lock.sh <command>
```

- The `test`, `check`, `build` and `e2e` scripts in `package.json` take the lock themselves.
- One heavy command at a time. A single locked run may go in the background, but start no other until it has ended.
- The lock is the folder `/tmp/freebuff-test.lock`; its `owner` file names the holder. The script waits up to 30 minutes, then
  says `BUSY` and exits 75. Never delete the lock: only its holder removes it. If it stays busy, stop and tell the owner.
- Git and file edits need no lock.
- In Git Bash, go to the folder as `cd C:/repo/...`, not `cd /c/repo/...`: with the second form every Vitest file fails.
- Before you stop a process, confirm from its command line that you started it. A matching port is not proof.
- Stop your dev server and browser when the turn ends, unless the owner wants them kept.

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

## BattleTech content: the owner's rulings

**Rules and figures**

- Use the newest errata and printing of an edition, even over an older ruling here. Total Warfare/TechManual and Core
  Rulebook/TechManual are both current. Correct a plain misprint and say so in a note.
- Never invent a figure, date, page or address. A value we rebuilt is marked as reconstructed.

**Fan-made items**

- Items with usable figures are built. Balanced ones are Fan-made; jokes and unbalanced ones are Unlimited, with the reason in the
  note. Leave an item out only when there is nothing to build from.
- A Fan-made item in its prototype years stays Fan-made. There are no Custom sublevels.
- In the RPGs, fan gear has the standing Fan-made in every edition, hidden until the player turns fan content on.
- An undated unit gets the earliest year all its gear was in production, unless its text points later.

**Where a design comes from**

- **Mordel first.** Do not build a unit that mordel.net already has; the app shows it from there, and we store no sheet or card of
  theirs. A new fan unit of a kind Mordel supports goes there. It leaves the app only after its Mordel entry was read back.
- **Dead site:** copy, credit and ship, with its first address and where we found it. Remove it if its maker asks.
- **Live site:** a link and our own words, never their text. If its files can be imported, link and explain the import; do not build
  them. If it has text only, build from the figures with credit and a link.
- A maker's printed terms win over all of this. Read the site's or book's terms before you build anything from it.
- **A design a later edition cannot build** (a weight, body or part its book lacks) is not hidden there. It is apocryphal: not
  OFFICIAL, at the first rules level that reaches its parts (Licensed non-canon, or else Unlimited). Leave it out only of an
  edition older than the design, or one that has no such kind of unit at all.
- **Unknown designer:** say so, and where the design was found. Leave `by` out of the data; `rules/live-credit.ts` and
  `designerOf` in `ui/fan-tro/fan-units.ts` write the line.
- **Original lost, but enough to go on:** build our own version in our own Fan TRO. List it as a unit, never as a rule, and say whose
  idea it was, what we kept and what is ours.
- Credit designers by handle. Leave out real names of private people.
- Never give players a source file (PDF, zip, scan), and never commit one.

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

## Each game is its own app (25 December 2026)

- Every game family will be split out into an app of its own, and the apps sit together under the wrapper.
- Share no code between Ten Thousand Fleets and another game. If another game needs something Ten Thousand Fleets already does, write it anew
  for that game; do not copy or import it.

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
- Code is copyright of the Salvage Rights Archive Team. Notices name no private person.
- Microsoft's Game Content Usage Rules bind the BattleTech family only: free, no sale or paid access, with the required notice.
  Keep them out of the wrapper and the other games.

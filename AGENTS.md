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

## Current state (2026-12-01)

- The 10KF rules engine is built and tested in `packages/family-ten-thousand-fleets/src/rules/`: combat, ranges,
  construction, Requisition points, eight worked units, six-arc space records, and the armour-stress calibration.
- The Tacticalis app layer is a working skeleton: `home`, `rules`, `builder`, `force`, `sheet`, `play` and `print`
  under `/ten-thousand-fleets/tacticalis/`. The game is `ready: true`, so the family tile opens its home page.
- The builder shows findings live and saves an illegal design; the force forms units in fours (squads and flights)
  with a Blue/Red split and an optional Requisition budget; the record sheet puts equipment above the paper doll and
  prints.
- The Play page is a working battle aid: five starter scenarios, initiative, a hex board with terrain costs, an MP and
  facing tracker, an attack console (range, cover, clusters, traits), persistent critical effects, objectives, mines
  and a battle log. The device store has export/import, and the family home has backup and delete.
- The fifth starter, `Hive Breach`, seeds the Na'xir warrior, flier and heavy from `rules/threats.ts` through the
  scenario's `designs` field, so a threat can reach the table without being in the unit library.
- The Contact spike is live at `tacticalis/spike`, lazy-loaded so the renderer is its own 929 kB chunk: a greybox yard
  with mouse and touch controls, a box 'Mech built from the T-3 Tyro, and shots that go through `fireBurst`, which is
  `resolveAttack` with a burst count. `src/contact/aim.ts` holds the bursts, dispersion and touch assist,
  `src/contact/contract.ts` the contact/result schemas, and `src/ui/contactResult.ts` applies a result to the play
  record. The design is `docs/ten-thousand-fleets/16-first-person.md`.
- Line of sight, presented arcs and altitude bands are automated. `src/rules/los.ts` draws the hex supercover,
  proposes the presented arc and adds cover for the hexes crossed, and the console refuses a blocked shot unless the
  table overrules it; `src/rules/space3d.ts` gives space units altitude bands 0–6 with three-dimensional range. The
  board draws the sight line, each unit's heading and its band.
- Pilots are records with base Gunnery/Piloting, the four academy peoples (Human, Torean, Alu'kan, LeShaii),
  mutually exclusive psychics and cybernetics, and an optional RPG layer that sits on top. The names are canon;
  the class lists, powers and cybernetics are the table's reading until David confirms them.
- **Roleplay** is a second game in the same family, under `/ten-thousand-fleets/rpg/`: a human baseline of 3 in six
  characteristics, racial modifiers, a character creator and a rules page. It is a subtile, not a second family.
- **Atlas** is the third subtile, under `/ten-thousand-fleets/atlas/`: twenty-six systems on the real stars David's
  canon post names for them (`src/data/galaxy.ts` + the generated `src/data/stars.ts`), a pan/zoom SVG galaxy map with
  a polity-filtered infodex and a ringworld list, a chart per system and an equirectangular chart per body with its
  sites at latitude and longitude. Systems and bodies are focusable buttons, not painted shapes. Positions are J2000
  galactic projections with a logarithmic radial scale, because the chart runs from 11 ly to 1,194 ly; heights are
  reported in text. The sky behind them is 7,555 HYG stars out to 1,200 ly, drawn as three stroked paths rather than
  thousands of circles. Each body carries a `strategic` block (supply 0–6, yard, note) and each lane a kind — the contract
  the naval layer will read. Design: `docs/ten-thousand-fleets/17-atlas.md`; sky provenance in `THIRD_PARTY.md`.
- The catalogue now covers infantry support, mortars and artillery (indirect fire, barrages, suppression in
  `src/rules/support.ts`), and the Singularity and pirates have threat profiles built from the story and workbook.
  `docs/ten-thousand-fleets/09-manufacturers.md` lists the houses and what each builds.
- Terrain data for nine ground and six space types, plus star classes that default to a red dwarf (most suns are not
  yellow). The plan is `docs/ten-thousand-fleets/04-terrain-and-maps.md`.
- The placeholder key art now sits on the Tacticalis home page; the old crest is kept in the package.
- The fleet layer is built: `src/rules/fleet.ts` (four thrust points a tonne, a section per arc with an AV and a
  three-breach limit, the capital critical table, the two loss conditions, the sensor lock, point defence once per
  salvo) and `src/contact/fleet.ts` (the carrier *Galba* and destroyer *Verina* against a Torean ark at 150,000 km,
  with the ark answering every order). Play it at `…/tacticalis/fleet`; design in
  `docs/ten-thousand-fleets/18-fleet-combat.md`.
- Latest work: the fleet layer above is committed and published (1 December 2026). Everything before it — the
  battle loop, starter scenarios, initiative/movement, criticals, weapon traits, force sides, backup/import,
  mines, the cockpit, boarding, corridor and convoy layers, and the atlas — is on `main` too.
- `npm run check` passes: typecheck, lint, the whole test suite, edition gates, and both builds.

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

## Next task

1. Playtest the four starter scenarios and tune Requisition, DR stress and the turn limits from actual games.
2. Online multiplayer exists for the BattleTech family: one shared table per game (Classic, Alpha Strike, the
   MechWarrior RPG and Succession Wars), kept by the Worker in `deploy/sites/worker.js` with D1. The Ten Thousand
   Fleets side still has none. Sight lines, arcs, three-dimensional space
   movement, boarding and the fleet layer are in code; the first-person layers are designed in
   `docs/ten-thousand-fleets/16-first-person.md`, the fleet in `18-fleet-combat.md`. The fleet layer's next step is
   vectors — a heading and a closing rate, so a shot can strike a side section and the ark can use its broadside.
3. Grow the pilot layer when David answers: real race names and class lists, the setting's psychic powers, and
   whether the RPG integration is wanted in full.
4. Keep the data tables the single source of numbers; every rule fix should be one edited table, not a rework.

## Open follow-up

The reply to David Niemitz's 23 November email was **sent** (2026-11-30); the project is waiting on his answer about
the licence, the AP/AV data, and the mech files. The four people names come from the serial; treat the class lists,
psychic powers and cybernetics as provisional until he replies.

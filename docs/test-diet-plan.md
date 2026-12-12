# Test diet: where the unit-suite time goes, and a plan

12 December 2026, branch `test-diet`. **This is a plan. Nothing has been cut.** The owner rules apply: UI tests are not
touched without asking, and no step below removes an assertion without a line saying which other test keeps it.
`bt/` below is `packages/family-battletech/src/`.

## What was measured

| Run | What | Result |
|---|---|---|
| 1 | Whole suite, `vitest run --reporter=json`, behind the heavy-job gate | 584 files, 4,917 tests (4,909 passed, 8 skipped), **162 s** door to door; the first test started to the last ended in 159.7 s; the tests' own durations add up to 221.9 s |
| 2 | Whole suite inside `npm run check:quick` (the full branch), default reporter | 585 files, 4,929 tests (12 are the new `tests/change-rules.test.ts`), **125.6 s**: environment 39 %, tests 27 %, import 16 %, setup 13 %, transform 4 % |
| 3 | Experiments (below), same machine, other sessions queuing for the gate | |

The 8 skipped tests are the MegaMek corpus tests, which need `MM_DATA`. Numbers move by about 20 % with what else the
machine is doing (the gate showed other sessions' jobs around every run), so read them as sizes, not as exact figures.
Raw JSON of run 1: not committed (2 MB); the figures here come from it.

**The one-line finding: 73 % of the suite's time is not test bodies.** Every test file gets its own worker, with its own
happy-dom environment, setup file and imports (Vitest's own hint: about 850 ms of startup per file, 584 files). Test
bodies are 27 % of run 2.

### By kind of test (run 1)

| Kind | Files | Tests | Test time |
|---|---:|---:|---:|
| React render tests (`*.test.tsx`) | 129 | 1,123 | **191.8 s (86 %)** |
| BattleTech rules, data, maps, RPG, table (`*.test.ts`) | 330 | 2,907 | 20.2 s (9 %) |
| UI helpers without a render (`ui/*.test.ts`) | 49 | 283 | 7.0 s |
| Everything else (shared, host, tests/) | 26 | 235 | 2.4 s |
| Ten Thousand Fleets, not React | 50 | 369 | 0.9 s |

67 of the test files use `userEvent` (326 `userEvent.setup()` calls) and carry 138.5 s of the 222 s.

## Applied (12 December, owner approved steps 1 and 3)

| Run | What | Result |
|---|---|---|
| Before | `npm test`, fresh baseline the same afternoon | 585 files, 4,929 tests, **121.1 s** (the 125.6 s above is the first measurement) |
| After | `npm test`, run A and run B, through the gate | **51.3 s** and **50.9 s**, 4,921 passed and 8 skipped both times |

`vitest.config.mts` now has three projects: `logic` (every `*.test.ts`, `isolate: false`), `isolated` (the `*.test.ts` files that
call `vi.mock`, found by scanning, each in a worker of its own) and `ui` (every `*.test.tsx`, isolated as before, with
`tests/setup-user-event.ts`). `vitest related` and `npm test` both read that file, so `check:quick` respects it. The
`userEvent` change is one setup file that gives every `userEvent.setup()` `delay: null`, not 326 edits.

What it took to make that clean (nothing skipped, no assertion weakened):

- **One real leak.** `unitStorage.test.ts` replaces `openStore` with `vi.mock`. In a worker that keeps its modules, a file that
  ran earlier had already loaded `unitStorage.ts` with the real `openStore`, so the mock never applied and the test
  failed depending on file order (reproduced with `--sequence.shuffle.files --sequence.seed=1` and `=4` in one worker). Files that mock a
  module now run in the `isolated` project automatically. After the fix, four shuffled orders of all 457 logic files in
  one worker passed, and the two seeds above passed on the new config.
- **Six React tests that had relied on the timer wait** between user actions to let the page's async work finish. They
  now wait for what they need: `Mobile` and `AsMordelImport` wait for the button that the page keeps disabled until its
  storage is open; `CharacterToPilot` waits for the saved 'Mechs to fill the list; `AsMordelImport` waits for the key to
  be written; `AeroReadyMadeList` and `BattleSpace` open the same store inside `act` first (the page ignores a click until its own open
  has finished, and shows nothing while it waits). `PlayPage` "issues a contact" keeps `userEvent.setup({ delay: 0 })` with a
  comment: after "Load starter battle" the page re-reads its play record from storage and sets it over the state, and a
  click that lands before that read returns is overwritten by it. There is nothing on screen to wait for, so the test keeps
  the old timer wait. It is a small real race in `PlayPage` (a stale read overwriting a newer state); a person clicking at
  human speed does not hit it.
- **One load flake, older than the change.** `MapBoardPage` "fires at an enemy in range" waits for the shot sentence with
  `vi.waitFor` and its default one second; it failed under load before the `userEvent` change (E4) and again after it. Its
  two waits are now 15 s, as the test above it already had. The other `vi.waitFor` calls in that file still use the default.

## The 30 slowest files (run 1, test time)

The top 30 are 60 % of all test time; the top 5 alone are 24 % (53.7 s).

| # | File | Tests | Time (s) | Cumulative share |
|---|---|---:|---:|---:|
| 1 | `bt/ui/EditorPage.test.tsx` | 39 | 24.5 | 11% |
| 2 | `bt/ui/HomePage.test.tsx` | 37 | 11.3 | 16% |
| 3 | `bt/ui/maps/MapBoardPage.test.tsx` | 22 | 6.3 | 19% |
| 4 | `bt/ui/vehicle/VehicleMasterRules.test.tsx` | 30 | 6.1 | 22% |
| 5 | `bt/ui/sheet/RecordSheet.test.tsx` | 39 | 5.5 | 24% |
| 6 | `bt/ui/vehicle/VehicleOmni.test.tsx` | 18 | 4.9 | 26% |
| 7 | `bt/ui/ListedUnits.test.tsx` | 27 | 4.7 | 28% |
| 8 | `bt/ui/doll/figure-doll.test.tsx` | 22 | 4.2 | 30% |
| 9 | `bt/ui/doll/rear-own-maximum.test.tsx` | 93 | 4.1 | 32% |
| 10 | `bt/ui/aero/sheet/VesselSheet.test.tsx` | 9 | 3.9 | 34% |
| 11 | `bt/ui/rpg/CharacterBuilder.test.tsx` | 11 | 3.4 | 35% |
| 12 | `bt/ui/aero/AeroOmni.test.tsx` | 19 | 3.3 | 37% |
| 13 | `bt/ui/aces/GamePage.test.tsx` | 7 | 3.3 | 38% |
| 14 | `bt/ui/ImportPage.test.tsx` | 17 | 3.2 | 40% |
| 15 | `bt/ui/protomech/ProtoMasterRules.test.tsx` | 21 | 3.2 | 41% |
| 16 | `bt/ui/ListedSheets.test.tsx` | 19 | 3.2 | 43% |
| 17 | `bt/ui/aces/AcesPages.test.tsx` | 6 | 3.2 | 44% |
| 18 | `bt/ui/MordelFile.test.tsx` | 9 | 3.2 | 46% |
| 19 | `bt/ui/gothic/GothicEditor.test.tsx` | 5 | 3.1 | 47% |
| 20 | `bt/ui/aero/AeroPages.test.tsx` | 9 | 3.0 | 48% |
| 21 | `bt/ui/aces/CommandPages.test.tsx` | 5 | 2.9 | 50% |
| 22 | `bt/ui/doll/mech-doll.test.tsx` | 54 | 2.9 | 51% |
| 23 | `bt/ui/MegaMekDownload.test.tsx` | 18 | 2.8 | 52% |
| 24 | `bt/ui/aero/fighter/FighterPage.test.tsx` | 6 | 2.6 | 53% |
| 25 | `bt/rules/bt16-21-b.test.ts` | 12 | 2.6 | 55% |
| 26 | `bt/ui/gothic/TrackerPage.test.tsx` | 13 | 2.6 | 56% |
| 27 | `bt/ui/aero/battlespace/BattleSpace.test.tsx` | 8 | 2.3 | 57% |
| 28 | `bt/ui/gothic/ForcePage.test.tsx` | 6 | 2.3 | 58% |
| 29 | `bt/ui/MegaMekImport.test.tsx` | 14 | 2.2 | 59% |
| 30 | `bt/ui/aero/sheet/FighterSheet.test.tsx` | 13 | 2.2 | 60% |

Only #25 is not a UI test. Size of the files: 435 of the 584 run in under 100 ms each (3,346 tests, 13.6 s in all); 30
files take 2 to 10 s; two take over 10 s.

## Experiments (not committed; scratch configs outside the repository)

| # | Experiment | Before | After | Notes |
|---|---|---:|---:|---|
| E1 | `rules/`, `data/`, `maps/` (319 files, 2,669 tests): default config, then `--no-isolate` | 52.9 s | **4.7 s** | same 2,661 passed, 8 skipped |
| E2 | The same files in a `node` environment, no setup file, no isolation | | 7.3 s | 5 failures in `rules/as-mul.test.ts`, which needs `DOMParser`: keep happy-dom for it |
| E3 | Every `*.test.ts` (456 files, 3,806 tests) isolated vs not | **72.0 s** | **7.0 s** | 3 runs without isolation, all clean (12.1, 7.1, 7.0 s) |
| E4 | Every `*.test.tsx` (129 files, 1,123 tests), isolated as today | 54.6 s | | 1 failure (`MapBoardPage` "fires at an enemy in range"), which passes alone (7.0 s) and in both full runs: a flake under load |
| E5 | The whole suite with `--no-isolate` | 125.6 s | 32.5 s | **not safe**: 4 failures in 3 files (storage-failure mocks in `unitStorage`, `QuirksPanel`, `VehicleCopyFailure`); with those three excluded a rerun failed two other files (`Landing`, `DropShipSheet`): order-dependent leaks between React tests |
| E6 | `userEvent.setup({ delay: null })` on a copy of `EditorPage.test.tsx` | 23.9 s | 19.5 s (-18 %) | all 39 pass |
| E7 | The same on a copy of `HomePage.test.tsx` | 13.3 s | 7.6 s (-43 %) | all 37 pass |

The check scripts in this branch were verified too (all gated): a one-file change in `ui/doll/bubble.tsx` ran 97 of 585
test files in 39 s (the unit step) and the whole `check:quick` in about 50 s; a Markdown-only change ran the 23 disk
readers in 5.7 s (about 15 s in all); the full fallback (`package.json` changed) took 195 s: typecheck 0.7 s, lint of the
whole repository 59.3 s, tests 126 s, builds 8 s.

## Where the same thing is tested more than once

Groups, with what they repeat, how much they cost and what one consolidated test would keep.

### A. "Build every magazine design in every edition and check what is flagged" (rules; no UI)

`bt/rules/bt16-21-a.test.ts`, `bt16-21-b`, `bt16-21-c`, `bt16-21-d` and `battletechnology-designs.test.ts` each walk the
designs of their issues through every edition, build each one, run the checks and expect only the findings the print's
slips explain. `battletechnology-designs` ("flags nothing in any edition but what its slip says") walks
`magazineListFor(edition)` for every edition, which is every design, so the four per-issue sweeps repeat a subset of it;
they differ in the table of findings each model may report. Nine files carry them (`bt16-21-a` to `-e`,
`battletechnology-designs`, `-large`, `-aero-designs`, `-missing`): 96 tests, 5.4 s; the six sweep tests alone are 4.4 s
(`bt16-21-b` 2.47, `battletechnology-designs` 0.96 + 0.43, `bt16-21-d` 0.19, `-a` 0.18, `-c` 0.14).

### B. The same shapes per edition (rules; no UI)

Eight editions (Battledroids, Manual 1987, Second, Third, Fourth, Compendium 1990, Rules of Warfare, Master Rules 1998
and its Level Three set) have a file per concern: 87 files, 520 tests, 9.6 s in all, of which 71 files, 435 tests and
2.7 s are rules tests (the other 16 are the sheet and calculator files of group C). Within a concern the tests are the
same shapes with the edition's own page numbers: `*-copy.test.ts` (8 files, 44 tests: "names each thing its lists leave
out once", "names Mixed technology and the OmniMech", "keeps a rear mount", "drops the typed Combat Value",
"offers the book as a target"), `*-cost` (6), `*-mech` (7), `*-units` (6), `*-ready-made` (4), `*-vehicle(s)` (6).
Cheap to run (37 files, 1.7 s in all), but 37 files.

### C. Per-edition record sheets (UI sheets)

`bt/ui/sheet/{second-edition,third-edition,fourth-edition,manual-1987,compendium-1990,rules-of-warfare,battledroids}-sheet`
plus `third-edition-bv`, `fourth-edition-bv`, `master-rules-sheet`: 10 files, 62 tests, 7.3 s. Five of them render a
sheet and assert "the heat scale runs 00 to 30 with no Overflow box"; two assert "prints no Battle Value line".

### D. "...under the edition" forms and editors (UI)

68 tests have "under the edition" in their name, 12.6 s, in eight files; three carry 57 of them: `VehicleMasterRules` (23
of 30 tests, 4.2 s), `ListedUnits` (17 of 27, 3.6 s) and `ProtoMasterRules` (17 of 21, 2.7 s); the rest are in
`master-rules-sheet` (4), `ListedUnitsLevelThree` (3), `ListedSheets` (2), `HomePage` and `ImportPage` (1 each). Each
unit family repeats four checks: the new-unit form lists the book's types and has no year or era field; a unit starts at
Standard with neither; "keeps the current editions as they were"; the editor asks the edition's level, says "Built
under", shows BV1 with pages. Each test mounts the form or the editor again.

### E. Paper-doll geometry (UI)

`doll/mech-doll` (54 tests, 2.9 s), `doll/rear-own-maximum` (93, 4.1 s), `doll/figure-doll` (22, 4.2 s): 169 tests,
11.2 s. All three carry their own copy of the helper that reads `g[data-bubbles]` circles out of the rendered SVG, and all
three run "every bubble inside its plate and clear of the others" for a list of layouts and tonnages by rendering each one.
The geometry comes from pure functions (`layouts.ts`, `geometry.ts`, `shape-bubbles.ts`); 20 of `mech-doll`'s tests are one
sentence ("draws every point of a 100-ton X at full armor and structure") over 20 body types.

### F. Large-craft sheet sweeps (UI)

`aero/sheet/VesselSheet` (9 tests, 3.9 s) loops profiles x shapes x areas twice and edition profiles three times, each
time rendering again ("draws every facing of every type, shape and edition" 1.07 s; "prints the unit's name, tons...
on every edition's sheet" 0.68 s); `FighterSheet` (13, 2.2 s) and `DropShipSheet` do the same per edition.

### G. Whole-page integration files (UI)

`EditorPage` (39 tests, 24.5 s, 0.63 s each) saves a Mordel 'Mech to fake IndexedDB and mounts the editor in nearly every
test; `HomePage` (37, 11.3 s) mounts the Classic home. Tests that open the same record and look at different parts of the
page (six on critical slots, five on the picker) could share one mount.

### Not worth touching

`current-editions-golden*.test.ts` (2 files, 0.3 s: the rows each edition offered before the levels existed; these are
the goldens, and they are cheap), `as-convert*` (5 files, 121 tests, 0.2 s), `bv`/`bv1`/`battle-value` (about 112 tests,
0.13 s), Ten Thousand Fleets (433 tests, 6.5 s), `tests/` (72 tests, 0.8 s), `shared` (106 tests, 0.9 s), `host` (105
tests, 3.7 s). There are no snapshot tests; the sweeps are loops inside one `it`, so title-matching finds few repeats.

## The plan

Ordered by saving per unit of risk. "Suite" is run 2's 125.6 s. Estimates are marked `est`; the rest is measured.

| Step | What | Tests | Time | Touches UI tests? |
|---|---|---|---|---|
| 0 | **Done on this branch:** per-change check (`check:quick`), nightly full run, major-change rule | 0 removed | one changed source file: about 50 s instead of 195 s; Markdown only: about 15 s; the whole suite runs nightly and on a major change | no |
| 1 | **Done.** `isolate: false` for the `*.test.ts` files (a second Vitest project in `vitest.config.mts`; keep `*.test.tsx` isolated; keep `rules/as-mul` on happy-dom); files that `vi.mock` stay isolated | 0 | measured 72 s to 7 s on that set; suite 125 s to about 65 s (est: the 129 render files, 54.6 s in E4, are then the whole critical path) | no (the render tests stay isolated) |
| 2 | Find and fix the leaks that stop the render tests from sharing a worker (`QuirksPanel`, `VehicleCopyFailure`: storage-failure mocks are not restored; `Landing`, `DropShipSheet`: a leaked global or DOM; `unitStorage` is fixed, see above). Then `isolate: false` for them too | 0 | suite to about 35 s (E5 measured 32.5 s, with four failures) | yes: restores mocks in 5+ files, no assertion changes. Ask first |
| 3 | **Done.** `userEvent.setup({ delay: null })` for the 67 files / 326 call sites, through one setup file (`tests/setup-user-event.ts`); six tests needed an explicit wait | 0 | measured -18 % and -43 % on two files; est 25 to 60 s of test time over the 67 files (138.5 s), about 5 to 10 s of suite time | yes, mechanical. Ask first |
| 4 | Merge the five magazine-design sweeps (group A) into one sweep over all designs with one findings table, the per-issue tables staying beside each issue's data | -4 tests (the sweeps; their other assertions stay) | est -3 s test time (the sweeps are 4.4 s; one remains, about 1.4 s) | no |
| 5 | Table-drive the per-edition rules families (group B): one file per concern, a row per edition, each row keeping its page numbers and expected strings | 0 removed; 37 files to about 7 | test time about -0.2 s; startup of 30 fewer files: about 25 s of CPU while isolated (nothing once step 1 is in); mainly a maintenance gain | no |
| 6 | Per-edition sheets (group C): one table-driven file, one render per edition, heat-scale and BV-line checks as rows | est 63 to 35 | est 7.3 s to 3.5 s | yes. Ask first |
| 7 | "Under the edition" forms and editors (group D): one shared harness, a row per unit family, mount the form once per row | est 68 to 45 | est 12.6 s to 8.5 s | yes. Ask first |
| 8 | Doll geometry (group E): one shared bubble reader; test "inside its plate and clear" on the geometry functions without a render; keep a few render tests for the SVG wiring | est 169 to 100 | est 11.2 s to 5 s | yes. Ask first |
| 9 | Large-craft sheets (group F): render once per profile and run every assertion on it | 0 removed | est -1.5 s | yes. Ask first |
| 10 | Whole-page files (group G): share one mount across tests that open the same record | 0 removed | est -5 s of 36 s | yes. Ask first |

Totals, honestly: consolidating tests (steps 4 to 10) saves about 25 s of the 222 s of test time (11 %) and about 125 of
4,929 tests (2.5 %). The big levers are not about tests: **step 1 (about 55 s of suite time, no UI file touched) and step 2
(a further 35 s) come from how Vitest isolates files, and step 0 means most changes never run the suite at all.** If the
owner wants one thing from this document, it is step 1: a second Vitest project, no test edited.

Suggested order if approved: 1, 0's CI wiring (done), then 4 and 5 (no UI), then ask about 2 and 3, then 6 to 10 one group at
a time with a before and after timing each.

## Risks and what to watch

- `isolate: false` shares module state inside a worker. Three clean runs of the 456 `.test.ts` files is encouraging, not
  proof; run the project five times in CI before trusting it, and keep one `isolate: true` project for any file that
  patches globals (`indexedDB`, `fetch`, `Storage`).
- A flake showed in E4 (`MapBoardPage` "fires at an enemy in range" failing once under load). It is the area another
  session is working on (the map board); if it recurs in the nightly run the issue it opens will name it.
- The nightly browser run has not been timed: 47 specs, 196 tests, 7,163 lines. A two-spec run of 19 tests took 15 s with
  16 workers. The first nightly shows the real figure; `timeout-minutes` is 60 per app, 45 for the unit job.
- The quick check cannot see a test that reads a file by path rather than importing it. The 23 test files that import
  `node:fs` (editions, notices, SCSS tokens, images, docs drift) therefore always run with any change; a test that reads
  files another way would be missed until the nightly run.
- With `BASE_REF` set to the push's `before` sha, a push that follows a failed or cancelled push only checks its own
  commits. Pages cancels an in-progress run when a newer push arrives, so a cancelled push's changes are covered only by
  the nightly run. If that matters, set the base to the last successful Pages run's commit instead (needs `actions: read`).

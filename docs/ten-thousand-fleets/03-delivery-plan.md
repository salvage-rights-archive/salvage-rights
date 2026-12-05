# Ten Thousand Fleets tabletop — delivery plan

Status: proposal, 2026-11-30. Companion to [`01-game-design.md`](01-game-design.md) and
[`02-unit-construction.md`](02-unit-construction.md). No implementation starts until David approves
the direction and the open questions below are answered.

## 1. What "done" means for the first release

A player can:

1. Open Ten Thousand Fleets, choose **Tacticalis**, and read the ground and space rules.
2. Build a legal 'Mech, infantry squad, vehicle, VTOL, or spacecraft from a mass budget, and see why
   an illegal design is illegal.
3. Save a force, print record sheets and a force roster, and run a game with the printed aids.
4. Play the five starter scenarios with the miniatures they already own.

The app is a **workshop and play aid**, not a virtual tabletop. It does not move miniatures, roll
dice, or host multiplayer games in release one. That keeps the first release honest and small; a
hex map can be a later game in the same family if the table wants it.

## 2. Licensing, credits, and canon gate

- The repository wrapper is Apache-2.0, copyright © 2026 Chris Fells and the Salvage Rights Archive
  Team. That license covers the wrapper only; every package and content collection keeps its own
  license (see `LICENSING.md`).
- The setting, names, 'Mech and unit designs, artwork, story, and related world-building are **David
  Niemitz's**.
- The original tabletop rules, code, documentation, and game data are the **Salvage Rights Archive
  Team's**, led by **Chris Fells**.
- The package is **proprietary and all rights reserved**. It is not open source, and Apache-2.0 does
  not apply. See `packages/family-ten-thousand-fleets/LICENSE` and `content/NOTICE.md`.
- No part may be copied, modified, distributed, sublicensed, sold, or used commercially without prior
  written permission from the rights holders.
- David Niemitz may decide to commercialise the game, and may later decide to open it up. Any open
  release must be in writing and must name the work and the licence. Until then the proprietary
  notice governs.
- Third-party CC or GPL material keeps its own license and is recorded in `THIRD_PARTY.md`; it is
  never relicensed by the wrapper or the game.
- Nothing from `salvage-rights-archive` is copied into the app or the public repo. The 15 'Mech
  records are re-expressed as game data in our own schema; descriptive prose is rewritten, not
  pasted.
- Credit line to use everywhere: "Ten Thousand Fleets created by David Niemitz. Tacticalis tabletop
  rules and implementation © 2026 Salvage Rights Archive Team, led by Chris Fells. All rights
  reserved."
- The app keeps `ready: false` until the UI is built; the proprietary notice is already in force.

## 3. Where it lives in the app

The family already exists at `packages/family-ten-thousand-fleets`, with a `FamilyManifest`
(`packages/shared/src/family.ts`) whose games, unit types, eras, and routes are empty and
`ready: false`.

Proposed manifest shape after approval:

```ts
games: [
  {
    id: "tacticalis",
    shortName: "Tacticalis",
    fullName: "Ten Thousand Fleets: Tacticalis",
    ready: true,
    routes: [/* home, rules, builder, force, play, print */],
  },
],
unitTypes: [
  { id: "mech", name: "'Mech", ready: true },
  { id: "infantry", name: "Infantry", ready: true },
  { id: "vehicle", name: "Ground vehicle", ready: true },
  { id: "vtol", name: "VTOL", ready: true },
  { id: "aerospace", name: "Aerospace craft", ready: true },
  { id: "warship", name: "Warship", ready: true },
],
measures: ["hexes", "kilometers"],
```

`eras` starts with a single era, "The Singularity War", and grows only when David defines others.
Routes follow the BattleTech family's pattern: each route is a lazy-loaded page, mounted under
`/ten-thousand-fleets/tacticalis/<path>`.

Proposed routes:

| Route | Page |
| --- | --- |
| `home` | Tacticalis landing page, two mode cards (Ground, Space) |
| `rules` | Rules reference with the range-band and damage tables |
| `builder` | Unit builder for the selected unit type |
| `force` | Force roster and Requisition total |
| `play` | Turn tracker, battery/ammo boxes, scenario objectives |
| `print` | Record sheets and force cards |

## 4. Data model

All game data lives in the family package, not in `host` or `shared`:

```ts
interface Weapon {
  id: string;
  name: string;
  mass: number;
  ap: number;
  range: { ground: Band; space?: Band; strategic?: boolean };
  drain?: number;        // charge per shot
  ammoPerTon?: number;
  type: "ballistic" | "heat" | "explosive" | "emp" | "psionic";
  traits: string[];
}

interface ArmourType {
  id: string;
  massPerAv: number;
  trait?: string;
}

interface UnitRecord {
  id: string;
  name: string;
  unitType: UnitTypeId;
  mass: number;
  chassisMass: number;
  armour: { type: string; locations: Record<LocationId, number> };
  weapons: MountedWeapon[];
  batteries?: number;
  fuel?: number;
  transport?: number;
  crew: number;
  quality: "green" | "regular" | "veteran" | "elite";
}

interface Force {
  id: string;
  name: string;
  units: UnitRecord[];
  budget: number;
}
```

Rules are pure functions in `src/rules/`: `validateUnit`, `requisitionValue`, `resolveAttack`,
`applyDamage`, `buildRecordSheet`. They import only `data/` and each other, matching the family
constraint already documented in the repo. The UI never computes a rule inline.

Storage uses the family's existing device-store pattern: saved units under `tacticalis.units`,
forces under `tacticalis.forces`, preferences under `tacticalis.prefs`. Nothing leaves the device.

## 5. Content pipeline

1. **Extract.** A one-off script reads the workbook's 15 sheets and produces a normalized JSON
   fixture: name, mass, height, speeds, battery count, armour type, hardpoints, weapons, ranges,
   drain, ammo.
2. **Rewrite.** Each record is re-expressed in our schema and our words. No sheet prose is copied.
   The original workbook stays out of the repo.
3. **Review.** David checks the 15 canonical records against his intent; corrections become data
   changes, not code changes.
4. **Extend.** Infantry, vehicles, VTOLs, small craft, and warships are drafted from the story's
   evidence (Pronghorn carrier, Saker VTOL, marine squads, carrier groups, 300,000-tonne hive ship)
   and sent to David for approval before they appear in the app.

Content volume for release one: 15 'Mech variants, 12 weapons, 5 armour types, 6 infantry profiles,
4 vehicles, 2 VTOLs, 3 small craft, 4 warship classes, 5 scenarios. That is enough to play every
mode without pretending to be a full technical readout.

## 6. Phases

Estimates assume one developer with review time, and run after David's approval. They are working
targets, not promises.

### Phase 0 — Buy-in and canon workshop (1–2 weeks)

Deliverables: this plan set, David's answers, written permission and credit wording, a decision on
which missing classes he supplies versus we draft.

Exit: all questions in section 9 answered or explicitly deferred; permission recorded.

### Phase 1 — Data spine (2 weeks)

Deliverables: schema, workbook extraction fixture, 15 canonical 'Mech records, weapon and armour
catalogues, `validateUnit` and `requisitionValue` with unit tests, a CLI that prints a record summary.

Exit: the 15 records pass validation at their stated masses; the Tyro, Culverin, and Kestrel
worked examples in `02-unit-construction.md` reproduce exactly.

### Phase 2 — Builder and record sheet (4 weeks)

Deliverables: 'Mech builder (mass, armour, hardpoints, weapons, batteries, fuel), live validation
findings, record sheet, print layout, save/load on device.

Exit: build the 15 canonical 'Mechs from scratch in the UI; printed sheets match the on-screen data;
keyboard and screen-reader pass.

### Phase 3 — Ground game (3 weeks)

Deliverables: infantry, vehicle, and VTOL builders; force roster with Requisition total; scenario
cards; turn tracker with battery/ammo/armour boxes; ground rules reference.

Exit: play "Academy Duel" and "Convoy Raid" from printed aids only, with no rules questions that the
reference cannot answer.

### Phase 4 — Space game (3 weeks)

Deliverables: zero-G 'Mech thruster package, small craft, warship builder; sections, breach boxes,
capital criticals; vector/thrust tracker; fleet roster; space scenarios.

Exit: play "Fleet Action" and "Orbital Assault" from printed aids; a carrier group fits a 6,000-point
budget.

### Phase 5 — Playtest and polish (2–3 weeks)

Deliverables: three external playtest groups, feedback log, balance pass on AP/AV and Requisition,
rules clarifications, accessibility fixes, print-on-demand test.

Exit: no blocking rules ambiguity in the five scenarios; points values within 20% of observed
outcomes; David signs off on the canon records.

### Phase 6 — Release (1 week)

Deliverables: family manifest `ready: true`, game routes live, credits and NOTICE updated, release
notes, a "what is still beta" page.

Total: roughly 14–16 weeks from approval, with Phase 1 able to start as soon as the data questions
are answered even if the rules text is still in review.

## 7. Verification

- **Unit tests** for every construction rule, validation finding, points calculation, and damage
  step. Golden tests for the 15 canonical records.
- **Property tests** for mass and slot invariants (a legal unit never exceeds its budget; armour
  never exceeds the class cap).
- **UI tests** with the existing Vitest/happy-dom setup for the builder and roster; Playwright for
  the end-to-end "build, save, print" path and for keyboard access.
- **Rules tests** as table-driven cases: every range band, every critical result, every armour type.
- **Manual playtests** are the only way to validate balance; the plan budgets three groups and two
  iterations.

The repo's existing `npm run check` (typecheck, lint, test, edition checks, builds) stays the gate
for every commit.

## 8. Risks and mitigations

| Risk | Mitigation |
| --- | --- |
| David does not grant permission, or wants different terms | Stop before Phase 1; the plan set is still useful as a design proposal. No data ships. |
| Missing canon tables make our numbers feel invented | Mark every derived value as proposal; give David a one-page review sheet per class; keep the catalogue small. |
| The fiction's ranges break the table | Range bands plus strategic fire; playtest the 370 km railgun and 8,000 km missile as scenario assets, not table weapons. |
| Armour ablation at 0.1/hit is too slow | Playtest knob: scale ablation by weapon damage (0.1 × damage rating). Decide after three games. |
| Space vector movement is too heavy for a first game | Starter space scenario uses a simplified "drift" mode (velocity fixed unless thrusting); full vectors are the advanced mode. |
| Scope creep into a virtual tabletop | The release definition in section 1 is the contract; a hex map is a separate later game. |
| Points formula is exploitable | Publish as beta; require playtest data before tournament use; adjust costs, not the core maths. |
| Name conflict with an existing *Tacticalis* product | Search before release; David has final say on the name. |

## 9. Questions for David

**Licensing (settled for now)**

The package is proprietary: David Niemitz owns the setting, and the Salvage Rights Archive Team (lead:
Chris Fells) authored the original rules and code. It stays closed until David decides otherwise in
writing. A future open licence is David's decision; no answer is needed now.

**Canon**

4. Are the workbook's masses, heights, speeds, and battery counts fixed, or illustrative?
5. Do you have weapon ratings, ranges, or defensive ratings that we should use instead of our own? If
   not, will you review the values in `catalog.ts`?
6. Is "Heat" a damage type, a heat build-up, or just a label for thermal weapons? Should heat affect
   detection and stealth?
7. Should a non-penetrating hit strip 1 defensive rating, or a smaller amount?
8. What are the canon names and roles of the infantry, ground vehicles, VTOLs, small craft, and
   warship classes? We have Pronghorns, Sakers, marine squads, carrier groups, destroyers, and the
   300,000-tonne hive ship; we do not have their stats.
9. Which factions and era should the first release cover? Imperium Stellarum and Singularity are the
   obvious core; LeShaii, Alu'kan, and Na'xir are the interesting expansions.

**Game scope**

10. Is the first box a 'Mech duel (fastest), a combined-arms skirmish (most faithful), or a fleet
    action (most distinctive)?
11. Do you want the in-fiction "Deep Strike" rule to become our deep-strike scenario rule?
12. Would you rather we invent the missing units and send them for approval, or wait for your notes?

## 10. What we are not doing yet

No app routes, no game data, no manifest changes, no art, no print files, and no public
announcement. Those begin only after the permission and canon questions are settled. This folder is
the whole deliverable for now.

## 11. What is built, what is designed, what is canon only

The documents mix three states, and a reader should be able to tell them apart at a glance. **Built**
means code and tests carry it; **designed** means a plan with figures but no implementation; **canon**
means the story says it and nothing here implements it.

| Product | Built | Designed | Canon only |
| --- | --- | --- | --- |
| Tacticalis (tabletop) | Rules, construction, Play page, debrief, terrain and morale (`RULES.md`, `src/rules/`) | The Arena Circuit scenario and the nine-environment ladder (`01-`) | The nine arenas themselves, the purse and the IDF ranking |
| Videogame | The first-person spike and the hand-off contract (`16-`) | Engine choice, camera, content list, the arena map family (`15-`) | The tournament as a broadcast sport |
| Atlas | The map, the system and body charts, the infodex (`17-`) | The naval layer, and search across the infodex | K2-155d, the nine arenas |
| RPG | Creation, sheets, three arcs, the bestiary, the codex (`08-`) | The fourth arc frame from ch. 144, and 'Mech-scale duels | The IDF circuit's actual bouts |

A feature that moves between columns should move its document note with it. The drift test in
`src/docs-drift.test.ts` covers the equipment catalogue only, not this table.

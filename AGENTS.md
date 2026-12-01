# Salvage Rights — start here

This repository is the Salvage Rights tabletop-tools app. The active work is **Ten Thousand Fleets: Tacticalis**.

## Read first

1. `docs/ten-thousand-fleets/HANDOFF.md` — detailed state, rules summary, file map, verification, and next steps.
2. `packages/family-ten-thousand-fleets/RULES.md` — player-facing rules reference.
3. `LICENSING.md` — wrapper/component licensing map.
4. `THIRD_PARTY.md` — register for third-party creative content.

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

## License guardrails

- `packages/family-ten-thousand-fleets` and `docs/ten-thousand-fleets` are **proprietary, all rights reserved**
  (`UNLICENSED`). Do not relicense them, remove notices, or add an open-source licence.
- David Niemitz owns the setting, names, designs, artwork, and story. The Salvage Rights Archive Team, led by Chris
  Fells, owns the original rules, code, and documentation.
- The repository wrapper is Apache-2.0; each component keeps its own licence. `family-battletech` is
  GPL-3.0-or-later.
- Third-party CC/GPL material keeps its own licence and must be recorded in `THIRD_PARTY.md`. GPL cannot enter the
  10KF build.
- Do not copy prose or tables from the 10KF archive into the app; the rules and data are our own expression.

## Next task

1. Playtest the four starter scenarios and tune Requisition, DR stress and the turn limits from actual games.
2. Online multiplayer is the procedure still deliberately missing. Sight lines, arcs, three-dimensional space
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

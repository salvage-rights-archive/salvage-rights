# Ten Thousand Fleets — handoff

Date: 2026-11-30 (updated after the public-site deploy and blurb pass). Branch: `main`.
Repo: `salvage-rights-archive/salvage-rights`.

This is the pickup point for the next session, including a cloud session. A short entry point lives at the repo
root in `AGENTS.md`; this file is the detailed handoff.

The game rules and the Tacticalis and Roleplay pages are built and tested. The package is proprietary and must stay that way
until David Niemitz says otherwise in writing.

## 1. Where the work stands

Built:

- A pure TypeScript rules engine for the Ten Thousand Fleets tabletop game.
- Rating-based combat: **weapon rating (WR)** against **defensive rating (DR)**.
- Long-range bands in kilometres, for ground and space.
- Mass-based construction for every requested class: 'Mechs (ground and zero-G), infantry, ground vehicles,
  VTOLs/air, small craft, and warships.
- Validation, Requisition points, a starting weapon/armour catalogue, and worked units for every class.
- A player-facing rules reference and updated design documents.
- The Tacticalis app: `home`, `rules`, `builder`, `force`, `sheet`, `play` and `print` pages, a device store with
  JSON export/import, a printed record sheet, and a Play page with four scenarios, initiative, a hex battle board,
  MP movement, an attack console, critical effects, objectives and a battle log.
- A pilot record with base skills, the four academy peoples (Human, Torean, Alu'kan, LeShaii), psychics and
  cybernetics kept exclusive, and an optional RPG layer; terrain and star-class data for map tiles.
- Reaction and morale in both games (`rules/morale.ts`): the opening reaction table, the quality morale check,
  shaken/broken states, creature modifiers, and a Play page phase stepper, dice tray, first contact and
  per-unit nerve. The RPG encounter rolls reaction, breaks on the first casualty and can let a withdrawing
  group go.
- The videogame plan (`15-videogame-plan.md`): a separate simulation app with a first-person cockpit and an
  optional over-the-shoulder camera, sharing a headless rules core with this app.
- To-hit and cluster charts (`rules/hit-charts.ts`, `rules/cluster.ts`): the 2D6 target number for every band
  and Gunnery, and a real cluster chart for six missile systems. The resolver rolls clusters after a
  penetrating missile hit; the rules page, Play page, builder and sheet print the same generated numbers.
- The battle loop: `rules/hex.ts`, `rules/movement.ts`, `rules/initiative.ts`, `rules/critical.ts` and
  `data/scenarios.ts` give four starter maps, side initiative, MP movement, persistent criticals and objectives.
- Device backup/import (`ui/backup.ts`), unit deletion, force Blue/Red sides and a Requisition budget.

Not built:

- Boarding, line-of-sight/arc automation, and three-dimensional space movement.
- A printed tile set or map art; the digital board is flat and uses terrain colours.
- RPG advancement, saved character rosters, and multi-crew rosters.
- Final artwork, and the setting's real race names and psychic powers (waiting on David).
- The Tacticalis simulation itself. `15-videogame-plan.md` is the plan; no game code exists yet.

### Public site today

- https://salvage-rights-archive.github.io/salvage-rights/ serves `dist/free` from `main`.
- The page carries two family cards: **BattleTech** (GPL) and **Ten Thousand Fleets** (proprietary). Each keeps
  its own license; the free build does not relicense 10KF.
- The BattleTech card is labelled **unofficial** and names the games its tools cover. The 10KF card describes
  the combined-arms, long-range, WR/DR game and carries a proprietary license line.
- The 10KF card is a box with two games now: **Tacticalis** and **Roleplay**. The AI-generated placeholder key art
  sits on the Tacticalis home page, where the credit stays visible. The old crest is kept for later use.

## 2. The rules in brief

### Check

`2D6` against `8 + range band + target movement + cover − attacker's Gunnery`, clamped to 2–12. Natural 2 fails;
natural 12 hits.

### Damage

Each facing has a DR and an integrity track. Each weapon has a WR and damage.

- `WR ≥ DR`: the damage gets through and reduces integrity. At zero integrity the facing/unit is destroyed.
- `WR < DR`: no damage gets through, but the hit strips 1 DR from that facing. Sustained fire opens armour.
- A penetrating hit with damage ≥ 2 or margin ≥ 5 rolls a critical (weapon, mobility, sensors, power, crew, or
  catastrophic).

### Range

Ground bands: knife 100 m, close 500 m, short 1.5 km, medium 4 km, long 10 km, extreme 40 km, strategic beyond.
Space bands: knife 100 km, close 1,000 km, short 10,000 km, medium 100,000 km, long 300,000 km (one light-second),
extreme 3,000,000 km, strategic beyond.

Weapons must also be inside their own effective range. Mech-scale energy weapons carry a short space range so
zero-G 'Mechs can fight in the knife band; capital guns carry space ranges only.

### Construction and points

Mass budget in tonnes; parts may use less, never more. Chassis fraction by class and speed; armour mass per DR
point; weapons by catalogue mass; batteries at roughly one bank per ten tonnes; fuel by the tonne; 5% support.
Validation reports over-budget mass, unknown weapons/armour, over-max ratings, missing crew, missing speed or
thrust, and negative transport/batteries.

Ground/air points: `mass × 0.5 + weapon mass × 8 + total DR × 2`, times quality (green 0.8, regular 1.0, veteran
1.2, elite 1.5). Spacecraft use a fleet scale: `mass × 0.02 + weapon mass × 0.5 + total DR × 5`.

## 3. File map

| Path | What it is |
| --- | --- |
| `AGENTS.md` | Short entry point for a new/cloud session |
| `packages/family-ten-thousand-fleets/RULES.md` | Player-facing rules reference |
| `src/rules/types.ts` | Unit, weapon, armour, and defence types |
| `src/rules/catalog.ts` | 14 weapons and 5 armour types |
| `src/rules/ranges.ts` | Ground/space band tables and range checks |
| `src/rules/dice.ts` | 2D6 helpers with injectable RNG |
| `src/rules/combat.ts` | `resolveAttack`, WR/DR, criticals, `withDefence` |
| `src/rules/construction.ts` | `buildUnit`, `massOf`, `validateUnit`, `requisitionValue` |
| `src/rules/data.ts` | Eight sample units, all validating |
| `src/rules/rules.test.ts` | 14 tests covering ranges, checks, combat, construction, points |
| `docs/ten-thousand-fleets/` | Design record: game design, construction, delivery plan |
| `docs/ten-thousand-fleets/HANDOFF.md` | This file |
| `LICENSING.md` | Wrapper/component license map and third-party policy |
| `NOTICE` | Wrapper attribution (Chris Fells and the team only) |
| `THIRD_PARTY.md` | Register for third-party creative content and its licenses |

Sample units: T-3 Tyro, A-3 Culverin, FS-3 Kestrel (zero-G), Pronghorn APC, Saker VTOL, Marine Squad, Assault
Shuttle, ISS Carrier.

## 4. Verification

Run from the repo root:

```
npm ci
npm run typecheck
npm run lint
node scripts/vitest.mjs run packages/family-ten-thousand-fleets/src/rules
npm run check:editions
```

Last run in this session (re-run after the key-art change, commit `39d04c3`):

- `npm run typecheck` — exit 0.
- `npm run lint` — exit 0.
- focused Vitest suite — 26 tests passed (the 14 rules tests plus the edition-pin and family-package tests).
- `npm run build:free` — exit 0; the public build contains BattleTech and the 10KF coming-soon tile.
- `npm run build:tkf` — exit 0; the proprietary 10KF build is clean.
- `npm run check:editions` — exit 0 for `free`, `ten-thousand-fleets`, and `dev`.
- `npm run check` — exit 0: typecheck, lint, 2,037 tests across 164 files, the edition gates, and both builds.

Not run in this session: the Playwright suite. The public build was checked in the browser, including the
landing page, both family cards, and the 10KF coming-soon tile with the placeholder key art. The Pages run for
the public-site changes completed successfully.

## 5. Licensing and credits

The licensing is a wrapper/component model.

- **Wrapper:** the top-level build, configuration, and repository plumbing are **Apache-2.0**, copyright ©
  2026 **Chris Fells** and the **Salvage Rights Archive Team**. The root `LICENSE` is the Apache text; the
  root `NOTICE` names only Chris Fells and the team.
- **10KF component:** `packages/family-ten-thousand-fleets` and `docs/ten-thousand-fleets` are **proprietary,
  all rights reserved** (`UNLICENSED`). David Niemitz owns the setting, names, designs, artwork, and story. The
  Salvage Rights Archive Team, led by Chris Fells, authored the original rules, code, and documentation.
- **Other components:** `host`, `shared`, and `family-example` are Apache-2.0; `family-battletech` is
  GPL-3.0-or-later. Each package's own `LICENSE` and `package.json` govern it.
- **Third-party material:** any CC, GPL, or other licensed material keeps its own license and attribution. See
  `LICENSING.md` and `THIRD_PARTY.md`. CC BY-NC cannot go into a build David may monetise; GPL cannot go into
  the 10KF build.
- The wrapper license does not relicense any component or third-party work.

David Niemitz may decide to monetise the game. He may also decide later to open it up. Any open release must be
in writing and must name the work and the licence. Until then, do not remove or relax the 10KF proprietary
notice, and do not add an open-source licence to that package.

## 6. Git and remote

- Remote: `https://salvagerightsarchiveteam@github.com/salvage-rights-archive/salvage-rights.git`.
- Push as the `salvagerightsarchiveteam` account.
- Work commits: `71db4a1` (rules engine), `2a31163` (wrapper/component licensing and handoff), `15500df`
  (10KF tile restored and styled), `b817a64` (tile blurbs), `39d04c3` (placeholder key art).
- This handoff update was committed in `7b7498a`; the placeholder key art followed in `39d04c3`.
- Pages deploys `dist/free` from `main` through `.github/workflows/pages.yml`. That build carries BattleTech
  and the 10KF coming-soon tile. Live site: https://salvage-rights-archive.github.io/salvage-rights/.
- `npm run build:tkf` builds the standalone proprietary 10KF edition for later hosting; no separate 10KF
  host is configured yet.

## 7. Next cloud session

1. Read `AGENTS.md` first, then this file, `packages/family-ten-thousand-fleets/RULES.md`, and the design docs.
2. Run `npm ci`, then the verification commands in section 4.
3. Read `RULES.md` and the design docs before changing numbers; the rules tests encode the current intent.
4. Confirm the split: `npm run build:tkf` builds the standalone proprietary site. `npm run build:free`
   carries BattleTech and the openable Tacticalis pages; 10KF must stay under its own proprietary notice in
   that build, never relicensed by the free build.
5. Next work, in order:
   - Playtest the four starter scenarios; tune Requisition, DR stress and turn limits.
   - Add boarding, line-of-sight/arc automation and three-dimensional space movement.
   - Draw the printed tile set from `04-terrain-and-maps.md`.
   - Confirm the class lists, powers and cybernetics when David replies; the four people names are already canon.
   - Keep every number in the `src/data/` tables so a fix is a data edit, not a rework.
6. Then run the full `npm test`, `npm run check`, and a browser pass.

## 8. Cautions

- Do not use the Apache-2.0 licence for the 10KF package; the wrapper is Apache, the package is not.
- Do not copy prose or tables from the 10KF archive into the app. The rules and data are our own expression.
- Do not change the credits without a written instruction from David Niemitz and the Salvage Rights Archive Team.
- The DR-stress rule (a non-penetrating hit lowers DR by 1) is a deliberate design choice, not an accident. If
  playtest shows armour stripping too fast, tune the rate rather than removing the WR/DR gate.
- The public build is an aggregate of separately licensed families. Do not describe the whole site as
  "open source", and do not imply official affiliation with BattleTech or its owners.

## 9. Open follow-up

- A reply to David Niemitz's 23 November email is saved in Gmail drafts on `ngcfells@gmail.com`; it has not
  been sent. It asks what licence he wants for his setting/IP, the AP/AV data, and the mech files, and explains
  the wrapper/component structure. Review it before sending.

## 10. Evidence capture, 30 November 2026

Three sources were captured and turned into reference docs. All of it is private material: nothing in this
section may go to the public site.

- **Royal Road comments**, all 140 chapters: 6,414 comments, 65 of them David's replies, every author resolved.
  The readable capture is `10KF/story/comments/ten-thousand-fleets-royal-road-comments-ch001-140-captured-2026-11-30.md`;
  the scraper output, one JSON per chapter plus the id-to-name maps, sits beside it.
- **Chapter 140**, "Before the Throne": `10KF/story/ten-thousand-fleets-royal-road-ch140-captured-2026-11-30.md`,
  body text only, 17,816 characters. `10KF/INDEX.md` lists all three captures.
- **Docs:** `10-commentary.md` (David's rulings and what the comments imply), `11-setting-reference.md`
  (worlds, polities, houses, honours, ships, AI) and `12-units-and-formations.md` (order of battle, including the
  ch. 103 squad/platoon/wing structure).

**Reddit** is captured too: six posts by David (r/Mecha, r/HFY, r/scifi, r/royalroad twice, r/NovelPedia)
with their threads, at `10KF/reddit/ten-thousand-fleets-reddit-captured-2026-11-30.md`. The r/HFY blurb names
the **Pirate Queen of Nepenthe**, states that four alien species have joined the Imperium, and gives the
genetic-modification / cyberware / AI-pairing / salvage progression the RPG already models.

Still open: **Discord**. The integration lists Guild Mage (659 members) but has no channel or message
endpoints, and the browser is signed out; only the "Mech Designs" thread (2026-11-28) is on file. David
points readers to Discord for science feedback (ch. 129), so the rest of the server is the richest remaining
source, and it needs either a browser sign-in or a Discord app with message-read scope. **Facebook** has
nothing: the connected account manages only a pet page. Nothing from these sessions is committed yet.

## 11. First-person layer and the sight/arc pass, 1 December 2026

- `src/rules/los.ts`: the hex supercover sight line, the blocking hex named, cover from the hexes crossed (capped at
  6), the heading a move leaves a unit on, and the presented arc. A ground record uses front/side/rear; a space
  record uses fore/aft/port/starboard, with dorsal or ventral when the attacker is two or more bands above or below.
- `src/rules/space3d.ts`: altitude bands 0–6, one band half a hex of height, one thrust per band changed, and
  three-dimensional space range.
- Play page: the arc is proposed from the map, a blocked shot is refused unless the table overrules it, cover comes
  from the sight line, spacecraft carry an altitude band, and the board draws the sight line (red when blocked), each
  unit's heading and its band badge.
- Tests: `los.test.ts`, `space3d.test.ts`.
- `docs/ten-thousand-fleets/16-first-person.md` decides the video game: infantry first, cockpit next, and the
  Tacticalis hand-off as the headline. It carries the damage conversion numbers, the kit budget, the phased build
  order and the spike plan for the existing app. It supersedes `15-videogame-plan.md`'s engine and scope gate only.
- `Hive Breach` is the fifth starter; its Na'xir warrior, flier and heavy come from `rules/threats.ts` through the
  scenario `designs` field, so a threat reaches the table without being in the unit library.
- The Play page's board and controls now fit a 390 px phone screen, and `16-first-person.md` makes phones the primary
  device for the shooter.
- Contact spike (P1) at `tacticalis/spike`, lazy-loaded: `src/ui/ContactSpikePage.tsx` renders one greybox yard with
  `three` and `@react-three/fiber`, and every shot runs `fireBurst` from `src/contact/aim.ts`, which is
  `resolveAttack` with a burst count. `src/contact/contract.ts` is the contact/result schema pair and
  `src/ui/contactResult.ts` applies a result to the play record. The spike chunk is 929 kB (247 kB gzip); desktop
  Chromium measured 57 fps in a 390 px tab, and a real phone frame rate is still open.
- Atlas (P6 groundwork) is the third subtile at `/ten-thousand-fleets/atlas/`: sixteen systems and their bodies as
  `src/data/galaxy.ts`, a pannable zoomable SVG galaxy map with an infodex, a chart per system and an equirectangular
  chart per body with its sites at real lat/long. `src/ui/gmap.ts` holds the zoom/pan/orbit maths; `strategic`
  (supply 0–6, yard, note) on each body and `kind` on each lane are the contract the naval layer will read. Design:
  `17-atlas.md`.
- Still open: boarding (now the first-person layer's job) and online multiplayer.

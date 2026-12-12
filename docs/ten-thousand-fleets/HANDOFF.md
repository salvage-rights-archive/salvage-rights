# Ten Thousand Fleets — handoff

Date: 2026-12-01 (updated after the fleet layer). Branch: `main`.
Repo: `salvage-rights-archive/salvage-rights`.

This is the pickup point for the next session, including a cloud session. A short entry point lives at the repo
root in `AGENTS.md`; this file is the detailed handoff.

The game rules and the Tacticalis and Roleplay pages are built and tested. The package is proprietary and must stay that way
until David Niemitz says otherwise in writing.

## 1. Where the work stands

Built:

- A pure TypeScript rules engine for the Ten Thousand Fleets tabletop game.
- Rating-based combat: **weapon rating (AP)** against **defensive rating (AV)**.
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
- The optional-module registry (`rules/extensions.ts`): every mechanic the canon sweep adds is a named module with a
  switch, all on by default. `Ruleset` records a table's choices; `isEnabled` / `withExtension` / `activeExtensions`
  read and write it, and `weaponsFor` / `equipmentFor` / `armourTypesAvailable` / `sampleUnitsFor` hide what is off.
  Personal gear, genemods and intoxicants live in `data/kit.ts`; the R-2 Skiritai, F-2 Tagma and ISS Courier are unit
  records behind `legacy-chassis` / `civilian-hulls`. Documented in `07-equipment.md` §12.
- The fleet layer: `rules/fleet.ts` (four thrust points a tonne, a section per arc with an AV and a breach
  count, three breaches to take a section, the capital critical table, the two loss conditions, the sensor lock,
  point defence once per salvo) and `contact/fleet.ts` (the carrier *Galba* and destroyer *Verina* against a
  Torean ark at 150,000 km, with the ark answering every order). Played at `…/tacticalis/fleet`; design in
  `18-fleet-combat.md`.

Not built:

- Online multiplayer, which is deliberately postponed.
- Vector movement and a battle map for capital ships: the fleet layer holds a range, not a position or heading.
- A printed tile set or map art; the digital board is flat and uses terrain colours.
- RPG advancement, saved character rosters, and multi-crew rosters.
- Final artwork, and the setting's real race names and psychic powers (waiting on David).
- The campaign that strings the first-person layers together: the cockpit, boarding, corridor and convoy each
  have a page (`16-first-person.md`), but nothing carries a lance from one to the next.

### Public site today

- https://salvage-rights-archive.github.io/salvage-rights/ serves `dist/free` from `main`.
- The page carries two family cards: **BattleTech** (GPL) and **Ten Thousand Fleets** (proprietary). Each keeps
  its own license; the free build does not relicense 10KF.
- The BattleTech card is labelled **unofficial** and names the games its tools cover. The 10KF card describes
  the combined-arms, long-range, AP/AV game and carries a proprietary license line.
- The 10KF card is a box with two games now: **Tacticalis** and **Roleplay**. The key art (made with DeviantArt
  DreamUp) sits on the Tacticalis home page; its alt text says it was generated, and the Images page under About lists
  it with its prompt (`src/images.ts`). The old crest is kept for later use.

## 2. The rules in brief

### Check

`2D6` against `8 + range band + target movement + cover − attacker's Gunnery`, clamped to 2–12. Natural 2 fails;
natural 12 hits.

### Damage

Each facing has a AV and an integrity track. Each weapon has a AP and damage.

- `AP ≥ AV`: the damage gets through and reduces integrity. At zero integrity the facing/unit is destroyed.
- `AP < AV`: no damage gets through, but the hit strips 1 AV from that facing. Sustained fire opens armour.
- A penetrating hit with damage ≥ 2 or margin ≥ 5 rolls a critical (weapon, mobility, sensors, power, crew, or
  catastrophic).

### Range

Ground bands: knife 100 m, close 500 m, short 1.5 km, medium 4 km, long 10 km, extreme 40 km, strategic beyond.
Space bands: knife 100 km, close 1,000 km, short 10,000 km, medium 100,000 km, long 300,000 km (one light-second),
extreme 3,000,000 km, strategic beyond.

Weapons must also be inside their own effective range. Mech-scale energy weapons carry a short space range so
zero-G 'Mechs can fight in the knife band; capital guns carry space ranges only.

### Construction and points

Mass budget in tonnes; parts may use less, never more. Chassis fraction by class and speed; armour mass per AV
point; weapons by catalogue mass; batteries at roughly one bank per ten tonnes; fuel by the tonne; 5% support.
Validation reports over-budget mass, unknown weapons/armour, over-max ratings, missing crew, missing speed or
thrust, and negative transport/batteries.

Ground/air points: `mass × 0.5 + weapon mass × 8 + total AV × 2`, times quality (green 0.8, regular 1.0, veteran
1.2, elite 1.5). Spacecraft use a fleet scale: `mass × 0.02 + weapon mass × 0.5 + total AV × 5`.

## 3. File map

| Path | What it is |
| --- | --- |
| `AGENTS.md` | Short entry point for a new/cloud session |
| `packages/family-ten-thousand-fleets/RULES.md` | Player-facing rules reference |
| `src/rules/types.ts` | Unit, weapon, armour, and defence types |
| `src/rules/catalog.ts` | 14 weapons and 5 armour types |
| `src/rules/ranges.ts` | Ground/space band tables and range checks |
| `src/rules/dice.ts` | 2D6 helpers with injectable RNG |
| `src/rules/combat.ts` | `resolveAttack`, AP/AV, criticals, `withDefence` |
| `src/rules/construction.ts` | `buildUnit`, `massOf`, `validateUnit`, `requisitionValue` |
| `src/rules/data.ts` | The sample units, all validating |
| `src/rules/fleet.ts` | Capital rules: thrust per tonne, sections, breaches, criticals, loss, lock, point defence, squadrons |
| `src/contact/fleet.ts` | The fleet action: lock, naval laser, capital salvo, ark return fire, thrust burn |
| `src/ui/FleetPage.tsx` | The fleet board at `…/tacticalis/fleet` |
| `src/rules/rules.test.ts` | 14 tests covering ranges, checks, combat, construction, points |
| `docs/ten-thousand-fleets/` | Design record: game design, construction, delivery plan |
| `docs/ten-thousand-fleets/HANDOFF.md` | This file |
| `LICENSING.md` | Wrapper/component license map and third-party policy |
| `NOTICE` | Wrapper attribution (Chris Fells and the team only) |
| `THIRD_PARTY.md` | Register for third-party creative content and its licenses |

Sample units: T-3 Tyro, A-3 Culverin, FS-3 Kestrel (zero-G), Pronghorn IMV, Saker VTOL, Marine Squad,
Assault Shuttle, ISS Carrier. The fleet layer adds the `iss-destroyer` and `torean-ark` records and 40 t of
fuel on the carrier.

## 4. Verification

Run from the repo root:

```
npm ci
npm run typecheck
npm run lint
node scripts/vitest.mjs run packages/family-ten-thousand-fleets/src/rules
npm run check:editions
```

Last run in this session (1 December 2026, after the fleet layer):

- `npm run check` — exit 0: typecheck, lint, 2,389 tests across 219 files, the three edition gates, and both builds.
- `node scripts/vitest.mjs run` — 219 files, 2,389 tests passed.
- ESLint clean on `rules/fleet.ts`, `contact/fleet.ts` and `ui/FleetPage.tsx`.
- Browser pass on the fleet board at `…/tacticalis/fleet`: locks, misses, point-defence intercepts and ark return
  fire in the log, and two sections taken to three breaches.

Not run in this session: the Playwright suite, and `check:editions` on its own (it runs inside `npm run check`).
The Pages build was published with this commit, so the fleet route is live.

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
   - Playtest the four starter scenarios; tune Requisition, AV stress and turn limits.
   - Give the fleet layer vectors: a heading and a closing rate, so a shot can strike a side section and the ark
     can spend its whole broadside instead of one laser.
   - Playtest the fleet board and tune the destroyer's armour, the ark's breach count and the thrust a turn costs.
   - Draw the printed tile set from `04-terrain-and-maps.md`.
   - Confirm the class lists, powers and cybernetics when David replies; the four people names are already canon.
   - Keep every number in the `src/data/` tables so a fix is a data edit, not a rework.
6. Then run the full `npm test`, `npm run check`, and a browser pass.

## 8. Cautions

- Do not use the Apache-2.0 licence for the 10KF package; the wrapper is Apache, the package is not.
- Do not copy prose or tables from the 10KF archive into the app. The rules and data are our own expression.
- Do not change the credits without a written instruction from David Niemitz and the Salvage Rights Archive Team.
- The AV-stress rule (a non-penetrating hit lowers AV by 1) is a deliberate design choice, not an accident. If
  playtest shows armour stripping too fast, tune the rate rather than removing the AP/AV gate.
- **The docs under `docs/ten-thousand-fleets/` mix line endings.** Most are CRLF, but `14-`, `15-`, `16-` and
  `17-`, `09-manufacturers.md`, `11-setting-reference.md`, `species/torean.md`, `species/README.md`, `HANDOFF.md`, `README.md` and
  `canon-intake.md` are bare LF. An
  anchor written with `\r\n` in it silently matches nothing on an LF file — it cost a failed edit on
  `14-reaction-and-morale.md` in the ch. 89 sweep. Read and write with `newline=''`, take the separator from the
  file itself, and check `text.replace('\r\n', '').count('\n')` before splitting on lines.
- The public build is an aggregate of separately licensed families. Do not describe the whole site as
  "open source", and do not imply official affiliation with BattleTech or its owners.

## 9. Open follow-up

- A reply to David Niemitz's 23 November email is saved in Gmail drafts on `ngcfells@gmail.com`; it has not
  been sent. It asks what licence he wants for his setting/IP, the AP/AV data, and the mech files, and explains
  the wrapper/component structure. Review it before sending.

## 10. Evidence capture, 30 November – 1 December 2026

Three sources were captured and turned into reference docs. All of it is private material: nothing in this
section may go to the public site.

- **Royal Road comments**, all 141 chapters: 6,428 comments, 65 of them David's replies, every author resolved.
  The current readable capture is
  `10KF/story/comments/ten-thousand-fleets-royal-road-comments-ch001-141-captured-2026-12-01.md` (the 1–140 file is
  kept beside it); the scraper output, one JSON per chapter plus the id-to-name maps, sits beside it. The 1–140
  section was regenerated from the JSONs in this pass and matched the earlier file byte for byte, so the generator is
  the same shape the archive already had.
- **Chapter 140**, "Before the Throne": `10KF/story/ten-thousand-fleets-royal-road-ch140-captured-2026-11-30.md`,
  body text only, 17,816 characters.
- **Chapter 141**, "Invitations" (2026-12-01): `10KF/story/ten-thousand-fleets-royal-road-ch141-captured-2026-12-01.md`
  and `10KF/story/chapter-141.json`, body text only, 18,085 characters, plus 14 reader comments on file
  (`story/comments/ch-141.json`) and in the combined Markdown. `10KF/INDEX.md` lists every capture.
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
- Atlas (P6 groundwork) is the third subtile at `/ten-thousand-fleets/atlas/`: twenty-six systems and their bodies as
  `src/data/galaxy.ts`, a pannable zoomable SVG galaxy map with an infodex, a chart per system and an equirectangular
  chart per body with its sites at real lat/long. `src/ui/gmap.ts` holds the zoom/pan/orbit maths; `strategic`
  (supply 0–6, yard, note) on each body and `kind` on each lane are the contract the naval layer will read. Design:
  `17-atlas.md`.
- Still open: online multiplayer, and the campaign that chains the first-person layers together.

## 12. The fleet layer, 1 December 2026

The first-person slice (section 11) had its turn; this pass built the other half of the family — capital ships — and
it is committed and published, so it is on `main` and on the live site.

- `src/rules/fleet.ts` — the capital rules, pure and injectable. `THRUST_PER_TONNE` (four points a tonne) with
  `thrustOf` and `burnThrust`; `warshipFor`, which turns a unit design into a hull of sections, one per arc the
  record carries (six for a destroyer or the ark, the simplified three for a record built that way);
  `BREACHES_PER_SECTION` and `capitalHit`, which is the table's own attack plus an AV, a breach pip and, on a
  penetrating hit, a capital critical; `CAPITAL_CRITICALS` and `capitalCriticalFor`; `shipLost` (reactor or bridge
  destroyed, or the fore section plus two others gone); `sensorLock` (2D6 against 8 + ECM − Piloting);
  `interceptSalvo`; `squadronFor` (a flagship and its escorts, in line or screen).
- `src/contact/fleet.ts` — the action. `createFleetAction` puts the carrier *Galba* and the destroyer *Verina*
  against a Torean ark at `FLEET_KM` = 150,000 km, one light second, which is the naval laser's reach. The orders are
  `lockOn`, `fireLaser`, `launchSalvo` (point defence, then a second lock at impact, then the capital damage),
  `returnFire` and `burn`. Every blue order is answered by one ark shot, so the board can be lost as well as won.
- `src/ui/FleetPage.tsx` — the board, at `…/tacticalis/fleet`, labelled "Fleet action". Each hull shows its
  sections, AV, breach pips, thrust left and point defence; the log is the signals list and the verdict closes it.
- `src/rules/data.ts` — `iss-destroyer` (15,000 t, the canon destroyer mass from ch. 19; six arcs, a naval laser and two point-defence mounts),
  `torean-ark` (300,000 t), and 40 t of fuel on `iss-carrier` so its tank is a real number.
- `docs/ten-thousand-fleets/18-fleet-combat.md` — the rule-to-code table, the one judgement this layer makes, the
  board, and what is deliberately absent.

**The judgement, stated plainly.** The design document says point defence uses "the same AP/AV maths" against the
missile's AV. As this game has one mechanic, that is a 2D6 check at 8 + the missile's rating − the turrets' rating,
clamped to 2–12, where the turrets' rating is their weapon rating plus one per extra mount. It is a reading, not a
quotation; `interceptSalvo` is the single place to change it.

**Bugs worth remembering.**

- `resolveAttack` returns `undefined` when the target record has no arc of the name it is asked for, and this code
  reads `undefined` as "no shot". The ark's fire was silently always a miss until `facingFor` chose `fore` for a
  six-arc hull and `front` for a three-arc one.
- A hull must never be given a section its record has no armour for. Sections are derived from the record, not
  invented; that is also why the destroyer's armour had to be fitted to 15,000 t rather than guessed.

**What the layer does not do** (also in `18-fleet-combat.md`).

- No vectors, map, position or heading. The range is fixed at 150,000 km with both sides closing, so every shot
  strikes the fore section; the document's "vectors, lock, point defence" scenario is two thirds taught.
- The ark answers with one laser, not its four lasers and six capital racks. Its salvos are never launched at the
  player, and damage control, repairs and engineering are absent.
- A squadron records line or screen for display only. Nothing says what a screen changes, and the layer invents no
  bonuses for the fiction's formations.
- A carrier cannot yet launch 'Mechs or marines into the boarding layer, and no scenario hands a space battle to a
  ground one.

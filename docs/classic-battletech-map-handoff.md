# Classic BattleTech map board — handoff

Date: 2026-12-12. Branch in this clone: `freebuff/publishing-salvage-rights-and-multiplayer-servers`.
Repo: `salvage-rights-archive/salvage-rights`, pushed to `main`.

This file is the pickup point for the Classic BattleTech map board. It sits beside
`docs/ten-thousand-fleets/HANDOFF.md`, which covers the other game. **The two games never mix.**
`packages/family-battletech/src/maps/package-boundary.test.ts` fails the build if a 10KF import reaches the
BattleTech maps code.

## 1. Where the work stands

The map board plays Classic BattleTech on a hex map and reads its figures from the printed Total Warfare
rules. It is one page, `packages/family-battletech/src/ui/maps/MapBoardPage.tsx`, at the Classic BattleTech
map route.

It does these things (re-checked against the printed pages on 12 December 2026, branch `map-board-fix`):

- Puts saved 'Mechs, vehicles and infantry on a map, from the device's own records. A 'Mech placed from its
  record carries its Walking MP, Jumping MP (one for each jump jet), heat sinks, whether it may flip its
  arms, its weapons with their locations and mount ids, its armor and internal structure by location, and its
  Critical Hit Table (the record sheet's slots, `maps/critical.ts` `slotsFrom`). A vehicle carries armor by
  location and a tenth of its tons of structure in each (TechManual p. 98), its motive type, engine type,
  CASE and the damage all its ammunition does. A platoon carries its troopers, its armor kit's damage divisor
  and whether it is mechanized. The board places no battle armor.
- Rolls side initiative and keeps a turn: one side moves and fires, then the other side. On a shared table
  only the seat whose side has the turn rolls initiative (once a turn) or ends the turn.
- Moves a unit by movement points: a step costs the ground's cost, plus one for each level changed up or
  down (water's depth counts as levels), plus one for each hexside turned (pp. 48-52). A 'Mech changes at
  most 2 levels a hex, other units 1. A turn in the hex costs 1 MP a hexside (p. 50).
- Walks up to the Walking MP, runs up to the Running MP (Walking MP × 1.5, rounded up; none for infantry),
  or jumps up to the Jumping MP, never two of them in one turn (p. 53). A running unit may not enter water.
  A jump costs 1 MP a hex whatever the ground, and the turn after landing is free.
- Rolls a piloting skill roll for the events of the p. 60 table the board meets: entering Depth 1 water
  (−1), Depth 2 water (0), rubble (0), standing up (0), 20 or more damage in a phase (+1), a gyro hit (+3),
  a hip hit (+2), a leg or foot actuator hit (+1), running with a damaged hip or gyro, jumping with a damaged
  gyro, leg or actuator. Each roll adds the preexisting damage (p. 60: +1 an actuator, +2 a hip in place of
  that leg's actuators, +3 the gyro, +5 a leg destroyed); a quad with four legs gets −2 (p. 59). A destroyed
  gyro or leg, or a leg blown off, is an automatic fall. A shut-down 'Mech or an unconscious warrior fails
  every roll (p. 59). The roll passes on the modified skill or better. The dice come from the turn's seed.
- A failed roll is a fall in the hex (0 levels): the Facing After Fall Table turns the 'Mech and names the
  hit location column, and the damage (p. 68) goes on in groupings of 5; under water it is halved (p. 57).
  Then the warrior rolls to escape 1 point of damage (p. 69), automatically hurt when shut down or out.
- **Stand up** costs 2 MP, a piloting skill roll (none for a quad with four legs) and 1 heat point (pp. 50,
  122, 159). A 'Mech with its gyro destroyed cannot stand (p. 126).
- Critical hits (pp. 124-128): every hit that damages internal structure, and a hit location roll of 2,
  rolls on the Determining Critical Hits Table; each critical hit rolls a slot (1D6, or 1D6 half then 1D6),
  rerolling empty, unhittable (endo steel, ferro-fibrous, CASE) and hit slots, transferring inward when the
  location has none left. 12 blows off a head or limb, or gives three in a torso. Effects: engine (+5/+10 heat
  a turn, three hits destroy; a destroyed side torso's engine slots count), gyro (+3 roll now; second hit an
  automatic fall, +6 to spare the warrior; heavy-duty gyro three hits), sensors (+2, two hits cannot fire),
  life support, cockpit (warrior killed), shoulder (+4), upper and lower arm (+1 each), hip (Walking MP
  halved), leg actuators (−1 MP), weapons (knocked out), heat sinks, jump jets (−1 Jumping MP), ammunition
  (explodes on the structure for shots × damage, 2 points to the warrior; CASE keeps it in the location),
  Gauss rifles (20, light 16, heavy 25, AP 3).
- The warrior (p. 41): a hit to the head, an explosion, a failed fall roll and life support with heat
  15 or more hurt him; every point is a Consciousness Roll; unconscious is immobile and cannot act; he tries
  to wake in a later End Phase; the sixth point kills, and the 'Mech is out.
- Vehicles (pp. 192-198): the vehicle attack direction (front and rear one hexside each), the ground and
  VTOL hit tables, motive damage with its modifiers, the critical hits tables with every effect the board can
  hold (crew, driver, commander, co-pilot, pilot, sensors, stabilizers, engine, fuel tank, ammunition, turret
  jam, lock and blown off, weapon malfunction and destroyed, rotor damage, flight stabilizer, rotors
  destroyed), rotor damage a tenth of the grouping.
- Conventional infantry (pp. 212-217): one box a trooper; the Non-Infantry Weapon Damage Against Infantry
  Table by weapon type, burst-fire dice, double in clear terrain and against mechanized platoons, the armor
  kit's damage divisor (TO:AUE p. 129).
- Fires one weapon at a time, in GATOR order: Gunnery, the attacker's movement mode, the hexes the target
  moved (kept until that side's next turn starts) and +1 if it jumped, woods in and between (three woods
  hexes block, p. 100), partial cover, a prone or immobile target, heat, minimum range, the range band. More
  than 12 cannot hit (the board holds the shot); 2 or less always hits (p. 106).
- Picks the weapon only from those whose firing arc (p. 105) holds the target; arm weapons cover their side,
  flipped arms fire into the rear, a turret fires along its own facing.
- Reads the attack direction from the target's feet (p. 119): front zone 90° each side, rear 30° each side;
  a torso twist never changes it.
- A launcher rolls its own Cluster Hits Table roll (p. 116, every column 2 to 30 and 40); its damage goes on
  in groupings of 5 (LRM, MRM, ATM, rocket launcher) or 2 (SRM, Streak SRM) (pp. 120, 303-304). A Streak that
  hits lands all its missiles; one that misses does not fire and builds no heat (p. 138). Any other weapon
  hits one location whole.
- Damages a 'Mech location by location: armor (rear armor from behind), then internal structure, then the
  next location inward; a destroyed side torso blows off its arm; head or center torso destroyed, three
  engine hits or a dead warrior end it (pp. 121-123, 128).
- **End turn** (`maps/endphase.ts`): first the rolls the phase left waiting, for every unit; then the ending
  side's 'Mechs add their heat (walk 1, run 2, jump 1 a hex with at least 3, weapons fired, standing
  attempts, a damaged engine) less the heat sinks they still have, and torso twists and flipped arms go back
  (pp. 99, 106, 159). Then the heat scale (pp. 159-160): Walking MP −1 to −5 from 5 heat (not jumping), the
  ammunition explosion roll at 19, 23, 28 (the bin with the most damage a shot goes up), the shutdown roll at
  14, 18, 22, 26 and always at 30 (a shut-down 'Mech falls; it is immobile, cannot move or fire, builds no
  heat of its own, restarts on the Avoid roll or by itself below 14); life support damage. Then an
  unconscious warrior tries to wake. Flipping is offered only to a 'Mech built without hand and lower arm
  actuators (p. 106).
- Keeps the board on the device, and can also take a board into the shared table.

## 2. The printed pages it reads

Every figure in the code carries the page it came from. Do not change a figure without the page.

| Page | What it gives | Constant or file |
| --- | --- | --- |
| 40 | A pilot's two skills | `pilot.ts`, `DEFAULT_PILOT` |
| 48-52 | Level change 1 MP a level up or down, at most 2 a hex for a 'Mech; Movement Cost Table (water +1/+3) | `move.ts`, `format.ts` |
| 49-50 | Prone: turn in the hex, no move; stand up 2 MP and a roll; facing change 1 MP a hexside | `move.ts`, `MapBoardPage.tsx` |
| 53 | Movement modes, Running MP, jumping (1 MP a hex, no mixing, not into water) | `move.ts` |
| 57 | A fall under water does half damage | `pilot.ts`, `fallingDamage` |
| 59-60 | Piloting skill roll and its table (the board meets water, rubble, standing) | `pilot.ts`, `PILOTING_EVENTS` |
| 68-69 | Falling damage, the Facing After Fall Table, groupings of 5 | `pilot.ts`, `data/tw-tables.ts` |
| 99, 106 | Torso twist and flipped arms, both reset in the End Phase | `units.ts`, `move.ts`, `endOfTurn` |
| 100 | Three light woods hexes block line of sight | `fire.ts`, `lineOfSight` |
| 105 | Firing arcs by location | `arcs.ts`, `weaponArcs` |
| 106-107 | To-hit roll, GATOR order, attacker and target movement, woods, partial cover | `fire.ts`, `toHitTerms` |
| 116 | Cluster Hits Table, every column 2 to 30 and 40 | `data/tw-tables.ts`, `TW_CLUSTER_PAGE` |
| 117-118 | Attack modifier tables | `data/tw-attack-modifiers.ts`, `TW_ATTACK_PAGES` |
| 119 | 'Mech Attack Direction Diagram and 'Mech Hit Location Table | `arcs.ts`, `data/tw-tables.ts`, `TW_HIT_LOCATION_PAGE` |
| 120, 303-304 | Damage Value groupings by weapon (5 for LRM/MRM/ATM/rocket launcher, 2 for SRM) | `data/tw-tables.ts`, `missileGrouping` |
| 41-42 | Warrior damage, Consciousness Table, waking | `warrior.ts`, `data/tw-damage-tables.ts` |
| 121-123 | Damage resolution, transfer, destroyed locations | `damage.ts` |
| 122 | Leg destruction: falls, 1 MP, no running; quads | `move.ts`, `damage.ts` |
| 124-128 | Critical hits: the table, slots, effects, destroying a unit | `critical.ts`, `damage.ts` |
| 135-136 | Gauss rifles explode; Gauss ammunition does not | `critical.ts` |
| 138 | Streak launchers | `fire.ts` |
| 159-160 | Heat Point Table, heat scale: movement, shutdown, ammunition explosion | `move.ts`, `endphase.ts`, `data/tw-damage-tables.ts` |
| 192-198 | Combat Vehicles: attack direction, hit tables, motive damage, critical hits, VTOLs | `arcs.ts`, `vehicles.ts`, `data/tw-damage-tables.ts` |
| 212-217 | Conventional infantry: troopers, weapon damage against infantry, burst fire, clear terrain | `infantry.ts`, `data/tw-damage-tables.ts` |
| TO:AUE 129 | Infantry armor's damage divisor | `infantry.ts` |

**How to read a page.** Read the page image, not the text extract. The extract loses the table lines and
the diagram. Render the page with `pymupdf` (`get_pixmap(dpi=…, clip=Rect(...))`) to a JPEG in the system
temp folder, then read the image. The book is
`/c/repo/salvage-rights-library/rulebooks/BattleTech - Total Warfare 11th.pdf`, and a printed page number
matches the PDF's own index.

**Do not invent a value.** If the page does not print it, the code says so. For example, an unentered
launcher stops the shot with the sentence "the Cluster Hits Table prints no column for that rack (p. 116). It
prints 2 to 30, and 40." A test asserts that sentence.

## 3. Readings that are not quotations

These are the board's own readings. Each one is written down in the code, and each one is the single place
to change if the table rules otherwise.

- **Attack direction on a boundary** (`arcs.ts`, `attackDirection`). The p. 119 diagram makes a hex on a
  boundary line the target's choice. Our reading: a hex on the front line counts as front, one on the rear
  line as the side. For firing arcs (p. 105), a hex exactly on a line falls in the front arc at 60° and in
  the side arc at 120°.
- **Weapons with no location** (`arcs.ts`). A board kept before weapons carried locations fires its weapons
  as torso weapons into the front and both side arcs. Vehicle weapons: front, side, rear and turret mounts
  fire into their own arc; body weapons into the front and both sides.
- **Movement mode** (`move.ts`). The board does not ask for the mode first: a unit walks until it has spent
  more than its Walking MP, then runs.
- **Turns as halves** (`move.ts`, `endOfTurn`). The board keeps one side's half of a game turn at a time. The
  ending side settles its heat and twists; the starting side gets its MP back and may fire again. A side's
  moves stand through the other side's turn, so the other side's shots read them.
- **Who acts** (`MapBoardPage.tsx`). On a shared table the side that has the turn rolls initiative and ends
  the turn.
- **Woods** (`fire.ts`, `move.ts`). The board's "Woods" is light woods.
- **Partial cover** (`fire.ts`). Only Depth 1 water gives it; the board does not work out cover from a hill or
  building beside the target. Line of sight is flat: levels do not block it.
- **Jumps and water** (`move.ts`). A jump may end over water with a piloting skill roll (p. 53), but the board
  has no end-of-jump moment, so it does not let a jump step into water. A 'Mech in Depth 1 water jumps with
  all its jets, as the board does not know where they are mounted.
- **Falls** (`pilot.ts`). A fall from a failed roll on entering a hex or standing is 0 levels, in that hex. A
  fall into Depth 1 or deeper water is under the surface (a prone 'Mech in Depth 1 is submerged), so halved.
- **Units without location armor** (`damage.ts`). Only a board kept before records were read takes damage on
  one pool (six points per ten tons, at least ten). A missile launcher whose grouping is not entered puts each
  missile on a location of its own.
- **Critical hits** (`critical.ts`). Every ammunition bin is full (the board counts no shots). In a destroyed
  location the slot is rolled as usual and anything but an explosive slot is lost. A critical hit transfers
  whenever no slot of the location can take one. CASE keeps an explosion in its location and the rest is
  lost. Only the Total Warfare Gauss rifles explode; ICE, fuel cell and IndustrialMech engine rules are not
  modeled (every 'Mech engine reads as fusion).
- **When rolls are made** (`pilot.ts`, `endphase.ts`). The board has no separate phases inside a turn, so every
  piloting skill roll a hit or a move calls for, and every automatic fall, waits for the end of the turn of
  the side that acted. A 'Mech already prone has no fall to avoid, so its rolls are dropped. The ammunition
  explosion check comes before the shutdown check. A warrior knocked out tries to wake at the end of his own
  side's next turn. A shut-down 'Mech's piloting skill roll is an automatic fall (p. 60 note), so the
  shutdown itself drops it.
- **Vehicles** (`vehicles.ts`). The front and rear lines of the p. 192 diagram follow the 'Mech reading (front
  line to the front, rear line to the side). The board's vehicles carry no cargo, so a Cargo/Infantry Hit
  moves down the column; the weapon a Weapon Destroyed or Malfunction result strikes is drawn at random; a
  jammed weapon, a turret jam and a stunned crew clear at the end of the vehicle's own turn; a vehicle with its
  crew killed is out of the fight; a VTOL is always over open ground, so Engine Damage is a Driving Skill
  Roll at +4 (pass: lands, immobile). A VTOL's explosion (p. 198), a hover sinking (p. 193) and Driving Skill
  Rolls for motive damage are not modeled; the driving modifiers are kept and shown.
- **Infantry** (`infantry.ts`). The damage divisor divides the troopers the table gives, before the
  doublings. A weapon whose type the table does not name counts as direct fire. Clear terrain is any hex
  without woods, partial cover or a building.
- **Heat sinks** (`move.ts`). A 'Mech whose record gave none sinks 10 a turn.
- **Ground costs and cover** (`format.ts`, `TERRAIN`). Shallow water costs 2 and deep water 4 before the
  depth's levels (p. 52); the other costs and cover marks are the board's reading, kept in one table.
- **Weapon damage** (`weapons.ts`). The equipment table prints "1/Msl" for a missile that does one point,
  and the rack size is the number at the end of the name ("LRM 20" fires twenty).

Not yet modeled: shots fired from ammunition bins, aimed shots at immobile targets (p. 110), physical
attacks, a jump ending in water, Driving Skill Rolls for vehicles, VTOL elevation, battle armor (the board
places none), IndustrialMech and ICE 'Mech engines, optional rules.

## 4. Verification

From the repo root:

```
npm run typecheck
npm run lint
node scripts/vitest.mjs run packages/family-battletech/src/maps packages/family-battletech/src/ui/maps
npm run check
```

**One heavy command at a time.** Every `npm test`, `npm run check` and build goes through
`bash scripts/test-lock.sh <command>`, which takes the directory `/tmp/freebuff-test.lock`. Wait for a busy
lock; do not force it. The rule is in `AGENTS.md`.

Last full run (12 December 2026, after commit `e482ecbe`): typecheck clean, lint clean, 418 tests passed in
`maps`, `ui/maps` and `data`, both builds passed, edition gates passed.

A browser pass was done on the running dev server (`npm run dev -- --host 127.0.0.1 --port 5199`): two units
seeded into IndexedDB `salvage-rights:battletech`, store `kv`, key `board:Crossing at Halden`, then the key
was removed. Seen in the app: the jump button appears and switches, a walked move becomes a jump, the
piloting line reads "Marauder MAD-3R makes a piloting skill roll for the jumped move: Piloting 5 + 2 = 7;
rolled 5, and falls. The fall does 8 points (p. 68).", armour went 20 to 12, the **Stand up** button
appeared, initiative and end turn worked, and there were no console errors. Stop the dev server when the
turn ends.

## 5. File map

| Path | What it is |
| --- | --- |
| `src/maps/format.ts` | The map file, the ground table, the hex geometry, the parser and its checks |
| `src/maps/units.ts` | A board unit, placement, facing, twist, flipped arms, turret, prone, stand up |
| `src/maps/move.ts` | Step cost, the legal steps, the move, the movement left |
| `src/maps/pilot.ts` | Pilot skills, the piloting skill roll, the fall |
| `src/maps/arcs.ts` | Firing arcs, the attack direction, and the hit location column |
| `src/maps/fire.ts` | The shot: reach, arc, line of sight, to-hit number, clusters |
| `src/maps/damage.ts` | Damage by location: armor, structure, transfer, groupings, crits and explosions on a 'Mech |
| `src/maps/critical.ts` | The Critical Hit Table from the record, the roll, slot effects, derived damage state |
| `src/maps/warrior.ts` | Damage to the warrior, Consciousness Rolls, waking |
| `src/maps/endphase.ts` | End of a side's turn: waiting rolls, heat scale, waking |
| `src/maps/vehicles.ts` | Combat Vehicle hit tables, motive damage, critical hits |
| `src/maps/infantry.ts` | Damage to a conventional platoon |
| `src/maps/test-mech.ts` | A small 'Mech with a Critical Hit Table, for the tests |
| `src/maps/weapons.ts` | A weapon's three bands, its damage and its heat, read from the equipment table |
| `src/maps/turn.ts` | Initiative and the turn |
| `src/maps/sample-maps.ts` | The sample maps, including *Crossing at Halden* |
| `src/maps/package-boundary.test.ts` | The test that keeps BattleTech and 10KF apart |
| `src/data/tw-tables.ts` | Cluster Hits Table and 'Mech Hit Location Table, with their pages |
| `src/data/tw-attack-modifiers.ts` | The attack modifier tables, with their pages |
| `src/data/tw-damage-tables.ts` | Critical, consciousness, heat scale, vehicle and infantry damage tables |
| `src/ui/maps/MapBoardPage.tsx` | The page and its buttons |
| `src/ui/maps/MapBoardPage.test.tsx` | The page tests, including a move taken as a jump |
| `src/ui/maps/boardStorage.ts` | The board and the map list kept on the device |

## 6. Git and hosts

- Local branch `freebuff/publishing-salvage-rights-and-multiplayer-servers`; commits are pushed to GitHub
  `main`.
- Recent commits: `17911fd8` (jump as its own move, fall damage, stand up), `3cbbec19` (board test waits for
  the sentence), `0e0033e8` (the move itself is a jump, and the board's rules sentence fixed), `e482ecbe`
  (one heavy command at a time).
- GitHub Pages built and deployed `e482ecbe`. FreeBuff Sites deployed `e482ecbe`.
- **GitLab: nothing.** This clone has only the GitHub remote `origin`. No GitLab mirror URL is known, so no
  GitLab commit or deploy has happened. Ask the user for the URL, add it as a remote, then push `main`.

## 7. Next work, in order

1. Model what section 3 lists as not yet modeled, starting with shots fired from ammunition bins (so an
   explosion does what is left) and Driving Skill Rolls for vehicles.
2. Enter the older editions' tables from `rulebooks-legacy/`, keyed by `rulesetOf(editionId)`. The Compendium
   and Master Rules scans give no extractable text, so these need the page images too.
3. Play a full game on *Crossing at Halden* and tune what feels wrong. Keep each number in a data table, so a
   fix is a data edit.
4. Give the GitLab mirror its commit and deploy when the user gives the URL.

## 8. Cautions

- **Do not mix the games.** No 10KF import, name or rule in `packages/family-battletech`. The boundary test
  enforces this.
- Do not put a figure in the code without its printed page beside it.
- Do not guess at a table value to make a test pass. Write the sentence that says the table is not entered.
- The board is an unofficial aid. Do not imply affiliation with BattleTech or its owners.

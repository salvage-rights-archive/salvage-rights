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

It does these things:

- Puts saved 'Mechs, vehicles and infantry on a map, from the device's own records.
- Rolls side initiative and keeps a turn: one side moves, then the other side, then the turn ends.
- Moves a unit by movement points: a step costs the ground's cost, plus one for each hexside turned, plus
  the level climbed.
- Moves a unit as a **jump** for that move: a **Jump this move / Walk this move** button shows only while
  that 'Mech moves. A jump costs 1 point a hex, whatever the ground (p. 53). The move then needs a
  piloting skill roll at +2 (p. 43).
- Rolls piloting for a run or a jump. A failed roll puts the 'Mech prone and does the fall's damage.
- Gives a prone 'Mech a **Stand up** button.
- Fires one weapon at a time: range band, the target's movement, the woods of its hex, partial cover, the
  shooter's heat and prone state, the arc the shot comes from, and the to-hit roll.
- Splits a hit into groups of five, each group on its own place of the 'Mech Hit Location Table.
- Reads a launcher's tube count on the Cluster Hits Table.
- Twists a torso, flips the arms, rotates a vehicle's turret, and turns to face.
- Refuses a shot into the rear arc unless the arms are flipped, and refuses a shot when a building or a
  cliff blocks the line.
- Keeps the board on the device, and can also take a board into the shared table.

## 2. The printed pages it reads

Every figure in the code carries the page it came from. Do not change a figure without the page.

| Page | What it gives | Constant or file |
| --- | --- | --- |
| 40 | A pilot's two skills | `pilot.ts`, `DEFAULT_PILOT` |
| 43 | Piloting Skill Roll Table: walk +0, run +1, jump +2 | `pilot.ts`, `pilotingModifier` |
| 53 | A jump costs 1 point a hex | `MapBoardPage.tsx`, jump mode |
| 68 | Falling damage: 1 point per 10 tons rounding up × (levels + 1) | `pilot.ts`, `TW_FALLING_PAGE`, `fallingDamage` |
| 98 | Torso twist, flipped arms, a turret's own facing | `arcs.ts`, `fire.ts`, `units.ts` |
| 113 | Cluster Hits Table, racks 2/4/5/6/8/10/15/20/30/40 | `data/tw-tables.ts`, `TW_CLUSTER_PAGE` |
| 117 | Range, target movement, woods, partial cover, prone; attacker movement | `data/tw-attack-modifiers.ts`, `TW_ATTACK_PAGES` |
| 118 | Range modifiers 0/+2/+4 and the heat row | `data/tw-attack-modifiers.ts` |
| 119 | 'Mech Attack Direction Diagram and 'Mech Hit Location Table | `arcs.ts`, `data/tw-tables.ts`, `TW_HIT_LOCATION_PAGE` |

**How to read a page.** Read the page image, not the text extract. The extract loses the table lines and
the diagram. Render the page with `pymupdf` (`get_pixmap(dpi=…, clip=Rect(...))`) to a JPEG in the system
temp folder, then read the image. The book is
`/c/repo/salvage-rights-library/rulebooks/BattleTech - Total Warfare 11th.pdf`, and a printed page number
matches the PDF's own index.

**Do not invent a value.** If the page does not print it, the code says so. For example, an unentered
launcher stops the shot with the sentence "the board has no column for that rack on the Cluster Hits Table
(p. 113)". A test asserts that sentence.

## 3. Readings that are not quotations

These are the board's own readings. Each one is written down in the code, and each one is the single place
to change if the table rules otherwise.

- **The arc of every hex** (`arcs.ts`). The diagram draws a front band and a rear band and marks the two
  rear-corner hexes "target's choice". The board gives the front 3 hexes, the rear 1 hex, and each rear
  corner to the side it lies on. The book prints no hex count, so this is a reading. **Still open:** confirm
  it with David or a printed ruling.
- **Ground costs and cover** (`format.ts`, `TERRAIN`). The map's own costs for shallow water, deep water,
  woods, rubble and so on are the board's reading, kept in one table.
- **Weapon damage** (`weapons.ts`). The equipment table prints "1/Msl" for a missile that does one point,
  and the rack size is the number at the end of the name ("LRM 20" fires twenty).
- **A jumped 'Mech that falls** counts as 0 levels on p. 68, so its fall does the base damage only.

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
| `src/maps/pilot.ts` | Pilot skills, the piloting skill roll, the fall's damage |
| `src/maps/arcs.ts` | The arc a shot comes from, and the hit location column |
| `src/maps/fire.ts` | The shot: reach, line of sight, to-hit number, clusters, damage |
| `src/maps/weapons.ts` | A weapon's three bands, its damage and its heat, read from the equipment table |
| `src/maps/turn.ts` | Initiative and the turn |
| `src/maps/sample-maps.ts` | The sample maps, including *Crossing at Halden* |
| `src/maps/package-boundary.test.ts` | The test that keeps BattleTech and 10KF apart |
| `src/data/tw-tables.ts` | Cluster Hits Table and 'Mech Hit Location Table, with their pages |
| `src/data/tw-attack-modifiers.ts` | The attack modifier tables, with their pages |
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

1. Confirm the p. 119 zone split (front 3, rear 1, each rear corner to its own side) with David or a printed
   ruling. If the answer differs, change `arcs.ts` only.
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

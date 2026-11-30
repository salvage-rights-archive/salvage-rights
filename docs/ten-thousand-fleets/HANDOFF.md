# Ten Thousand Fleets — handoff

Date: 2026-11-30. Branch: `main`. Repo: `salvage-rights-archive/salvage-rights`.

This is the pickup point for the next session, including a cloud session. The game rules are built and tested;
the app UI is not built. The package is proprietary and must stay that way until David Niemitz says otherwise in
writing.

## 1. Where the work stands

Built:

- A pure TypeScript rules engine for the Ten Thousand Fleets tabletop game.
- Rating-based combat: **weapon rating (WR)** against **defensive rating (DR)**.
- Long-range bands in kilometres, for ground and space.
- Mass-based construction for every requested class: 'Mechs (ground and zero-G), infantry, ground vehicles,
  VTOLs/air, small craft, and warships.
- Validation, Requisition points, a starting weapon/armour catalogue, and worked units for every class.
- A player-facing rules reference and updated design documents.

Not built:

- Any UI, route, builder page, record sheet, or print layout.
- The family manifest is still `ready: false` with no game routes.
- Hex movement, initiative, terrain, scenario objectives, live ammo/battery tracking, and boarding procedures.
- A playable 10KF screen. The public `free` build now carries the family as a coming-soon tile, with its
  crest and proprietary license line; the tile is not a link because the family has no game routes yet.
- A 10KF record sheet, builder or table interface. The standalone `ten-thousand-fleets` edition builds,
  but it is not the edition currently deployed.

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

Last run in this session:

- `npm run typecheck` — exit 0.
- `npm run lint` — exit 0.
- focused Vitest suite — 26 tests passed (the 14 rules tests plus the edition-pin and family-package tests).
- `npm run build:free` — exit 0; the public GPL build contains BattleTech only.
- `npm run build:tkf` — exit 0; the proprietary 10KF build is clean.
- `npm run check:editions` — exit 0 for `free`, `ten-thousand-fleets`, and `dev`.
- `npm run check` — exit 0: typecheck, lint, 2,037 tests across 164 files, the edition gates, and both builds.

Not run in this session: browser/Playwright tests or a deploy. The UI does not exist yet, so there is nothing to
click through.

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
- This handoff and the licensing changes are committed and pushed with the session's final commit.
- The base ruleset commit is `71db4a1` ("Build the Ten Thousand Fleets core ruleset").
- Pages deploys `dist/free` from `main` through `.github/workflows/pages.yml`. That build carries BattleTech
  and the 10KF coming-soon tile. `npm run build:tkf` builds the standalone proprietary 10KF edition for
  later hosting; no separate 10KF host is configured yet.

## 7. Next cloud session

1. Clone the repo and confirm `main` contains `docs/ten-thousand-fleets/HANDOFF.md`, `packages/family-ten-thousand-fleets/RULES.md`, and
   `src/rules/`.
2. Run `npm ci`, then the verification commands in section 4.
3. Read `RULES.md` and the design docs before changing numbers; the rules tests encode the current intent.
4. Confirm the split: `npm run build:tkf` builds the proprietary site; `npm run build:free` must not contain 10KF.
5. Build the app layer next:
   - Add game routes to the family manifest (`home`, `rules`, `builder`, `force`, `play`, `print`).
   - Build the unit builder on `buildUnit` and `validateUnit`; show findings live but allow saving an illegal record.
   - Add the record sheet and print layout.
   - Add force roster totals from `requisitionValue`.
   - Add a turn tracker for integrity, DR, battery, and ammo.
6. Add the table procedures still missing: movement/terrain, initiative, scenarios, boarding.
7. Then run the full `npm test`, `npm run check`, and a browser pass.

## 8. Cautions

- Do not use the Apache-2.0 licence for the 10KF package; the wrapper is Apache, the package is not.
- Do not copy prose or tables from the 10KF archive into the app. The rules and data are our own expression.
- Do not change the credits without a written instruction from David Niemitz and the Salvage Rights Archive Team.
- The DR-stress rule (a non-penetrating hit lowers DR by 1) is a deliberate design choice, not an accident. If
  playtest shows armour stripping too fast, tune the rate rather than removing the WR/DR gate.

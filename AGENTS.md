# Salvage Rights — start here

This repository is the Salvage Rights tabletop-tools app. The active work is **Ten Thousand Fleets (10KF)**.

## Read first

1. `docs/ten-thousand-fleets/HANDOFF.md` — detailed state, rules summary, file map, verification, and next steps.
2. `packages/family-ten-thousand-fleets/RULES.md` — player-facing rules reference.
3. `LICENSING.md` — wrapper/component licensing map.
4. `THIRD_PARTY.md` — register for third-party creative content.

## Current state (2026-11-30)

- The 10KF rules engine is built and tested in `packages/family-ten-thousand-fleets/src/rules/`: 14 rules tests, combat, ranges, construction, Requisition points, and eight worked units.
- There is **no 10KF UI yet**: no routes, builder, record sheet, print layout, force roster, or table tracker. The family manifest is still `ready: false`.
- The public site is https://salvage-rights-archive.github.io/salvage-rights/. It serves the `free` edition with the BattleTech tools and the 10KF coming-soon tile.
- The 10KF tile uses AI-generated placeholder key art until David supplies final artwork; the card credits it as placeholder.
- Latest work commits: `b817a64` (tile blurbs) and `39d04c3` (placeholder key art) on `main`.
- `npm run check` passes: typecheck, lint, 2,037 tests, edition gates, and both builds.
- `.github/workflows/pages.yml` deploys `dist/free` from `main`; the latest Pages run completed successfully.

## License guardrails

- `packages/family-ten-thousand-fleets` and `docs/ten-thousand-fleets` are **proprietary, all rights reserved** (`UNLICENSED`). Do not relicense them, remove notices, or add an open-source licence.
- David Niemitz owns the setting, names, designs, artwork, and story. The Salvage Rights Archive Team, led by Chris Fells, owns the original rules, code, and documentation.
- The repository wrapper is Apache-2.0; each component keeps its own licence. `family-battletech` is GPL-3.0-or-later.
- Third-party CC/GPL material keeps its own licence and must be recorded in `THIRD_PARTY.md`. GPL cannot enter the 10KF build.
- Do not copy prose or tables from the 10KF archive into the app; the rules and data are our own expression.

## Next task

Build the 10KF app layer on top of the tested rules:

1. Add game routes to the family manifest (`home`, `rules`, `builder`, `force`, `play`, `print`) and flip `ready`.
2. Build the unit builder on `buildUnit` and `validateUnit`; show findings live but allow saving an illegal record.
3. Add the record sheet, print layout, force totals from `requisitionValue`, and a turn tracker for integrity, DR, batteries, and ammo.
4. Add the missing table procedures: movement/terrain, initiative, scenarios, and boarding.
5. Verify with `npm run check` and a browser pass.

## Open follow-up

A reply to David Niemitz's 23 November email is saved in Gmail drafts on `ngcfells@gmail.com` — **not sent**. It asks what licence he wants for his setting/IP, the AP/AV data, and the mech files, and explains the wrapper/component structure.

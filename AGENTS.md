# Salvage Rights — start here

This repository is the Salvage Rights tabletop-tools app. The active work is **Ten Thousand Fleets: Tacticalis**.

## Read first

1. `docs/ten-thousand-fleets/HANDOFF.md` — detailed state, rules summary, file map, verification, and next steps.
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

## Shared tables (11 December 2026)

- `packages/shared/src/table.ts` is the contract: two seats, a view, an action and a result; the state carries a seed
  so both devices roll the same dice. `table-room.ts` holds the code, the seat and the version rules.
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

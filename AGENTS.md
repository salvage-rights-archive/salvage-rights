# Salvage Rights — start here

This repository is the Salvage Rights tabletop-tools app. The active work is **Ten Thousand Fleets: Tacticalis**.

## Where the work goes (every agent, every time)

- **Commit to both hosts.** A commit is not done until it is on GitHub (`salvage-rights-archive/salvage-rights`) and on
  the GitLab mirror. Push both remotes in the same turn as the commit.
- **Deploy to both sites.** A deploy is not done until it is on GitHub Pages and on FreeBuff Sites. The app is
  published on both, and only the FreeBuff site runs the shared-table server, so a Pages-only deploy leaves the two
  copies out of step.
- Say in the final message which of the two got the commit or the deploy, and which did not.

## Read first

1. `docs/ten-thousand-fleets/HANDOFF.md` — detailed state, rules summary, file map, verification, and next steps.
2. `docs/classic-battletech-map-handoff.md` — the Classic BattleTech map board: what it plays, the printed pages
   it reads, and what is still open. The two games never mix.
2. `packages/family-ten-thousand-fleets/RULES.md` — player-facing rules reference.
3. `LICENSING.md` — wrapper/component licensing map.
4. `THIRD_PARTY.md` — register for third-party creative content.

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
- Succession Wars is now a ready game with a home page and a shared table. Games are text tables, not maps: the
  war-room game lists worlds and pays for attacks rather than drawing the Inner Sphere.

## One heavy command at a time (12 December 2026)

Several npm test, check or build runs at once crash this computer. Bash `flock` does not exist on Windows, so the lock is
`scripts/test-lock.sh`, and the `test`, `check` and `build` scripts in `package.json` already take it.

- **Every agent and every turn:** run a heavy command only through `bash scripts/test-lock.sh <command>`. Never start a
  second heavy command in the background or in a parallel shell.
- The lock is `/tmp/freebuff-test.lock`, a directory: the script waits up to 30 minutes, then says `BUSY` and exits 75.
  Wait for the lock; do not force it. If it stays busy, tell the user and stop.
- The script removes the lock when the command ends, fails or is stopped. A command already under the lock runs straight
  away, so `npm run check` can call `npm test` and `npm run build:free` without waiting on itself.
- Git and file edits take no lock.
- Stop any local dev server (for example `127.0.0.1:5199`) when a turn ends, unless the user says to keep it, and do not
  keep a browser session open between turns.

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

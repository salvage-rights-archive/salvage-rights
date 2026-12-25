# Shared tables

How online play is built (11 December 2026). Moved from `AGENTS.md`.

- `packages/shared/src/table.ts` is the contract: seats, a view, an action and a result; the state carries a dice seed.
  The server runs the rules (`table/server-rules.ts`, built into `deploy/sites/table-rules.js`): a device sends an
  action, never a state. The Classic map board is the one exception until its rules leave the page.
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

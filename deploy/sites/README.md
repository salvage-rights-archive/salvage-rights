# Publishing on FreeBuff Sites

The site ID is `3c9a6f42-8b1d-4e57-a7c2-5f0d94b8e2a6`. Production: https://salvage-rights-08xnrt.freebuff.site
Preview: https://salvage-rights-08xnrt-preview.freebuff.site

## The build

FreeBuff Sites serves the site from the root, not from `/salvage-rights/`, so the build must be made with
`SITE_BASE=/`. GitHub Pages keeps the subfolder from `site.config.json`.

```
SITE_BASE=/ npm run build:free
rm -f dist/free/.nojekyll          # a hidden file; Sites refuses to upload it
```

In Git Bash on Windows, add `MSYS2_ENV_CONV_EXCL=SITE_BASE` to that line. Without it, Git Bash turns
`SITE_BASE=/` into the Git install path, and the built page asks for its scripts at `/Users/...`. Check
that `dist/free/index.html` starts its script with `/assets/` before you deploy.

Then deploy `deploy/sites/manifest.json` (the Worker is `deploy/sites/worker.js`; it answers a deep link with
the app shell). Do not put the realtime helper in `freebuff-realtime/` in this manifest: it is for local tests only.

## The shared tables

`deploy/sites/worker.js` is the table server. It needs the D1 binding `DB` in **both** environments:

```
sites_setup { action: "add_storage", kind: "d1", name: "DB", environment: "preview" | "production" }
```

The server makes its own `tables` table on first use. The routes are:

| Route | What it does |
| --- | --- |
| `POST /api/table/new` | `{game, name, options?}` → `{code, seat: 0, token}`. A war pack names its pack: `options: {packId}` |
| `POST /api/table/join` | `{code, name}` → `{code, seat, token, state, version}`; the server writes the name into the table |
| `GET /api/table/state` | `?code=&token=` → the table, the seats and this device's seat |
| `POST /api/table/action` | `{code, token, version, action}`; → `{version, state}`; an action the game does not allow is 403, a stale version is 409 |
| `POST /api/table/reset` | `{code, token, version}`; only seat 0 may reset a war pack or a map board |
| `POST /api/table/seat` | `{code, token, do, seat?}`: `start`, `wait`, `leave`, or `computer` for a dropped player's seat |
| `GET /api/table/health` | `{ok, tables}`; 503 when the database is missing |

The Classic map board is the game `classic-board`: `new` takes `options: {map, mapFile?, edition?, options?, scenario?}`,
and each action is `{seat, id: "board", order}`, checked and played by the board's own rules. A `classic` room that an
older page opened with a `state` holding a `board` still keeps the state sent to it, until it expires.

Stale rate counters are swept whenever any counter opens a fresh window (at most 50 a time, by an index on the window's
end), and stale tables whenever a table is made. A Cron Trigger (`"triggers": { "crons": ["0 * * * *"] }` in the
Wrangler config) would also run the Worker's `scheduled` sweep; none is set up here.

The limits, the 14-day expiry and the cross-origin headers are pinned by `tests/table-server.test.ts`, which runs the
real Worker against an in-memory SQLite database. A player who wants a server of their own follows
`docs/host-your-own-table.md`.

A war pack seats one player for each side it plays (2 to 11); the computer plays a side nobody has taken. The other
games seat two.

The server runs the rules. `npm run build:free` writes `deploy/sites/table-rules.js` from
`packages/family-battletech/src/table/server-rules.ts` (`node scripts/build-table-rules.mjs` does only that), and
`worker.js` imports it, so build before you deploy. A seat's token is kept as its SHA-256.

## Two sites, one server

The app is published twice: here and on GitHub Pages. Only this site keeps tables. A page on either site asks
`GET /api/table/health` at each place in turn (`packages/family-battletech/src/table/servers.ts`), keeps the first
that answers for an hour, and prints the host it is using.

Two lists must agree when a server is added:

- the page: `TABLE_SERVERS` in `packages/family-battletech/src/table/servers.ts`;
- the server: `OTHER_APP_ORIGINS` in `deploy/sites/worker.js` (which site may call it).

The browser policy needs no entry: a build with a shared table lets the page reach any https address, so a player can
name a server of their own in the Table server box (`packages/host/vite/csp-plugin.ts`, `connect-src`). A player who
names one uses that server and no other.

A server without the `DB` binding answers 503 on `/api/table/health`, so pages skip it and use the next one.

## Checking it

The table routes answer without a browser:

```
node -e 'const r = await fetch("https://salvage-rights-08xnrt-preview.freebuff.site/api/table/new", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({game: "classic", name: "Alice", state: {seed: 1, log: []}})}); console.log(r.status, await r.json())' --input-type=module
```

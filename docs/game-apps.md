# Games as apps of their own

A game can be built in a repository of its own and placed beside the wrapper, in one folder of the same site:

```
/salvage-rights/              the wrapper (and the families still built into it)
/salvage-rights/<game id>/    a game's own build
```

The wrapper holds none of the game's code. It reads one description file. No game is placed this way yet; BattleTech is still built in.

## Placing a game

One line in `site.config.json`:

```json
"modules": [{ "id": "my-game", "version": "1.2.0", "from": "builds/my-game" }]
```

`from` is the folder of the finished build, from the repository root. `vite build` checks it, copies it to `dist/<edition>/<id>/` and writes
every description to `modules.json` at the root of the site. To update a game or go back a version, change this line. The build stops, and
names each problem, when the version, the id or the base path does not match, when a file is missing, or when the address or the database
name is taken. The code is `packages/host/vite/modules-plugin.ts`.

## What a game's build must have

- **`index.html`**, built for the base path `<site base>/<id>/`. GitHub Pages and FreeBuff Sites have different site bases
  (`/salvage-rights/` and `/`), so each needs a build of its own.
- **`module.json`**, the description. Its type is `ModuleDescription` in `packages/shared/src/module.ts`:

  ```json
  {
    "format": 1,
    "id": "my-game",
    "name": "My Game",
    "blurb": "One line for the tile.",
    "version": "1.2.0",
    "base": "/salvage-rights/my-game/",
    "bytes": 1200000,
    "license": "Apache-2.0",
    "picture": { "src": "tile.jpg", "alt": "What it shows.", "credit": "Who made it" },
    "pages": [{ "path": "", "label": "Home", "section": "play" }],
    "storage": { "name": "my-game", "privateKeys": [] }
  }
  ```

- **`sw.js`**, its own offline worker, registered with its own folder as the scope.

## Living beside the other apps

All the apps share one origin, so they share the browser's storage. Each keeps to its own:

- **Caches** start with `sr-app:<id>:`. The prefixes `sr-shell-` and `sr-ocr-` are the wrapper's: it deletes them on an update or a reset.
- **The worker** deletes only caches with its own prefix. A reset unregisters only the worker whose scope is the app's own folder.
- **Saved work** is in the database `salvage-rights:<storage name>`, version 1, with one object store called `kv`. "Back up everything" reads
  and restores it, except the `privateKeys`. It also finds the databases of games the site no longer has.
- **The names `host` and `digests`** are the wrapper's databases.
- **Other browser storage** (`localStorage`, `sessionStorage`) needs the game's id in its keys. The one shared key is `sr-redirect`, below.
- **Deep links.** An unknown address under the game's folder goes to the game's front page. On GitHub Pages `404.html` leaves the full
  address in `sessionStorage` under `sr-redirect`: the game reads it, removes it and restores the address. FreeBuff Sites serves the front
  page at the address itself.

`packages/host/e2e/game-apps.spec.ts` checks all of this with two made-up games.

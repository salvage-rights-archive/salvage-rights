# Games as apps of their own

A game is built in a repository of its own and placed beside the wrapper, in one folder of the same site:

```
/salvage-rights/              the wrapper: front page, Modules page, settings, backups
/salvage-rights/<game id>/    a game's own build
```

The wrapper holds none of the game's code. It reads one description file.

## Placing a game

One entry in `site.config.json`:

```json
{
  "id": "my-game",
  "version": "1.2.0",
  "from": "games/my-game",
  "source": {
    "repository": "salvage-rights-archive/my-game",
    "commit": "the full id of a commit",
    "build": "build",
    "output": "dist/my-game"
  }
}
```

`npm run games -- pages` takes that commit from GitHub, installs what its `package-lock.json` names, runs its npm script `build` with `SITE_BASE` set to
the site's base path, and puts the folder `output` in `from`. A commit's id stands for its exact files, so the same entry always gives the same game.
`root` does the same for a site at the root of its address, such as FreeBuff Sites. To try a version before it is pushed, add
`--from <folder that holds the games' repositories>`. The game's repository must be public.

`npm run build` then checks the game, copies it to `dist/site/<id>/` and writes every description to `modules.json` at the root of the site. The build
stops, and names each problem, when the version, the id or the base path does not match, when a file is missing, or when the address or a database
name is taken. The code is `packages/host/vite/modules-plugin.ts`.

To update a game or go back a version, change `version` and `commit`. Every published change gets a new version number.

`"wasBuiltIn": true` is for a game that was part of the wrapper before it had an app of its own. See "Devices that had the game built in".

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
    "about": "about",
    "oldPages": [{ "from": "about/my-page", "to": "about/my-page" }],
    "dispatches": [{ "date": "2026-12-26", "kind": "added", "title": "What is new", "text": "One or two sentences." }],
    "storage": { "name": "my-game", "privateKeys": [], "downloads": [], "localKeys": ["sr-my-game-"] }
  }
  ```

  - `about` is the game's own page about itself: credits, licenses and whom to write to.
  - `oldPages` are addresses from the root of the site that moved into the game. The wrapper sends each one on, with its query.
  - `dispatches` is the news on the game's tile, newest first.
  - `storage.downloads` names further databases that hold only downloads. Removing the game deletes them, and no backup holds them.
  - `storage.localKeys` says how the game's `localStorage` and `sessionStorage` keys start. They go when a player removes the game with its saved
    work.

- **`sw.js`**, its own offline worker, with its own folder as the scope. It downloads no hidden file (a name that starts with a dot): GitHub
  Pages does not publish those, and one missing file stops the whole download. The build refuses such a game. An update should take the files that
  have not changed from the version on the device, as the wrapper's own worker does (`packages/host/vite/pwa-plugin.ts`).
- **`bytes`** counts every file the worker keeps. Players see it as the space needed before they add the game.

## Added, updated, removed

- **A game counts as added when its own worker is registered** for its own folder. There is no other record. The game registers its worker only when
  the player asks for it, in the game or on the Modules page, and never on a plain visit.
- **`GET_VERSION`**, `SKIP_WAITING` and `KEEP_FILES` are the messages a worker answers. `GET_VERSION` answers with its version on the port that comes with
  it. `SKIP_WAITING` makes a waiting version take over; the wrapper sends it when the player presses Update. `KEEP_FILES` fetches the game's files
  into its cache again and answers `true` or `false` on the port: a game that is removed and added again while one of its pages is open gets the
  same worker back, without its files.
- **Progress.** While it downloads, a worker tells `{ done, total }` in files, and `null` when it is over, on the `BroadcastChannel` `sr-app:<id>:progress`.
  The wrapper and the game show a bar with it; a game that tells nothing is only said to be on its way. A download that sends nothing for 30 seconds is
  asked for again.
- **A new version waits** while a page of the game is open, until the player accepts it. If the browser closes first, the waiting version is the only one it has the next time. It is then sent
  `SKIP_WAITING` at once, because the browser by itself starts it no sooner than a page of the game is opened.
- **Removing** unregisters the worker and deletes its caches and `downloads`. Saved work stays unless the player ticks the box that deletes it.
- **Devices that had the game built in** get it added once without asking, unless the player had hidden it. `localStorage` holds `sr-moved:<id>` once that is
  done. The wrapper does it, or the game, whichever opens first.

## Living beside the other apps

All the apps share one origin, so they share the browser's storage. Each keeps to its own:

- **Caches** start with `sr-app:<id>:`. The prefix `sr-shell-` is the wrapper's: it deletes those on an update or a reset. An update also deletes
  `sr-ocr-`, which only older versions made.
- **The worker** deletes only caches with its own prefix. A reset unregisters only the worker whose scope is the app's own folder.
- **Saved work** is in the database `salvage-rights:<storage name>`, version 1, with one object store called `kv`. "Back up everything" reads
  and restores it, except the `privateKeys`. It also finds the databases of games the site no longer has.
- **The database `host`** is the wrapper's. Its `settings` record holds the theme, which every game follows; a game that writes there keeps the parts it
  does not know.
- **Other browser storage** (`localStorage`, `sessionStorage`) needs the game's id in its keys. The shared keys are `sr-redirect`, below, and
  `sr-moved:<id>`, above.
- **Deep links.** An unknown address under the game's folder goes to the game's front page. On GitHub Pages `404.html` leaves the full
  address in `sessionStorage` under `sr-redirect`: the game reads it, removes it and restores the address. A host that answers every unknown address with the
  wrapper's front page gets the same result: the wrapper sees that the address is a game's and sends the visitor on in the same way.

`packages/host/e2e/game-apps.spec.ts` and `modules.spec.ts` check all of this with two made-up games.

# Salvage Rights

Battlefield recovery and salvage for mecha tabletop games. We recover and salvage the units, equipment and rules of mecha games, edition by edition, so they are not lost. Then we give you the tools to build with them and play them, on whatever you have in your hand.

## Running it

You need Node.js 26 (22.22 and 24 also work). The repository pins it for Volta in `package.json` and for nvm and
fnm in `.nvmrc`, so a Node version manager picks the right one for you.

```
npm ci
npm run games -- pages
npm run dev
npm run check
```

`npm run games -- pages` builds each game from its own repository into `games/`. The build needs them; the tests and the type check do not.

The type check runs on TypeScript 7 (the `typescript-7` package). TypeScript 6 is also installed, because the lint
tooling does not support version 7 yet; it can go when that changes.

## The games

Salvage Rights is the app that holds the games: the front page, the Modules page, the settings and the backups. Each game is an app of its own, in its
own repository, and sits in its own folder of the site.

| Game | Repository | Address |
| --- | --- | --- |
| BattleTech | [salvage-rights-battletech](https://github.com/salvage-rights-archive/salvage-rights-battletech) | `/battletech/` |

On the Modules page a player can **try** a game online, **add** it to keep it on the device and use it offline, **update** it when they choose, and
**remove** it. Removing a game keeps the saved work unless the player asks to delete it too. "Back up everything", in Settings, covers every game.

The list of games is `modules` in `site.config.json`: the version of each and the commit of its repository it is built from. To publish a new version of a game,
push it in its own repository and change its entry here. [`docs/game-apps.md`](docs/game-apps.md) says what a game's build must have.

`archive/` holds pages and sources of old BattleTech sites. It is not part of the app.

## Tests

`npm run check` runs the type check, lint and the unit tests, and builds the site. It does not run the browser tests.

`npm run check:quick` is the check for a single change: the type check, lint on the changed files, the unit tests that
import a changed file and the build. A push to `main` runs it (`.github/workflows/pages.yml`)
against the last commit that passed. A new version number alone does not make it run everything. The whole unit suite and the browser tests run once a day in
`.github/workflows/nightly.yml`, and by hand when a change is major (`npm run major-change` says so; `npm run
check:ship` picks the right check). See `AGENTS.md`, "Tests".

- `npm run test:e2e` builds the site with two made-up games, serves it the way GitHub Pages does and runs the
  Playwright specs in `packages/host/e2e/` in Chromium. The first time, run `npx playwright install chromium`.
- `npm run test:e2e:all` also runs Firefox and WebKit. It needs `npx playwright install` first.
- `npm run e2e:changed` runs only the specs mapped to the files you changed (plus the shell smoke test).

On Windows, `npm test` works from any path. Calling `npx vitest` directly, or an editor's Vitest extension, can still
fail with "failed to find the current suite" when the folder was opened with a lowercase drive letter (`c:\...`). The
fix is to open it as `C:\...`.

## The two sites

`npm run build` writes the site to `dist/site`, for the base path in `site.config.json` (GitHub Pages). For a site at the root of its address, such as
FreeBuff Sites, run `npm run games -- root` and build with `SITE_BASE=/`. The table server and the steps for FreeBuff Sites are in the BattleTech
repository (`deploy/sites/README.md`).

A push that leaves the finished site as it is, such as a change to a test or to this page, uploads nothing to GitHub Pages. On a device that has the app,
an update downloads only the files that changed.

## Security and privacy

The app has no accounts. What you make stays in your browser's storage. A game may offer more, such as a shared table; its own page about itself says
what leaves the device. The built pages carry a Content Security Policy (`packages/host/vite/csp-plugin.ts`) that allows only the site's own files. To report a security
problem, open an [issue](https://github.com/salvage-rights-archive/salvage-rights/issues) without the details and we
will arrange a private way to send them.

## Packages and licenses

The repository wrapper is Apache-2.0, copyright © 2026 **Salvage Rights Archive Team**. Each package keeps its own license; the wrapper does not relicense any component. See [`LICENSING.md`](LICENSING.md) for the component map and the third-party rules.

| Package | License |
| --- | --- |
| `packages/shared` | Apache-2.0 |
| `packages/host` | Apache-2.0 |
| Third-party material | Its own license, recorded in [`THIRD_PARTY.md`](THIRD_PARTY.md) |

Each game has a license of its own, in its own repository. BattleTech is under the GNU General Public License, version 3 or later.

## Credits

The repository wrapper is © 2026 **Salvage Rights Archive Team**, under Apache-2.0.

These tools are built with AI assistance.

## Artwork

Some pictures in the app were generated with AI image tools. The Images page (About, then Images) lists the pictures of this app, and each game lists its own: where
it appears, the tool it was made with and its prompt. If you are an artist, or hold the rights to a piece, and can let us
use it legally, we would be glad to show it and credit you. To offer a piece, start a thread in
[Discussions](https://github.com/salvage-rights-archive/salvage-rights/discussions) or open an
[issue](https://github.com/salvage-rights-archive/salvage-rights/issues).

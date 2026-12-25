// A site with the wrapper and two small made-up games in folders of their own, put together the way the build does it
// (vite/modules-plugin.ts), for the specs that check that the apps leave each other alone.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { RequestListener } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { ModuleDescription } from "@salvage-rights/shared";
import { notFoundPage } from "../vite/csp-plugin";
import { findModules, placeModules } from "../vite/modules-plugin";
import { gameCachePrefix, writeServiceWorker } from "../vite/pwa-plugin";
import { BASE_PATH } from "./urls";

const repoRoot = resolve(import.meta.dirname, "../../..");
const BASE = `${BASE_PATH}/`;
export const GAMES = ["yard-one", "yard-two"] as const;
export type Game = (typeof GAMES)[number];

const page = (id: string, words: string) => `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><title>${id}</title><link rel="icon" href="data:," /></head>
<body><h1>${id} ${words}</h1><p id="address"></p><script src="${BASE}${id}/app.js"></script></body></html>
`;
/** What every game's front page does: restore the address the 404 page left, and register its own worker. */
const script = (id: string) => `const base = ${JSON.stringify(`${BASE}${id}/`)};
const wanted = sessionStorage.getItem("sr-redirect");
if (wanted !== null && wanted.startsWith(base)) {
  sessionStorage.removeItem("sr-redirect");
  history.replaceState(null, "", wanted);
}
document.getElementById("address").textContent = location.pathname;
navigator.serviceWorker.register(base + "sw.js", { scope: base });
`;

export interface GameSite {
  /** The site's address, with its base path and no closing slash. */
  url: string;
  /** Publishes the wrapper with the games beside it. Before the first call the site is the wrapper alone, as it was before the split. */
  addGames(): void;
  /** Publishes a new version of one app: its front page says `words`. */
  update(app: "wrapper" | Game, words: string): void;
  close(): Promise<void>;
}

export async function openGameSite(): Promise<GameSite> {
  const root = mkdtempSync(join(tmpdir(), "sr-site-"));
  const site = join(root, "site");
  cpSync(join(repoRoot, "dist/free"), site, { recursive: true });
  // The wrapper as it was built, whatever games site.config.json lists: these two are the only ones here.
  const writeGame = (dir: string, id: Game, words: string) => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "index.html"), page(id, words));
    writeFileSync(join(dir, "app.js"), script(id));
    const description: ModuleDescription = {
      format: 1, id, name: id, blurb: "Made up for the test.", version: "1.0.0", base: `${BASE}${id}/`, bytes: 1000, license: "Apache-2.0", pages: [],
      storage: { name: id, privateKeys: [] },
    };
    writeFileSync(join(dir, "module.json"), JSON.stringify(description));
    writeServiceWorker(dir, `${BASE}${id}/`, { prefix: gameCachePrefix(id) });
  };

  const { createPagesHandler } = (await import(pathToFileURL(join(import.meta.dirname, "serve-pages.mjs")).href)) as { createPagesHandler: (root: string) => RequestListener };
  const server = createServer(createPagesHandler(site));
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  const port = typeof address === "object" && address !== null ? address.port : 0;

  return {
    url: `http://127.0.0.1:${String(port)}${BASE_PATH}`,
    addGames() {
      for (const id of GAMES) writeGame(join(root, id), id, "first");
      const found = findModules(GAMES.map((id) => ({ id, version: "1.0.0", from: id })), { root, base: BASE, taken: [] });
      placeModules(site, found);
      writeFileSync(join(site, "404.html"), notFoundPage(readFileSync(join(repoRoot, "packages/host/public/404.html"), "utf8"), BASE, GAMES));
      writeServiceWorker(site, BASE, { games: GAMES });
    },
    update(app, words) {
      if (app !== "wrapper") {
        writeGame(join(site, app), app, words);
        return;
      }
      writeFileSync(join(site, "version.txt"), words);
      writeServiceWorker(site, BASE, { games: existsSync(join(site, GAMES[0])) ? GAMES : [] });
    },
    async close() {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
      rmSync(root, { recursive: true, force: true });
    },
  };
}

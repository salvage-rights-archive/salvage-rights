// Two small made-up games for the browser tests. `vite build --mode test` places them beside the wrapper in place of the real ones.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ModuleDescription } from "@salvage-rights/shared";
import type { ModuleEntry } from "../vite/modules-plugin.ts";
import { gameCachePrefix, writeServiceWorker } from "../vite/pwa-plugin.ts";

/** "yard-one" has everything a description can hold, and was part of the wrapper before; "yard-two" has only what it must. */
export const GAMES = ["yard-one", "yard-two"] as const;
export type Game = (typeof GAMES)[number];

const NAMES: Record<Game, string> = { "yard-one": "Yard One", "yard-two": "Yard Two" };

const page = (base: string, id: string, words: string) => `<!doctype html>
<html lang="en"><head><meta charset="UTF-8" /><title>${id}</title><link rel="icon" href="data:," /></head>
<body><h1>${id} ${words}</h1><p id="address"></p><script src="${base}${id}/app.js"></script></body></html>
`;
/** What every game's front page does: restore the address the 404 page left. Only a player's wish adds the game to the device. */
const script = (base: string, id: string) => `const base = ${JSON.stringify(`${base}${id}/`)};
const wanted = sessionStorage.getItem("sr-redirect");
if (wanted !== null && wanted.startsWith(base)) {
  sessionStorage.removeItem("sr-redirect");
  history.replaceState(null, "", wanted);
}
document.getElementById("address").textContent = location.pathname + location.search;
`;

/** Writes one game's finished build into `dir`. Its front page says `words`, so another word makes a new version. */
export function writeTestGame(dir: string, base: string, id: Game, words: string): void {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), page(base, id, words));
  writeFileSync(join(dir, "app.js"), script(base, id));
  writeFileSync(join(dir, "tile.png"), readFileSync(join(import.meta.dirname, "../public/icon-512.png")));
  const description: ModuleDescription = {
    format: 1, id, name: NAMES[id], blurb: "Made up for the test.", version: "1.0.0", base: `${base}${id}/`, bytes: 1_600_000, license: "Apache-2.0", pages: [],
    storage: { name: id, privateKeys: [] },
    ...(id === "yard-one"
      ? {
          about: "about",
          picture: { src: "tile.png", alt: "The site's icon, for the test.", credit: "Salvage Rights team" },
          oldPages: [{ from: "about/yard", to: "about/yard" }],
          dispatches: [{ date: "2026-12-24", kind: "news", title: "The yard is open", text: "This news is made up." }],
          storage: { name: id, privateKeys: ["key"], downloads: ["yard-books"], localKeys: ["yard-"] },
        }
      : {}),
  };
  writeFileSync(join(dir, "module.json"), JSON.stringify(description));
  writeServiceWorker(dir, `${base}${id}/`, { prefix: gameCachePrefix(id) });
}

/** Writes both games into `root` and gives their lines for the site's list. */
export function writeTestGames(root: string, base: string): ModuleEntry[] {
  return GAMES.map((id) => {
    const from = join(root, id);
    writeTestGame(from, base, id, "first");
    return { id, version: "1.0.0", from, ...(id === "yard-one" ? { wasBuiltIn: true } : {}) };
  });
}

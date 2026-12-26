// The site of the browser tests on a server of its own, for the specs that publish new versions or change files.
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { RequestListener } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { writeServiceWorker } from "../vite/pwa-plugin";
import { GAMES, writeTestGame } from "./test-games";
import type { Game } from "./test-games";
import { BASE_PATH } from "./urls";

const BASE = `${BASE_PATH}/`;

export interface TestSite {
  /** The site's address, with its base path and no closing slash. */
  url: string;
  /** Publishes a new version of one app. A game's front page then says `words`. */
  update(app: "wrapper" | Game, words: string): void;
  /** Makes a game's download fail: a file its worker wants is not there. */
  breakDownload(game: Game): void;
  close(): Promise<void>;
}

export async function openTestSite(): Promise<TestSite> {
  const root = mkdtempSync(join(tmpdir(), "sr-site-"));
  cpSync(resolve(import.meta.dirname, "../../../dist/test"), root, { recursive: true });
  const { createPagesHandler } = (await import(pathToFileURL(join(import.meta.dirname, "serve-pages.mjs")).href)) as { createPagesHandler: (root: string) => RequestListener };
  const server = createServer(createPagesHandler(root));
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  const port = typeof address === "object" && address !== null ? address.port : 0;
  return {
    url: `http://127.0.0.1:${String(port)}${BASE_PATH}`,
    update(app, words) {
      if (app !== "wrapper") {
        writeTestGame(join(root, app), BASE, app, words);
        return;
      }
      writeFileSync(join(root, "version.txt"), words);
      writeServiceWorker(root, BASE, { games: GAMES });
    },
    breakDownload(game) {
      rmSync(join(root, game, "tile.png"));
    },
    async close() {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
      rmSync(root, { recursive: true, force: true });
    },
  };
}

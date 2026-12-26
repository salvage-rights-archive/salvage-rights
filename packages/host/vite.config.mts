import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { writeTestGames } from "./e2e/test-games.ts";
import { cspPlugin } from "./vite/csp-plugin.ts";
import { findModules, modulesPlugin, readModuleEntries } from "./vite/modules-plugin.ts";
import { noticesPlugin } from "./vite/notices-plugin.ts";
import { pwaPlugin } from "./vite/pwa-plugin.ts";

const repoRoot = resolve(import.meta.dirname, "../..");

export default defineConfig(({ command, mode }) => {
  const site = JSON.parse(readFileSync(join(repoRoot, "site.config.json"), "utf8")) as { basePath: string; modules?: unknown };
  // `--mode test` builds the site for the browser tests, with made-up games in the place of the real ones.
  const test = mode === "test";
  // GitHub Pages serves the site from a subfolder (site.config.json). A host that serves it from the root,
  // such as FreeBuff Sites, sets SITE_BASE=/ instead of changing the published Pages path.
  const base = process.env.SITE_BASE ?? site.basePath;
  // The games: their finished builds are copied into folders beside the wrapper (docs/game-apps.md). The dev server serves the wrapper alone, so there a
  // game that was not fetched is only left out.
  const entries = readModuleEntries(test ? { modules: writeTestGames(join(repoRoot, "dist/test-games"), base) } : site).filter(({ from }) => command === "build" || existsSync(resolve(repoRoot, from)));
  const modules = findModules(entries, { root: repoRoot, base });
  const games = modules.map(({ description }) => description.id);
  return {
    base,
    plugins: [
      react(),
      // The host's own credits (fonts and pictures) and the two font licenses go into the build's notices file: the Open Font License for Stardos
      // Stencil, the Apache License for Special Elite. Each game carries its own notices in its own folder.
      noticesPlugin([join(import.meta.dirname, "CREDITS.md"), join(import.meta.dirname, "src/fonts/OFL.txt"), join(import.meta.dirname, "LICENSE")]),
      // The security policy of the built pages; it also fills the base path into 404.html.
      cspPlugin({ base, games }),
      modulesPlugin(modules),
      // Colours come from the site look: the header's dark steel and the dark theme's page colour (tokens.scss).
      pwaPlugin({ name: "Salvage Rights", shortName: "Salvage Rights", base, themeColor: "#171a19", backgroundColor: "#1c1f1e" }, games),
    ],
    build: { outDir: join(repoRoot, test ? "dist/test" : "dist/site"), emptyOutDir: true },
  };
});

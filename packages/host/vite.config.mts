import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { cspPlugin, familyKeepsTables } from "./vite/csp-plugin.ts";
import { familiesPlugin, familyNoticeFiles, readEdition } from "./vite/families-plugin.ts";
import { findModules, modulesPlugin, readModuleEntries } from "./vite/modules-plugin.ts";
import { ocrNotice, ocrPlugin } from "./vite/ocr-plugin.ts";
import { pwaPlugin } from "./vite/pwa-plugin.ts";

const repoRoot = resolve(import.meta.dirname, "../..");

// The mode names the edition: dev or free.
export default defineConfig(({ mode }) => {
  const editionPath = join(repoRoot, "editions", `edition.${mode}.json`);
  const edition = readEdition(editionPath);
  // The card reader's files ship only in the dev edition for now (its scan test page); the Alpha Strike scan page widens this.
  const ocr = edition.id === "dev";
  // A build whose families keep a shared table lets the page reach the table server a player names (the policy below).
  const tables = edition.families.some((id) =>
    familyKeepsTables(JSON.parse(readFileSync(join(repoRoot, "packages", `family-${id}`, "package.json"), "utf8"))),
  );
  const nodeModules = join(repoRoot, "node_modules");
  const site = JSON.parse(readFileSync(join(repoRoot, "site.config.json"), "utf8")) as { basePath: string; modules?: unknown };
  // GitHub Pages serves the site from a subfolder (site.config.json). A host that serves it from the root,
  // such as FreeBuff Sites, sets SITE_BASE=/ instead of changing the published Pages path.
  const base = process.env.SITE_BASE ?? site.basePath;
  // The games that are apps of their own: their finished builds are copied into folders beside the wrapper (docs/game-apps.md).
  const modules = findModules(readModuleEntries(site), { root: repoRoot, base, taken: [...edition.families, "about", "settings", "api"] });
  const games = modules.map(({ description }) => description.id);
  return {
    base,
    plugins: [
      react(),
      // The host's own credits (fonts and pictures) and the two font licenses go into the build's notices file:
      // the Open Font License for Stardos Stencil, the Apache License for Special Elite. Each family of the edition adds
      // its own notices (salvageRights.noticeFiles in its package.json), so the file names no family the build lacks.
      familiesPlugin(
        editionPath,
        [
          join(import.meta.dirname, "CREDITS.md"),
          join(import.meta.dirname, "src/fonts/OFL.txt"),
          ...familyNoticeFiles(edition.families, join(repoRoot, "packages")),
          join(import.meta.dirname, "LICENSE"),
        ],
        ocr ? [ocrNotice(nodeModules)] : [],
      ),
      ...(ocr ? [ocrPlugin(nodeModules, base)] : []),
      // The security policy of the built pages; it also fills the base path into 404.html.
      cspPlugin({ ocr, tables, base, games }),
      modulesPlugin(modules),
      // The free edition is the published one and has the plain name; the others say which edition they are. Colours
      // come from the site look: the header's dark steel and the dark theme's page colour (tokens.scss).
      pwaPlugin(
        {
          name: edition.id === "free" ? "Salvage Rights" : `Salvage Rights (${edition.id})`,
          shortName: edition.id === "free" ? "Salvage Rights" : `SR ${edition.id}`.slice(0, 12),
          base,
          themeColor: "#171a19",
          backgroundColor: "#1c1f1e",
        },
        games,
      ),
    ],
    build: { outDir: join(repoRoot, "dist", edition.id), emptyOutDir: true },
  };
});

import { cpSync, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import type { Plugin } from "vite";
import type { ModuleDescription, PlacedGame } from "@salvage-rights/shared";
import { MODULES_FILE, MODULE_FILE, validateModule } from "./module-description.ts";
import { CACHE_PREFIX, SERVICE_WORKER_FILE } from "./pwa-plugin.ts";

/** One line of `modules` in site.config.json: a game to place beside the wrapper, and where its finished build lies. */
export interface ModuleEntry {
  id: string;
  /** The version the wrapper publishes. It must be the one in the build's own description, so a wrong build is never placed. */
  version: string;
  /** The folder of the game's finished build, from the repository root. */
  from: string;
  /** Set for a game that was part of the wrapper before: devices that kept the wrapper for offline use get the game added once. */
  wasBuiltIn?: boolean;
  /** Where `npm run games` gets the build (scripts/get-games.mjs). */
  source?: { repository: string; commit: string; build: string; output: string };
}

export interface FoundModule {
  description: ModuleDescription;
  dir: string;
  wasBuiltIn?: boolean;
}

/** The folder of the wrapper's own copies of the games' pictures. */
const PICTURES = "pictures";
/** The first parts of the wrapper's own addresses, which no game may use. */
export const OWN_ADDRESSES: readonly string[] = ["about", "settings", "modules", "api", "assets", PICTURES];

/** The wrapper's copy of a game's picture. The version is in the name, so a new picture never hides behind an old one. */
const pictureFile = ({ id, version, picture }: ModuleDescription): string | undefined =>
  picture === undefined ? undefined : `${PICTURES}/${id}-${version}${extname(picture.src)}`;

/** The game as the pages know it. */
export function placedGame({ description, wasBuiltIn }: FoundModule): PlacedGame {
  const copy = pictureFile(description);
  return { ...description, ...(copy === undefined ? {} : { pictureFile: copy }), ...(wasBuiltIn === true ? { wasBuiltIn } : {}) };
}

const VIRTUAL_ID = "virtual:modules";
const RESOLVED_ID = "\0virtual:modules";

export function readModuleEntries(site: unknown): ModuleEntry[] {
  const listed = (site as { modules?: unknown } | null)?.modules ?? [];
  const isEntry = (value: unknown): value is ModuleEntry => {
    const entry = value as Partial<ModuleEntry> | null;
    return typeof entry?.id === "string" && typeof entry.version === "string" && typeof entry.from === "string";
  };
  if (!Array.isArray(listed) || !listed.every(isEntry)) throw new Error(`site.config.json needs "modules" as a list of { id, version, from }`);
  return listed;
}

/**
 * Reads and checks every listed game's build. `taken` holds the first parts of addresses that no
 * game may use. Throws with every problem found.
 */
export function findModules(entries: ModuleEntry[], options: { root: string; base: string; taken?: readonly string[] }): FoundModule[] {
  const problems: string[] = [];
  const found: FoundModule[] = [];
  const ids = new Set(options.taken ?? OWN_ADDRESSES);
  const stores = new Set<string>();
  for (const { id, version, from, wasBuiltIn } of entries) {
    const dir = resolve(options.root, from);
    const file = join(dir, MODULE_FILE);
    let description: ModuleDescription;
    try {
      description = JSON.parse(readFileSync(file, "utf8")) as ModuleDescription;
    } catch {
      problems.push(`${id}: cannot read ${file} ("npm run games" gets the builds)`);
      continue;
    }
    const wrong = validateModule(description);
    if (wrong.length > 0) {
      problems.push(...wrong.map((problem) => `${id}: ${problem}`));
      continue;
    }
    if (description.id !== id) problems.push(`${id}: the build is of "${description.id}"`);
    if (description.version !== version) problems.push(`${id}: the build is version ${description.version}, not ${version}`);
    if (description.base !== `${options.base}${id}/`) problems.push(`${id}: the build is for ${description.base}, not ${options.base}${id}/`);
    if (ids.has(id)) problems.push(`${id}: the address is taken`);
    // Removing a game deletes its databases, so two games must never share one.
    const databases = [description.storage.name, ...(description.storage.downloads ?? [])];
    for (const name of databases) if (stores.has(name)) problems.push(`${id}: the storage name is taken: "${name}"`);
    ids.add(id);
    for (const name of databases) stores.add(name);
    for (const needed of ["index.html", SERVICE_WORKER_FILE, ...(description.picture ? [description.picture.src] : [])]) if (!existsSync(join(dir, needed))) problems.push(`${id}: the build has no ${needed}`);
    // An update of the wrapper deletes every cache with the wrapper's prefix, so a game that used it would lose its files.
    const worker = join(dir, SERVICE_WORKER_FILE);
    // GitHub Pages is not given hidden files, and one missing file stops the whole download.
    if (existsSync(worker) && /"[^"\s]*\/\.[^"\s]*"/.test(readFileSync(worker, "utf8"))) problems.push(`${id}: its worker downloads a hidden file, which GitHub Pages does not publish`);
    if (existsSync(worker) && readFileSync(worker, "utf8").includes(CACHE_PREFIX)) problems.push(`${id}: its worker uses the wrapper's cache prefix "${CACHE_PREFIX}"`);
    found.push({ description, dir, ...(wasBuiltIn === true ? { wasBuiltIn } : {}) });
  }
  if (problems.length > 0) throw new Error(`Games listed in site.config.json cannot be placed:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  return found;
}

/** Copies each game into its own folder of the finished site and writes the list the table server and the pages read. */
export function placeModules(outDir: string, modules: FoundModule[]): void {
  for (const { description, dir } of modules) {
    const target = join(outDir, description.id);
    if (existsSync(target)) throw new Error(`The site already has "${description.id}", so the game cannot be placed there`);
    if (!statSync(dir).isDirectory()) throw new Error(`${dir} is not a folder`);
    cpSync(dir, target, { recursive: true });
    const copy = pictureFile(description);
    if (copy !== undefined && description.picture) cpSync(join(dir, description.picture.src), join(outDir, copy));
  }
  writeFileSync(join(outDir, MODULES_FILE), `${JSON.stringify(modules.map(({ description }) => description), null, 2)}\n`);
}

/** Places the games in a build, and gives the pages their descriptions as `virtual:modules`. It must come before pwaPlugin. */
export function modulesPlugin(modules: FoundModule[]): Plugin {
  let outDir = "";
  let building = false;
  return {
    name: "salvage-rights-modules",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
      building = config.command === "build";
    },
    resolveId: (id) => (id === VIRTUAL_ID ? RESOLVED_ID : undefined),
    load: (id) => (id === RESOLVED_ID ? `export const modules = ${JSON.stringify(modules.map(placedGame))};\n` : undefined),
    closeBundle() {
      if (building) placeModules(outDir, modules);
    },
  };
}

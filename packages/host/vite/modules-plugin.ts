import { cpSync, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";
import type { ModuleDescription } from "@salvage-rights/shared";
import { MODULES_FILE, MODULE_FILE, validateModule } from "./module-description.ts";
import { CACHE_PREFIX, SERVICE_WORKER_FILE } from "./pwa-plugin.ts";

/** One line of `modules` in site.config.json: a game to place beside the wrapper, and where its finished build lies. */
export interface ModuleEntry {
  id: string;
  /** The version the wrapper publishes. It must be the one in the build's own description, so a wrong build is never placed. */
  version: string;
  /** The folder of the game's finished build, from the repository root. */
  from: string;
}

export interface FoundModule {
  description: ModuleDescription;
  dir: string;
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
 * Reads and checks every listed game's build. `taken` holds the first parts of the wrapper's own addresses (its pages and the families it still
 * builds in), which no game may use. Throws with every problem found.
 */
export function findModules(entries: ModuleEntry[], options: { root: string; base: string; taken: readonly string[] }): FoundModule[] {
  const problems: string[] = [];
  const found: FoundModule[] = [];
  const ids = new Set(options.taken);
  // A family built into the wrapper keeps its work under its own id, so no game may use that name for its database.
  const stores = new Set<string>(options.taken);
  for (const { id, version, from } of entries) {
    const dir = resolve(options.root, from);
    const file = join(dir, MODULE_FILE);
    let description: ModuleDescription;
    try {
      description = JSON.parse(readFileSync(file, "utf8")) as ModuleDescription;
    } catch {
      problems.push(`${id}: cannot read ${file}`);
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
    if (stores.has(description.storage.name)) problems.push(`${id}: the storage name is taken: "${description.storage.name}"`);
    ids.add(id);
    stores.add(description.storage.name);
    for (const needed of ["index.html", SERVICE_WORKER_FILE]) if (!existsSync(join(dir, needed))) problems.push(`${id}: the build has no ${needed}`);
    // An update of the wrapper deletes every cache with the wrapper's prefix, so a game that used it would lose its files.
    const worker = join(dir, SERVICE_WORKER_FILE);
    if (existsSync(worker) && readFileSync(worker, "utf8").includes(CACHE_PREFIX)) problems.push(`${id}: its worker uses the wrapper's cache prefix "${CACHE_PREFIX}"`);
    found.push({ description, dir });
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
    load: (id) => (id === RESOLVED_ID ? `export const modules = ${JSON.stringify(modules.map(({ description }) => description))};\n` : undefined),
    closeBundle() {
      if (building) placeModules(outDir, modules);
    },
  };
}

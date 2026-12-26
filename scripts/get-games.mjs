// Builds the games listed in site.config.json from their own repositories, so that `npm run build` can place them.
//
//   node scripts/get-games.mjs pages             for GitHub Pages (npm run games -- pages)
//   node scripts/get-games.mjs root              for a site at the root of its address, such as FreeBuff Sites
//   node scripts/get-games.mjs pages --from DIR  uses the game at DIR/<repository name> as it stands there, to try a version before it is pushed
//
// Each game names one commit of its repository. A commit's id stands for its exact files, its package-lock.json included, so the same entry always gives the
// same game. The build goes to the folder its `from` names, which is replaced.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve, sep } from "node:path";

const root = resolve(import.meta.dirname, "..");
const [site, option, folder] = process.argv.slice(2);
if (!["pages", "root"].includes(site) || (option !== undefined && (option !== "--from" || !folder))) {
  console.error("usage: node scripts/get-games.mjs pages|root [--from <folder that holds the games' repositories>]");
  process.exit(2);
}

function run(cwd, command, args, env = {}) {
  const { status, error } = spawnSync(command, args, { cwd, stdio: "inherit", env: { ...process.env, ...env }, shell: process.platform === "win32" });
  if (status !== 0) throw error ?? new Error(`"${command} ${args.join(" ")}" stopped with ${status}`);
}

/** The game's files at the commit site.config.json names, with what its build needs. */
function checkOut(work, { id, source }) {
  if (!/^[0-9a-f]{40}$/.test(source.commit)) throw new Error(`${id}: "commit" must be the full id of a commit, not a branch or a tag`);
  const dir = join(work, id);
  run(work, "git", ["init", "--quiet", id]);
  run(dir, "git", ["fetch", "--quiet", "--depth", "1", `https://github.com/${source.repository}`, source.commit]);
  run(dir, "git", ["checkout", "--quiet", "FETCH_HEAD"]);
  run(dir, "npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"]);
  return dir;
}

const { basePath, modules = [] } = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
const work = mkdtempSync(join(tmpdir(), "sr-games-"));
try {
  for (const game of modules) {
    const { id, version, from, source } = game;
    const target = resolve(root, from);
    // The folder is deleted first, so it must be one of ours and nothing else.
    if (!target.startsWith(join(root, "games") + sep)) throw new Error(`${id}: "from" must be a folder in games/, not ${from}`);
    const dir = folder ? resolve(folder, basename(source.repository)) : checkOut(work, game);
    // Git Bash on Windows would turn the base path into a folder of its own without the second variable.
    run(dir, "npm", ["run", source.build], { SITE_BASE: site === "root" ? "/" : basePath, MSYS2_ENV_CONV_EXCL: "SITE_BASE" });
    rmSync(target, { recursive: true, force: true });
    cpSync(join(dir, source.output), target, { recursive: true });
    console.log(`${id} ${version} (${site}) is in ${from}`);
  }
} catch (error) {
  console.error(`games: ${error.message}`);
  process.exitCode = 1;
} finally {
  rmSync(work, { recursive: true, force: true });
}

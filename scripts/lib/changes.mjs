// Which files a change touches, and against what. Shared by check-quick, check-ship, major-change and e2e-run.
//
// The base is the commit the change is measured from:
//   - BASE_REF, when set (CI gives the push's `before` sha); it may be a sha or any ref;
//   - otherwise the merge-base of HEAD and origin/main, unless CI is set (then there is no honest default: full run).
// No base (all zeros, not in this clone, no common ancestor) means "unknown": callers run everything, never nothing.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

/** Run git and return its output, or null when git fails (a missing ref, not a repository). */
export function git(args) {
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 256 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

/** The commit to measure from, as { sha, why }; sha is null when there is none (then `why` says why). */
export function resolveBase(env = process.env) {
  const asked = (env.BASE_REF ?? "").trim();
  if (/^0+$/.test(asked)) return { sha: null, why: "BASE_REF is all zeros (a new branch or a first push)" };
  if (!asked && env.CI) return { sha: null, why: "CI without a BASE_REF" };
  if (!asked) git(["fetch", "--quiet", "origin", "main"]); // best effort, so a local run measures from a fresh origin/main
  const ref = asked || "origin/main";
  const tip = git(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
  if (!tip) return { sha: null, why: `${ref} is not in this clone` };
  const common = git(["merge-base", tip.trim(), "HEAD"]);
  if (!common) return { sha: null, why: `no common ancestor of ${ref} and HEAD (a shallow clone?)` };
  return { sha: common.trim(), why: asked ? `BASE_REF ${asked}` : "origin/main" };
}

/** Every path changed since the base: committed, staged, unstaged and untracked. Deleted files are included. */
export function changedFiles(base) {
  const diff = git(["diff", "--name-only", "-z", "--no-renames", base]) ?? "";
  const fresh = git(["ls-files", "-z", "--others", "--exclude-standard"]) ?? "";
  return [...new Set([...diff.split("\0"), ...fresh.split("\0")].filter(Boolean))].sort();
}

// ---------------------------------------------------------------------------------------------------------------------
// Release edits. Every release changes a version number in files that otherwise decide how everything is built, so the
// file name alone made every release a full run. These compare what is in the file instead of trusting its name.
// ---------------------------------------------------------------------------------------------------------------------
const withoutVersion = (entry) => ({ ...entry, version: null });

/** A lockfile without the versions of our own packages. Those of the dependencies stay, so a new dependency still counts. */
const withoutLockVersions = (lock) => ({
  ...withoutVersion(lock),
  packages: Object.fromEntries(
    Object.entries(lock.packages ?? {}).map(([path, entry]) => [path, path === "" || path.startsWith("packages/") ? withoutVersion(entry) : entry]),
  ),
});

/** site.config.json without what a new version of a game changes: its version and commit. The game was tested in its own repository. */
const withoutGameReleases = (config) => ({
  ...config,
  modules: (config.modules ?? []).map((entry) => ({ ...withoutVersion(entry), source: entry.source && { ...entry.source, commit: null } })),
});

const RELEASE_FILES = [
  [/^(packages\/[^/]+\/)?package\.json$/, withoutVersion],
  [/^package-lock\.json$/, withoutLockVersions],
  [/^site\.config\.json$/, withoutGameReleases],
];

/** Whether two texts of a file differ only in our own version number, or the version and commit of a game in site.config.json. Anything unreadable is a real change. */
export function sameButForRelease(file, before, after) {
  const strip = RELEASE_FILES.find(([pattern]) => pattern.test(file))?.[1];
  if (!strip || before === null || after === null) return false;
  try {
    return JSON.stringify(strip(JSON.parse(before))) === JSON.stringify(strip(JSON.parse(after)));
  } catch {
    return false;
  }
}

/** The changed files that can change how something works: all of them but those a release only put a new version in. */
export function withoutReleaseEdits(files, base) {
  const isReleaseFile = (file) => existsSync(file) && RELEASE_FILES.some(([pattern]) => pattern.test(file));
  return files.filter((file) => !isReleaseFile(file) || !sameButForRelease(file, git(["show", `${base}:${file}`]), readFileSync(file, "utf8")));
}

/** The short form of a sha for messages. */
export const short = (sha) => (sha ?? "").slice(0, 8);

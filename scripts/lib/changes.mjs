// Which files a change touches, and against what. Shared by check-quick, check-ship, major-change and e2e-run.
//
// The base is the commit the change is measured from:
//   - BASE_REF, when set (CI gives the push's `before` sha); it may be a sha or any ref;
//   - otherwise the merge-base of HEAD and origin/main, unless CI is set (then there is no honest default: full run).
// No base (all zeros, not in this clone, no common ancestor) means "unknown": callers run everything, never nothing.
import { execFileSync } from "node:child_process";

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

/** The short form of a sha for messages. */
export const short = (sha) => (sha ?? "").slice(0, 8);

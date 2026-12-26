// The licenses of what goes into the build: a check that every package's license is one we allow, and the notices file.
import { existsSync, readFileSync } from "node:fs";
import type { Plugin } from "vite";

export interface PackageInfo {
  name?: unknown;
  license?: unknown;
}

/** Reads one package.json by path; returns undefined when there is none. */
export type ReadPackageJson = (file: string) => PackageInfo | undefined;

/** Finds the nearest package.json with a name at or above the file's folder. */
function owningPackage(file: string, read: ReadPackageJson): { dir: string; info: PackageInfo } | undefined {
  let dir = file.slice(0, Math.max(file.lastIndexOf("/"), 0));
  for (;;) {
    const info = read(`${dir}/package.json`);
    if (info !== undefined && typeof info.name === "string") return { dir, info };
    const cut = dir.lastIndexOf("/");
    if (cut <= 0) return undefined;
    dir = dir.slice(0, cut);
  }
}

/** The license of our own packages in this repository. A game with another license is an app of its own. */
const OWN_LICENSES = ["Apache-2.0"];
/** The licenses a package from node_modules may have. */
const THIRD_PARTY_LICENSES = ["MIT", "ISC", "BSD-2-Clause", "BSD-3-Clause", "Apache-2.0", "0BSD"];

/**
 * Checks every module that went into a bundle. Returns one message for each whose package has no license we can read, or one that is not on the list.
 * Virtual modules (ids starting with a NUL character) are skipped.
 */
export function bundleProblems(moduleIds: Iterable<string>, read: ReadPackageJson): string[] {
  const problems: string[] = [];
  for (const rawId of moduleIds) {
    if (rawId.startsWith("\0")) continue;
    const id = rawId.replace(/[?#].*$/, "").replaceAll("\\", "/");
    const thirdParty = id.includes("/node_modules/");
    if (!thirdParty && !id.includes("/packages/")) continue;
    const owner = owningPackage(id, read);
    if (owner === undefined) {
      problems.push(`${id} has no package.json with a name, so its license cannot be checked`);
      continue;
    }
    const license = owner.info.license;
    if (typeof license !== "string" || license === "") {
      problems.push(`${id} is in package "${String(owner.info.name)}", which has no license field`);
    } else if (!(thirdParty ? THIRD_PARTY_LICENSES : OWN_LICENSES).includes(license)) {
      problems.push(`${id} is in package "${String(owner.info.name)}" with license "${license}", which this app does not allow`);
    }
  }
  return problems;
}

export interface NoticePackage {
  name: string;
  version: string;
  license: string;
  /** The package's own license file, when it ships one. */
  text?: string;
}

/** The name of the notices file in every build. The About page links to it. */
export const NOTICES_FILE = "third-party-notices.txt";

const LICENSE_FILE_NAMES = ["LICENSE", "LICENSE.md", "LICENSE.txt", "LICENCE", "license", "license.md"];

/** The third-party packages (from node_modules) that own any of the modules, once each, in name order. */
export function thirdPartyPackages(
  moduleIds: Iterable<string>,
  read: ReadPackageJson,
  readText: (file: string) => string | undefined,
): NoticePackage[] {
  const found = new Map<string, NoticePackage>();
  for (const rawId of moduleIds) {
    const id = rawId.replace(/[?#].*$/, "").replaceAll("\\", "/");
    if (rawId.startsWith("\0") || !id.includes("/node_modules/")) continue;
    const owner = owningPackage(id, read);
    if (owner === undefined || found.has(owner.dir)) continue;
    const info = owner.info as PackageInfo & { version?: unknown };
    let text: string | undefined;
    for (const file of LICENSE_FILE_NAMES) {
      text = readText(`${owner.dir}/${file}`);
      if (text !== undefined) break;
    }
    found.set(owner.dir, {
      name: String(info.name),
      version: typeof info.version === "string" ? info.version : "unknown version",
      license: typeof info.license === "string" ? info.license : "unknown license",
      ...(text === undefined ? {} : { text }),
    });
  }
  return [...found.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** The notices file: every third-party package in the build with its license text, then any extra notices. */
export function noticesText(packages: NoticePackage[], extras: string[]): string {
  const rule = "=".repeat(78);
  const parts = [
    "Third-party notices for Salvage Rights",
    "",
    "This build contains the following software and fonts made by others, each under its own license.",
  ];
  for (const item of packages) {
    parts.push("", rule, `${item.name} ${item.version}`, `License: ${item.license}`, rule, "");
    parts.push(item.text?.trim() ?? "This package ships no license file. See its page on npmjs.com.");
  }
  for (const extra of extras) parts.push("", rule, "", extra.trim());
  return `${parts.join("\n")}\n`;
}

function readTextFile(file: string): string | undefined {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return undefined;
  }
}

/** Checks the licenses of the bundle and writes the notices file. `noticeFiles` are text files added to its end as they are (fonts and pictures). */
export function noticesPlugin(noticeFiles: string[] = []): Plugin {
  const cache = new Map<string, PackageInfo | undefined>();
  const read: ReadPackageJson = (file) => {
    if (!cache.has(file)) {
      let info: PackageInfo | undefined;
      try {
        info = JSON.parse(readFileSync(file, "utf8")) as PackageInfo;
      } catch {
        info = undefined;
      }
      cache.set(file, info);
    }
    return cache.get(file);
  };
  return {
    name: "salvage-rights-notices",
    generateBundle() {
      const ids = [...this.getModuleIds()].filter((id) => !id.startsWith("\0") && existsSync(id.replace(/[?#].*$/, "")));
      const problems = bundleProblems(ids, read);
      if (problems.length > 0) this.error(`The license check failed:\n${problems.map((p) => `  - ${p}`).join("\n")}`);
      const extras = noticeFiles.flatMap((file) => readTextFile(file) ?? []);
      this.emitFile({ type: "asset", fileName: NOTICES_FILE, source: noticesText(thirdPartyPackages(ids, read, readTextFile), extras) });
    },
  };
}

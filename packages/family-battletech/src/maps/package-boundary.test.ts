import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The Classic package must never reach into another game's package. Ten Thousand Fleets is a different game with its own
 * figures, so a Classic page that imports it would present another game's rules as Classic rules. This test walks every
 * source file of the package and fails on any mention of that package, in an import, a dynamic import or a path.
 */
// Vitest runs from the repository root, so the package's folder is found from there.
const sources = join(process.cwd(), "packages", "family-battletech", "src");
const here = join(sources, "maps");

/** The name of the other game's package, written in one place so the test can look for it. */
const OTHER = ["ten", "thousand", "fleets"].join("-");

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx|json)$/.test(name) ? [path] : [];
  });
}

describe("the Classic package boundary", () => {
  it("never names the Ten Thousand Fleets package in its own source", () => {
    const found = files(sources)
      .filter((path) => !path.endsWith("package-boundary.test.ts"))
      .filter((path) => readFileSync(path, "utf8").includes(OTHER))
      .map((path) => path.slice(sources.length));
    expect(found).toEqual([]);
    expect(files(here).length).toBeGreaterThan(0);
  });

  it("does not depend on the Ten Thousand Fleets package", () => {
    const manifest = JSON.parse(readFileSync(join(sources, "../package.json"), "utf8")) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const names = [...Object.keys(manifest.dependencies ?? {}), ...Object.keys(manifest.devDependencies ?? {})];
    expect(names.filter((name) => name.includes(OTHER))).toEqual([]);
  });
});

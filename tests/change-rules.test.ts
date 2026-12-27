import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

// The rules that decide how much a change tests (scripts/lib/change-rules.mjs). They are plain data, so this keeps them
// honest: every spec the map names exists, and the major-change rule says what
// AGENTS.md says it does.
const rules = (await import(pathToFileURL(resolve(process.cwd(), "scripts/lib/change-rules.mjs")).href)) as {
  E2E_MAP: { re: RegExp; specs: string[] | null }[];
  FULL_UNIT_TRIGGERS: RegExp[];
  allSpecs: (root?: string) => string[];
  glob: (pattern: string) => RegExp;
  majorAreas: (files: string[]) => { area: string; files: string[] }[];
  matchesAny: (file: string, patterns: RegExp[]) => boolean;
  specsForChanges: (files: string[], specs: string[]) => string[];
};
const changes = (await import(pathToFileURL(resolve(process.cwd(), "scripts/lib/changes.mjs")).href)) as {
  sameButForRelease: (file: string, before: string | null, after: string | null) => boolean;
};

const SPECS = rules.allSpecs();
const areas = (files: string[]) => rules.majorAreas(files).map((found) => found.area);

describe("the e2e map", () => {
  it("names only specs that exist", () => {
    const named = new Set(rules.E2E_MAP.flatMap((entry) => entry.specs ?? []));
    expect([...named].filter((name) => !SPECS.includes(name))).toEqual([]);
  });

  it("finds every spec file in packages/host/e2e", () => {
    const onDisk = readdirSync(resolve(process.cwd(), "packages/host/e2e")).filter((name) => name.endsWith(".spec.ts"));
    expect(SPECS).toHaveLength(onDisk.length);
    expect(SPECS).toContain("modules");
  });

  it("maps a changed file to its specs and always adds the shell smoke test", () => {
    expect(rules.specsForChanges(["docs/readme.txt"], SPECS)).toEqual(["shell"]);
    expect(rules.specsForChanges(["site.config.json"], SPECS)).toEqual(["accessibility", "game-apps", "modules", "pwa", "shell"]);
  });

  it("runs a changed spec itself, even though it sits under packages/host", () => {
    expect(rules.specsForChanges(["packages/host/e2e/pwa.spec.ts"], SPECS)).toEqual(["pwa", "shell"]);
  });

  it("reads a pattern as a whole-path glob where * is any run of characters", () => {
    expect(rules.glob("*/maps/*").test("packages/x/maps/a.ts")).toBe(true);
    expect(rules.glob("*/maps/*").test("maps/a.ts")).toBe(false);
    expect(rules.glob("a.b|c+d").test("axb")).toBe(false);
    expect(rules.glob("a.b|c+d").test("c+d")).toBe(true);
  });

  it("runs no more than the smoke test for a unit test or a text file", () => {
    expect(rules.specsForChanges(["packages/host/src/pages/Settings.test.tsx", "packages/host/CREDITS.md"], SPECS)).toEqual(["shell"]);
  });
});

describe("the major-change rule", () => {
  it("is major for a dependency, however deep", () => {
    expect(areas(["package.json"])).toEqual(["dependencies"]);
    expect(areas(["package-lock.json"])).toEqual(["dependencies"]);
    expect(areas(["packages/host/package.json"])).toEqual(["dependencies"]);
  });

  it("is major for build, test and CI configuration", () => {
    for (const file of [
      "tsconfig.base.json",
      "packages/host/tsconfig.json",
      "vitest.config.mts",
      "packages/host/vite.config.mts",
      "packages/host/playwright.config.ts",
      "eslint.config.mjs",
      "tests/setup.ts",
      "tests/setup-user-event.ts",
      "scripts/e2e-run.mjs",
      "site.config.json",
      "packages/host/vite/csp-plugin.ts",
      "packages/host/e2e/fixtures.ts",
    ]) {
      expect(areas([file]), file).toEqual(["build, test and CI configuration"]);
    }
  });

  it("is major for packages/shared and for the host's core", () => {
    expect(areas(["packages/shared/src/store.ts"])).toEqual(["packages/shared"]);
    for (const file of [
      "packages/host/src/routes.tsx",
      "packages/host/src/main.tsx",
      "packages/host/src/App.tsx",
      "packages/host/src/components/Header.tsx",
      "packages/host/index.html",
    ]) {
      expect(areas([file]), file).toEqual(["host core (shell, router, app entry)"]);
    }
  });

  it("is minor for a host page, a test, a spec and documentation", () => {
    for (const file of [
      "packages/host/src/pages/Landing.tsx",
      "packages/host/src/routes.test.tsx",
      "packages/shared/src/store.test.ts",
      "packages/host/e2e/shell.spec.ts",
      "docs/game-apps.md",
      "AGENTS.md",
      "README.md",
    ]) {
      expect(rules.majorAreas([file]), file).toEqual([]);
    }
  });

  it("is minor for what only chooses the tests, since the app is the same without it", () => {
    for (const file of ["scripts/check-quick.mjs", "scripts/vitest.mjs", "scripts/test-lock.sh", "scripts/lib/change-rules.mjs", "scripts/lib/changes.mjs", "scripts/lib/test-files.mjs", ".github/workflows/pages.yml"]) {
      expect(areas([file]), file).toEqual([]);
    }
  });

  it("lists every area a mixed change touches", () => {
    expect(areas(["package.json", "packages/shared/src/store.ts", "packages/host/src/pages/About.tsx"])).toEqual(["dependencies", "packages/shared"]);
  });
});

describe("the full-unit-suite triggers", () => {
  it("name the files that change how every test runs, and not an ordinary test or source file", () => {
    for (const file of ["package.json", "package-lock.json", "packages/host/tsconfig.json", "vitest.config.mts", "packages/host/vite.config.mts", "tests/setup.ts", "tests/setup-user-event.ts", "scripts/lib/test-files.mjs"]) {
      expect(rules.matchesAny(file, rules.FULL_UNIT_TRIGGERS), file).toBe(true);
    }
    for (const file of ["packages/shared/src/store.ts", "packages/host/src/pages/Settings.test.tsx", "docs/x.md", "eslint.config.mjs"]) {
      expect(rules.matchesAny(file, rules.FULL_UNIT_TRIGGERS), file).toBe(false);
    }
  });
});

describe("a release edit", () => {
  const lock = (own: string, react = "19.0.0", name = "a") =>
    JSON.stringify({ name, packages: { "": { name }, "packages/host": { version: own }, "node_modules/react": { version: react } } });

  it("is a new version of our own and nothing else", () => {
    expect(changes.sameButForRelease("packages/host/package.json", '{"name":"a","version":"1.1.1"}', '{"name":"a","version":"1.1.2"}')).toBe(true);
    expect(changes.sameButForRelease("package-lock.json", lock("1.1.1"), lock("1.1.2"))).toBe(true);
  });

  it("is not a dependency, a script or a setting that changed with it", () => {
    expect(changes.sameButForRelease("package.json", '{"version":"1","dependencies":{"a":"1"}}', '{"version":"2","dependencies":{"a":"2"}}')).toBe(false);
    expect(changes.sameButForRelease("package-lock.json", lock("1.1.1"), lock("1.1.2", "19.0.1"))).toBe(false);
    expect(changes.sameButForRelease("package-lock.json", lock("1.1.1"), lock("1.1.2", "19.0.0", "b"))).toBe(false);
  });

  it("is not a file that is new, gone, unreadable or of another kind", () => {
    expect(changes.sameButForRelease("package.json", null, '{"version":"1"}')).toBe(false);
    expect(changes.sameButForRelease("package.json", '{"version":"1"}', null)).toBe(false);
    expect(changes.sameButForRelease("package.json", '{"version":"1"}', "{")).toBe(false);
    expect(changes.sameButForRelease("tsconfig.json", '{"version":"1"}', '{"version":"2"}')).toBe(false);
  });

  it("is a game's new version and commit in site.config.json, but not where the game comes from", () => {
    const site = (version: string, commit: string, build = "build:free") => JSON.stringify({ basePath: "/", modules: [{ id: "a", version, source: { repository: "r", commit, build } }] });
    expect(changes.sameButForRelease("site.config.json", site("1.1.1", "aa"), site("1.1.2", "bb"))).toBe(true);
    expect(changes.sameButForRelease("site.config.json", site("1.1.1", "aa"), site("1.1.2", "bb", "build"))).toBe(false);
    expect(changes.sameButForRelease("site.config.json", site("1.1.1", "aa"), '{"basePath":"/","modules":[]}')).toBe(false);
  });
});

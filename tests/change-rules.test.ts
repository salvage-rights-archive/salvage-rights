import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

// The rules that decide how much a change tests (scripts/lib/change-rules.mjs). They are plain data, so this keeps them
// honest: every spec the map names exists, every spec belongs to exactly one app, and the major-change rule says what
// AGENTS.md says it does.
const rules = (await import(pathToFileURL(resolve(process.cwd(), "scripts/lib/change-rules.mjs")).href)) as {
  APPS: string[];
  E2E_MAP: { re: RegExp; specs: string[] | null }[];
  FULL_UNIT_TRIGGERS: RegExp[];
  allSpecs: (root?: string) => string[];
  glob: (pattern: string) => RegExp;
  majorAreas: (files: string[]) => { area: string; files: string[] }[];
  matchesAny: (file: string, patterns: RegExp[]) => boolean;
  specsForApp: (app: string, specs: string[]) => string[];
  specsForChanges: (files: string[], specs: string[]) => string[];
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
    expect(SPECS.length).toBeGreaterThan(30);
  });

  it("gives each spec to one app: Ten Thousand Fleets has its own, the free app has the rest", () => {
    const free = rules.specsForApp("free", SPECS);
    const fleets = rules.specsForApp("ten-thousand-fleets", SPECS);
    expect(fleets).toEqual(["ten-thousand-fleets"]);
    expect([...free, ...fleets].sort()).toEqual(SPECS);
    expect(() => rules.specsForApp("nope", SPECS)).toThrow(/unknown app/);
  });

  it("maps a changed file to its specs and always adds the shell smoke test", () => {
    expect(rules.specsForChanges(["docs/readme.txt"], SPECS)).toEqual(["shell"]);
    expect(rules.specsForChanges(["packages/family-battletech/src/ui/gothic/GothicEditor.tsx"], SPECS)).toEqual(["gothic", "shell"]);
    expect(rules.specsForChanges(["packages/family-ten-thousand-fleets/src/ui/rpg/Character.tsx"], SPECS)).toEqual(["shell", "ten-thousand-fleets"]);
  });

  it("runs a changed spec itself, even though it sits under packages/host", () => {
    expect(rules.specsForChanges(["packages/host/e2e/infantry.spec.ts"], SPECS)).toEqual(["infantry", "shell"]);
  });

  it("reads a pattern as a whole-path glob where * is any run of characters", () => {
    expect(rules.glob("*/maps/*").test("packages/x/maps/a.ts")).toBe(true);
    expect(rules.glob("*/maps/*").test("maps/a.ts")).toBe(false);
    expect(rules.glob("a.b|c+d").test("axb")).toBe(false);
    expect(rules.glob("a.b|c+d").test("c+d")).toBe(true);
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
      "scripts/test-lock.sh",
      ".github/workflows/pages.yml",
      "editions/edition.free.json",
      "packages/host/vite/csp-plugin.ts",
      "packages/host/e2e/fixtures.ts",
    ]) {
      expect(areas([file]), file).toEqual(["build, test and CI configuration"]);
    }
  });

  it("is major for packages/shared and for the host's core", () => {
    expect(areas(["packages/shared/src/table.ts"])).toEqual(["packages/shared"]);
    for (const file of [
      "packages/host/src/routes.tsx",
      "packages/host/src/main.tsx",
      "packages/host/src/App.tsx",
      "packages/host/src/pages/FamilyRoutePage.tsx",
      "packages/host/index.html",
    ]) {
      expect(areas([file]), file).toEqual(["host core (shell, router, app entry)"]);
    }
  });

  it("is minor for a family, a host page, a test, a spec and documentation", () => {
    for (const file of [
      "packages/family-battletech/src/ui/EditorPage.tsx",
      "packages/family-ten-thousand-fleets/src/rules/fleet.ts",
      "packages/host/src/pages/Landing.tsx",
      "packages/host/src/routes.test.tsx",
      "packages/shared/src/table.test.ts",
      "packages/host/e2e/shell.spec.ts",
      "docs/test-diet-plan.md",
      "AGENTS.md",
      "README.md",
    ]) {
      expect(rules.majorAreas([file]), file).toEqual([]);
    }
  });

  it("lists every area a mixed change touches", () => {
    expect(areas(["package.json", "packages/shared/src/table.ts", "packages/host/src/pages/About.tsx"])).toEqual(["dependencies", "packages/shared"]);
  });
});

describe("the full-unit-suite triggers", () => {
  it("name the files that change how every test runs, and not an ordinary test or source file", () => {
    for (const file of ["package.json", "package-lock.json", "packages/host/tsconfig.json", "vitest.config.mts", "vitest.live.config.mts", "packages/host/vite.config.mts", "tests/setup.ts", "tests/setup-user-event.ts"]) {
      expect(rules.matchesAny(file, rules.FULL_UNIT_TRIGGERS), file).toBe(true);
    }
    for (const file of ["packages/shared/src/table.ts", "packages/family-battletech/src/ui/EditorPage.test.tsx", "docs/x.md", "eslint.config.mjs"]) {
      expect(rules.matchesAny(file, rules.FULL_UNIT_TRIGGERS), file).toBe(false);
    }
  });
});

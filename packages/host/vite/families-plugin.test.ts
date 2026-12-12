import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  bundleProblems,
  familiesModuleSource,
  familiesPlugin,
  familyNoticeFiles,
  noticesText,
  readEdition,
  thirdPartyPackages,
} from "./families-plugin";
import type { Edition } from "./families-plugin";

function editionFile(content: string): string {
  const dir = mkdtempSync(join(tmpdir(), "edition-"));
  const file = join(dir, "edition.test.json");
  writeFileSync(file, content);
  return file;
}

describe("familiesModuleSource", () => {
  it("imports each family in order and exports the edition id", () => {
    const source = familiesModuleSource({
      id: "demo",
      families: ["a", "b"],
      allowLicenses: [],
      allowThirdPartyLicenses: [],
    });
    const a = source.indexOf('"@salvage-rights/family-a"');
    const b = source.indexOf('"@salvage-rights/family-b"');
    expect(a).toBeGreaterThan(-1);
    expect(b).toBeGreaterThan(a);
    expect(source).toContain('export const editionId = "demo";');
    expect(source).toMatch(/export const families = \[\s*family0,\s*family1\s*\];/);
  });
});

describe("readEdition", () => {
  it("reads a valid edition", () => {
    const file = editionFile('{"id":"x","families":["a-1"],"allowLicenses":["MIT"],"allowThirdPartyLicenses":["ISC"]}');
    expect(readEdition(file)).toEqual({
      id: "x",
      families: ["a-1"],
      allowLicenses: ["MIT"],
      allowThirdPartyLicenses: ["ISC"],
    });
  });

  it("names the file when it is missing", () => {
    const missing = join(tmpdir(), "no-such-edition-file.json");
    expect(() => readEdition(missing)).toThrow(missing);
  });

  it("names the file when it is not JSON", () => {
    const file = editionFile("not json");
    expect(() => readEdition(file)).toThrow(file);
  });

  it("names the file when a family id has bad characters", () => {
    const file = editionFile('{"id":"x","families":["Bad/Id"],"allowLicenses":[],"allowThirdPartyLicenses":[]}');
    expect(() => readEdition(file)).toThrow(file);
  });
});

describe("bundleProblems", () => {
  const edition: Edition = {
    id: "demo",
    families: ["kept"],
    allowLicenses: ["Apache-2.0"],
    allowThirdPartyLicenses: ["MIT"],
  };
  const packages: Record<string, { name?: string; license?: string }> = {
    "/repo/packages/host/package.json": { name: "@x/host", license: "Apache-2.0" },
    "/repo/packages/family-kept/package.json": { name: "@x/family-kept", license: "Apache-2.0" },
    "/repo/packages/family-other/package.json": { name: "@x/family-other", license: "GPL-3.0-or-later" },
    "/repo/packages/gpl-lib/package.json": { name: "@x/gpl-lib", license: "GPL-3.0-or-later" },
    "/repo/node_modules/fine/package.json": { name: "fine", license: "MIT" },
    "/repo/node_modules/fine/dist/package.json": { type: "module" } as { name?: string },
    "/repo/node_modules/copyleft/package.json": { name: "copyleft", license: "GPL-2.0" },
    "/repo/node_modules/unlabeled/package.json": { name: "unlabeled" },
  };
  const read = (file: string) => packages[file];

  it("accepts modules of allowed packages, skipping virtual ids and query suffixes", () => {
    const ids = [
      "\0virtual:families",
      "\\repo\\packages\\host\\src\\main.tsx",
      "/repo/packages/family-kept/src/index.ts?url",
      "/repo/node_modules/fine/dist/index.js",
    ];
    expect(bundleProblems(ids, edition, read)).toEqual([]);
  });

  it("names a module from a family outside the edition", () => {
    const id = "/repo/packages/family-other/src/index.ts";
    const problems = bundleProblems([id], edition, read);
    expect(problems.some((p) => p.includes(id) && p.includes("family-other"))).toBe(true);
  });

  it("names a workspace package whose license the edition does not allow", () => {
    const id = "/repo/packages/gpl-lib/src/a.ts";
    const problems = bundleProblems([id], edition, read);
    expect(problems.some((p) => p.includes(id) && p.includes("GPL-3.0-or-later"))).toBe(true);
  });

  it("names a third-party package whose license is not allowed or not readable", () => {
    const bad = "/repo/node_modules/copyleft/index.js";
    const none = "/repo/node_modules/unlabeled/index.js";
    const problems = bundleProblems([bad, none], edition, read);
    expect(problems.some((p) => p.includes(bad) && p.includes("GPL-2.0"))).toBe(true);
    expect(problems.some((p) => p.includes(none) && p.includes("no license"))).toBe(true);
  });
});

describe("the notices file", () => {
  it("lists each third-party package once with its license text, then the extra notices", () => {
    const info: Record<string, object> = {
      "/repo/node_modules/lib/package.json": { name: "lib", version: "1.2.3", license: "MIT" },
      "/repo/node_modules/bare/package.json": { name: "bare", license: "ISC" },
      "/repo/packages/host/package.json": { name: "host", license: "Apache-2.0" },
    };
    const packages = thirdPartyPackages(
      ["/repo/node_modules/lib/a.js", "/repo/node_modules/lib/deep/b.js", "/repo/node_modules/bare/i.js", "/repo/packages/host/src/x.ts"],
      (file) => info[file],
      (file) => (file === "/repo/node_modules/lib/LICENSE" ? "Permission is hereby granted" : undefined),
    );
    expect(packages.map((p) => p.name)).toEqual(["bare", "lib"]);
    const text = noticesText(packages, ["Font credits"]);
    expect(text).toContain("lib 1.2.3\nLicense: MIT");
    expect(text).toContain("Permission is hereby granted");
    expect(text).toContain("bare unknown version\nLicense: ISC");
    expect(text).toContain("ships no license file");
    expect(text.indexOf("Font credits")).toBeGreaterThan(text.indexOf("Permission is hereby granted"));
  });
});

describe("familyNoticeFiles", () => {
  it("gives the notice files each family lists in its package.json, as paths from its folder, and none for a family that lists none", () => {
    const packages = mkdtempSync(join(tmpdir(), "packages-"));
    mkdirSync(join(packages, "family-a"));
    mkdirSync(join(packages, "family-b"));
    writeFileSync(join(packages, "family-a", "package.json"), JSON.stringify({ salvageRights: { noticeFiles: ["NOTICE", "src/x.md", 7] } }));
    writeFileSync(join(packages, "family-b", "package.json"), JSON.stringify({ salvageRights: {} }));
    expect(familyNoticeFiles(["a", "b", "missing"], packages)).toEqual([join(packages, "family-a", "NOTICE"), join(packages, "family-a", "src/x.md")]);
    expect(familyNoticeFiles(["b"], packages)).toEqual([]);
  });
});

describe("the notices of each edition", () => {
  // The same test check-edition makes of the built notices file: it must not name a family the edition lacks. The inputs
  // are the files vite.config.mts hands the plugin.
  const root = process.cwd();
  const familyNames = Object.fromEntries(
    readdirSync(join(root, "packages"))
      .filter((dir) => dir.startsWith("family-"))
      .map((dir) => {
        const pkg = JSON.parse(readFileSync(join(root, "packages", dir, "package.json"), "utf8")) as { salvageRights: { familyName: string } };
        return [dir.slice("family-".length), pkg.salvageRights.familyName];
      }),
  );

  for (const file of readdirSync(join(root, "editions")).filter((name) => name.endsWith(".json"))) {
    const edition = readEdition(join(root, "editions", file));
    it(`name only the families of edition "${edition.id}"`, () => {
      const inputs = [
        join(root, "packages/host/CREDITS.md"),
        join(root, "packages/host/src/fonts/OFL.txt"),
        ...familyNoticeFiles(edition.families, join(root, "packages")),
        join(root, "packages/host/LICENSE"),
      ];
      const text = inputs.map((input) => readFileSync(input, "utf8")).join("\n").toLowerCase();
      for (const [id, name] of Object.entries(familyNames)) {
        if (edition.families.includes(id)) continue;
        expect(text.includes(name.toLowerCase()), `${name} in the notices of ${edition.id}`).toBe(false);
      }
    });
  }

  it("carry a family's own notices only with that family", () => {
    const free = familyNoticeFiles(["battletech"], join(process.cwd(), "packages"));
    expect(free.length).toBeGreaterThan(0);
    for (const file of free) expect(readFileSync(file, "utf8").length).toBeGreaterThan(0);
    expect(familyNoticeFiles(["ten-thousand-fleets"], join(process.cwd(), "packages")).some((file) => file.includes("family-battletech"))).toBe(false);
  });
});

describe("familiesPlugin", () => {
  it("resolves and loads virtual:families", () => {
    const plugin = familiesPlugin(editionFile('{"id":"x","families":["a"],"allowLicenses":[],"allowThirdPartyLicenses":[]}'));
    const resolve = plugin.resolveId as (id: string) => string | undefined;
    const load = plugin.load as (id: string) => string | undefined;
    const resolved = resolve("virtual:families");
    expect(resolved).toBeDefined();
    expect(load(resolved ?? "")).toContain("@salvage-rights/family-a");
    expect(resolve("other")).toBeUndefined();
  });
});

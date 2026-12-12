import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { validateEdition, validateManifest, type FamilyManifest } from "@salvage-rights/shared";
import battletech from "@salvage-rights/family-battletech";
import tenThousandFleets from "@salvage-rights/family-ten-thousand-fleets";
import example from "@salvage-rights/family-example";

const families: Record<string, FamilyManifest> = {
  battletech,
  "ten-thousand-fleets": tenThousandFleets,
  example,
};

interface Edition {
  id: string;
  families: string[];
  allowLicenses: string[];
}

const root = process.cwd();

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(resolve(root, path), "utf8"));
}

const editionFiles = readdirSync(resolve(root, "editions")).filter((f) => f.endsWith(".json"));

describe("family packages", () => {
  for (const [key, manifest] of Object.entries(families)) {
    it(`${key} has a valid manifest`, () => {
      expect(validateManifest(manifest)).toEqual([]);
    });

    it(`${key} package.json matches its manifest`, () => {
      const pkg = readJson(`packages/family-${key}/package.json`) as {
        salvageRights: { familyId: string; familyName: string; devOnly?: boolean };
        license: string;
      };
      expect(manifest.credits.license.startsWith(pkg.license)).toBe(true);
      expect(pkg.salvageRights).toMatchObject({ familyId: manifest.id, familyName: manifest.name });
      expect(manifest.id).toBe(key);
    });
  }
});

const read = (path: string): string => readFileSync(resolve(root, path), "utf8");

describe("licence notices", () => {
  const owners = [
    "The Topps Company, Inc.",
    "InMediaRes Productions, LLC",
    "Catalyst Game Labs",
    "Microsoft Corporation",
    "Harebrained Schemes",
    "Piranha Games",
  ];

  it("name every owner of BattleTech's intellectual property in the About credits, the package NOTICE and the package README", () => {
    for (const [where, text] of [
      ["About credits", battletech.credits.owner],
      ["NOTICE", read("packages/family-battletech/NOTICE")],
      ["README", read("packages/family-battletech/README.md")],
    ] as const) {
      for (const owner of owners) expect(text, `${where}: ${owner}`).toContain(owner);
      expect(text, where).toContain("Salvage Rights Archive Team");
      expect(text, where).toMatch(/unofficial, non-commercial fan project/);
    }
  });

  it("give the code's copyright to the team alone, with no personal name, in the wrapper, the packages and the app's credits", () => {
    const files = [
      "NOTICE",
      "LICENSING.md",
      "README.md",
      "packages/family-battletech/NOTICE",
      "packages/family-ten-thousand-fleets/LICENSE",
      "packages/family-ten-thousand-fleets/content/NOTICE.md",
    ];
    for (const file of files) expect(read(file), file).not.toMatch(/Chris Fells|@gmail\.com/);
    expect(tenThousandFleets.credits.owner).not.toMatch(/Chris Fells/);
    expect(read("NOTICE")).toContain("Copyright © 2026 Salvage Rights Archive Team.");
    for (const file of ["LICENSE", "packages/host/LICENSE", "packages/shared/LICENSE", "packages/family-example/LICENSE"]) {
      expect(read(file), file).toContain("Copyright © 2026 Salvage Rights Archive Team");
    }
  });

  it("keep the Ten Thousand Fleets code and content as two parts with their own rights holders", () => {
    const licence = read("packages/family-ten-thousand-fleets/LICENSE");
    expect(licence).toMatch(/PART A — CODE\s+Copyright © 2026 Salvage Rights Archive Team\. All rights reserved\./);
    expect(licence).toMatch(/PART B — CONTENT\s+Copyright © 2026 David Niemitz\. All rights reserved\./);
    expect(licence).toContain("NO LICENCE GRANTED");
  });
});

describe("AeroTech", () => {
  it("is one game in the BattleTech family, with its editions inside", () => {
    expect(battletech.games.filter((game) => game.id.startsWith("aerotech")).map((game) => game.id)).toEqual(["aerotech"]);
  });
});

describe("editions", () => {
  it("finds the three edition files", () => {
    expect(editionFiles.sort()).toEqual([
      "edition.dev.json",
      "edition.free.json",
      "edition.ten-thousand-fleets.json",
    ]);
  });

  for (const file of editionFiles) {
    it(`${file} is a valid edition`, () => {
      const edition = readJson(`editions/${file}`) as Edition;
      const manifests = edition.families.map((id) => {
        const manifest = families[id];
        expect(manifest, `family ${id}`).toBeDefined();
        return manifest as FamilyManifest;
      });
      expect(validateEdition(manifests)).toEqual([]);
    });
  }
});

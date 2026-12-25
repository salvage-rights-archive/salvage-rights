import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { validateEdition, validateManifest, type FamilyManifest } from "@salvage-rights/shared";
import battletech from "@salvage-rights/family-battletech";
import example from "@salvage-rights/family-example";

const families: Record<string, FamilyManifest> = {
  battletech,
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

  it("carry MegaMek's non-profit volunteers wording, and name Microsoft among those who have not endorsed, affiliated with or licensed the BattleTech family", () => {
    for (const [where, raw] of [
      ["About credits", battletech.credits.owner],
      ["NOTICE", read("packages/family-battletech/NOTICE")],
      ["README", read("packages/family-battletech/README.md")],
    ] as const) {
      const text = raw.replace(/\s+/g, " ");
      expect(text, where).toContain("The Salvage Rights Archive Team is a non-profit group of volunteers creating free software for the BattleTech community.");
      expect(text, where).toContain(
        "not affiliated with, endorsed by, or licensed by Microsoft Corporation, The Topps Company, Inc., Catalyst Game Labs, Harebrained Schemes or Piranha Games.",
      );
    }
  });

  it("do not claim the BattleTech family was made under Microsoft's Game Content Usage Rules: it uses no Microsoft game assets", () => {
    for (const [where, raw] of [
      ["About credits", battletech.credits.owner],
      ["About credits notes", battletech.credits.notes.join(" ")],
      ["NOTICE", read("packages/family-battletech/NOTICE")],
      ["README", read("packages/family-battletech/README.md")],
      ["wrapper NOTICE", read("NOTICE")],
      ["wrapper README", read("README.md")],
      ["host CREDITS", read("packages/host/CREDITS.md")],
    ] as const) {
      const text = raw.replace(/\s+/g, " ");
      expect(text, where).not.toMatch(/Game Content Usage Rules|xbox\.com|created under Microsoft|using assets from/i);
    }
  });

  it("say in LICENSING.md that the BattleTech family is free and non-commercial and follows Microsoft's Rules as policy without claiming to be made under them", () => {
    const text = read("LICENSING.md").replace(/\s+/g, " ");
    expect(text).toContain("The BattleTech family is free and non-commercial.");
    expect(text).toMatch(/As project policy the team follows the conditions of Microsoft's Game Content Usage Rules/);
    expect(text).toMatch(/no selling, no paid access/);
    expect(text).toMatch(/does \*\*not\*\* claim to be made under those Rules, because it uses no Microsoft game assets/);
    // No grant to Microsoft arises, since nothing is distributed under the Rules: there is no licence-tension note to keep.
    expect(text).not.toMatch(/section 10|irrevocable|licence it grants Microsoft/i);
  });

  it("give the code's copyright to the team alone, with no personal name, in the wrapper, the packages and the app's credits", () => {
    const files = [
      "NOTICE",
      "LICENSING.md",
      "README.md",
      "packages/family-battletech/NOTICE",
    ];
    for (const file of files) expect(read(file), file).not.toMatch(/Chris Fells|@gmail\.com/);
    expect(read("NOTICE")).toContain("Copyright © 2026 Salvage Rights Archive Team.");
    for (const file of ["LICENSE", "packages/host/LICENSE", "packages/shared/LICENSE", "packages/family-example/LICENSE"]) {
      expect(read(file), file).toContain("Copyright © 2026 Salvage Rights Archive Team");
    }
  });
});

describe("AeroTech", () => {
  it("is one game in the BattleTech family, with its editions inside", () => {
    expect(battletech.games.filter((game) => game.id.startsWith("aerotech")).map((game) => game.id)).toEqual(["aerotech"]);
  });
});

describe("editions", () => {
  it("finds the two edition files", () => {
    expect(editionFiles.sort()).toEqual([
      "edition.dev.json",
      "edition.free.json",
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

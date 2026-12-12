import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { communityLinksFor, hasSharedTable, type FamilyManifest } from "@salvage-rights/shared";
import battletech from "@salvage-rights/family-battletech";
import tenThousandFleets from "@salvage-rights/family-ten-thousand-fleets";
import example from "@salvage-rights/family-example";

/**
 * The host talks about table servers only in a build that has a shared table, and it learns that from the families'
 * routes. These tests run it on the real families, so a family that renames its shared-table page, or an edition that
 * gains one, is noticed here.
 */
const families: Record<string, FamilyManifest> = { battletech, "ten-thousand-fleets": tenThousandFleets, example };

const editionFamilies = (id: string): FamilyManifest[] => {
  const edition = JSON.parse(readFileSync(resolve(process.cwd(), "editions", `edition.${id}.json`), "utf8")) as { families: string[] };
  return edition.families.map((family) => families[family] as FamilyManifest);
};

describe("which real editions talk about table servers", () => {
  it("does for the family that has shared tables", () => {
    expect(hasSharedTable([battletech])).toBe(true);
    expect(communityLinksFor([battletech]).map((link) => link.id)).toContain("host");
  });

  it("does not for the family with no shared table", () => {
    expect(hasSharedTable([tenThousandFleets])).toBe(false);
    expect(communityLinksFor([tenThousandFleets]).map((link) => link.id)).toEqual(["bug", "enhancement", "comment"]);
  });

  it("follows the families of each edition file", () => {
    expect(hasSharedTable(editionFamilies("free"))).toBe(true);
    expect(hasSharedTable(editionFamilies("ten-thousand-fleets"))).toBe(false);
  });
});

describe("the browser policy follows the same fact as the Table server box", () => {
  it("is set in a family's package.json exactly when its routes keep a shared table", () => {
    for (const [id, manifest] of Object.entries(families)) {
      const pkg = JSON.parse(readFileSync(resolve(process.cwd(), "packages", `family-${id}`, "package.json"), "utf8")) as {
        salvageRights?: { sharedTables?: unknown };
      };
      expect(pkg.salvageRights?.sharedTables === true, id).toBe(hasSharedTable([manifest]));
    }
  });
});

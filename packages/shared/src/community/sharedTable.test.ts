import { describe, expect, it } from "vitest";
import type { FamilyManifest, FamilyRoute, GameManifest } from "../family";
import { COMMUNITY_LINKS } from "./links";
import { SHARED_TABLE_ROUTE, communityLinksFor, hasSharedTable } from "./sharedTable";

const route = (path: string): FamilyRoute => ({ path, label: path, section: "play", load: () => Promise.resolve({ default: () => null }) });
const game = (id: string, ready: boolean, paths: string[]): GameManifest => ({ id, shortName: id, fullName: id, ready, routes: paths.map(route) });

function family(id: string, games: GameManifest[], routes: FamilyRoute[] = []): FamilyManifest {
  return {
    id,
    name: id,
    blurb: "",
    accent: "rust",
    games,
    unitTypes: [],
    eras: [],
    measures: ["inches"],
    routes,
    credits: { owner: "", license: "Apache-2.0", notes: [] },
  };
}

describe("an edition with a shared table", () => {
  it("is one with a ready game that has a shared-table page", () => {
    expect(SHARED_TABLE_ROUTE).toBe("shared-table");
    expect(hasSharedTable([family("a", [game("g", true, ["home", "shared-table"])])])).toBe(true);
  });

  it("finds it in any family of the build", () => {
    expect(hasSharedTable([family("a", [game("g", true, ["home"])]), family("b", [game("h", true, ["shared-table"])])])).toBe(true);
  });

  it("counts a family-wide shared-table page", () => {
    expect(hasSharedTable([family("a", [game("g", true, ["home"])], [route("shared-table")])])).toBe(true);
  });

  it("does not count a game that is not ready, because its pages are not served", () => {
    expect(hasSharedTable([family("a", [game("g", false, ["shared-table"])])])).toBe(false);
  });

  it("is not one with no such page, or no family", () => {
    expect(hasSharedTable([family("a", [game("g", true, ["home", "table"])])])).toBe(false);
    expect(hasSharedTable([])).toBe(false);
  });
});

describe("the feedback links of a build", () => {
  it("are all four where there is a shared table", () => {
    expect(communityLinksFor([family("a", [game("g", true, ["shared-table"])])])).toEqual(COMMUNITY_LINKS);
  });

  it("leave out Host a community server where there is none, and keep the bug, enhancement and comment links", () => {
    const ids = communityLinksFor([family("a", [game("g", true, ["home"])])]).map((link) => link.id);
    expect(ids).toEqual(["bug", "enhancement", "comment"]);
  });
});

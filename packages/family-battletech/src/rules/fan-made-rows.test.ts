// Owner ruling 13 (2026-12-03): Fan-made rows and above go to every edition, at their own figures. A catalog row whose level is Fan-made is on offer at the Fan-made level and above in every edition whose ladder has that
// level, whatever game or list the row came with. Nothing else about what an edition or game offers changes. The rows here are made for the test; a later test checks the real catalog rows.
import { describe, expect, it } from "vitest";
import { rowOffered } from "../data/rulesets";
import type { RulesLevel } from "../data/chassis";
import { createCatalog, expand } from "./catalog";
import type { EquipmentGroup } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import { levelItems } from "./levels";

const BOOK = { book: "A fan book", page: 1 };
const GROUPS: EquipmentGroup[] = [
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", cite: BOOK, checked: "page", slots: 1, tons: 1, heat: 1, availability: [{ from: 2100 }], units: ["mech"] },
    items: [
      // A fan-made row of one game's file, a licensed non-canon one of the same, and a fan-made one of Classic's own table with a figure of its own.
      { id: "fan-gun-is", name: "Fan Gun", games: ["gothic"], rulesLevel: "fan-made", damage: "3", range: [0, 3, 6, 9] },
      { id: "licensed-gun-is", name: "Licensed Gun", games: ["gothic"], rulesLevel: "licensed-noncanon", damage: "3", range: [0, 3, 6, 9] },
      { id: "fan-classic-is", name: "Fan Classic Gun", rulesLevel: "fan-made", damage: "5", range: [0, 3, 6, 9] },
      { id: "plain-gothic-is", name: "Gothic Gun", games: ["gothic"], rulesLevel: "standard", damage: "3", range: [0, 3, 6, 9] },
    ],
  },
];
const catalog = createCatalog(expand(GROUPS));
const LEVELS: RulesLevel[] = ["introductory", "standard", "advanced", "experimental", "licensed-noncanon", "fan-made", "unlimited"];
const offered = (edition: string, level: RulesLevel) => catalog.offered(edition, { techBase: "inner-sphere", year: null, level }).map((r) => r.id);
const MR = "master-rules-revised";

describe("a Fan-made row", () => {
  it("is on offer to Master Rules, Revised at Fan-made and Unlimited, and at no level below", () => {
    for (const level of ["standard", "experimental", "licensed-noncanon"] as const) expect([level, offered(MR, level).includes("fan-gun-is")]).toEqual([level, false]);
    for (const level of ["fan-made", "unlimited"] as const) expect([level, offered(MR, level).includes("fan-gun-is")]).toEqual([level, true]);
  });
  it("is on offer to a current edition at Fan-made and above, though the file it came from was Gothic's, and to Gothic at Fan-made", () => {
    for (const edition of ["total-warfare", "core-rulebook"]) {
      expect([edition, offered(edition, "experimental").includes("fan-gun-is")]).toEqual([edition, false]);
      expect([edition, offered(edition, "fan-made").includes("fan-gun-is")]).toEqual([edition, true]);
      expect([edition, offered(edition, "fan-made").includes("fan-classic-is")]).toEqual([edition, true]);
    }
    expect(offered("gothic", "fan-made")).toContain("fan-gun-is");
  });
  it("carries its own figures: the row is the one catalog row, not a copy", () => {
    expect(catalog.rowFor("fan-gun-is", MR)).toMatchObject({ damage: "3", tons: 1 });
    expect(catalog.rowFor("fan-classic-is", MR)).toMatchObject({ damage: "5" });
  });
  it("leaves what each edition offers otherwise as it was: a row of another level or of another game stays hidden below Unlimited", () => {
    // The licensed non-canon row (Gothic's Unofficial) and the plain Gothic row are not Fan-made: no edition but Gothic offers them before Unlimited.
    for (const edition of [MR, "total-warfare"]) for (const level of LEVELS.filter((l) => l !== "unlimited")) expect([edition, level, offered(edition, level).some((id) => id === "licensed-gun-is" || id === "plain-gothic-is")]).toEqual([edition, level, false]);
    expect(offered("gothic", "standard")).toContain("plain-gothic-is");
    expect(offered(MR, "unlimited")).toContain("licensed-gun-is");
  });
  it("is the Pleiades Mechworks, transformable, extendable turret and Archaeology-TRO rows in today's catalog, and no other", async () => {
    const { loadCatalog } = await import("./catalog");
    const { PLEIADES_EQUIPMENT } = await import("../data/pleiades-mechworks");
    const { TRANSFORMABLE_EQUIPMENT } = await import("../data/transformable-gear");
    const { ARCHAEOLOGY_EQUIPMENT } = await import("../data/archaeology-tro");
    const { EXTENDABLE_TURRET_EQUIPMENT } = await import("../data/extendable-turret");
    const { SOLARIS7_VEHICLE_GEAR } = await import("../data/solaris7-vehicle-gear");
    const { SOLARIS7_MECH_GEAR } = await import("../data/solaris7-mech-gear");
    const { DRAGONS_HOBBIES_GEAR } = await import("../data/dragons-hobbies");
    const { VIDEO_GAME_GEAR } = await import("../data/video-game-weapons");
    const { FROGGIE_GEAR } = await import("../data/froggie-gear");
    const { DAMAGE_INC_GEAR, GAUSS_BEAR_GEAR } = await import("../data/old-site-gear");
    const { HEAVY_METAL_GEAR } = await import("../data/heavy-metal-gear");
    const { ORION_GEAR } = await import("../data/orion-gear");
    const { CLAN_2830_GEAR } = await import("../data/clan-2830");
    const { DARK_PHOENIX_GEAR } = await import("../data/dark-phoenix");
    const { SOLARIS7_WEAPONS } = await import("../data/solaris7-weapons");
    const fanMade = (groups: EquipmentGroup[]) =>
      groups.flatMap((group) => group.items.filter((item) => (item.rulesLevel ?? group.defaults.rulesLevel) === "fan-made").map((item) => item.id));
    const expected = [...fanMade(PLEIADES_EQUIPMENT), ...fanMade(TRANSFORMABLE_EQUIPMENT), ...fanMade(ARCHAEOLOGY_EQUIPMENT), ...fanMade(EXTENDABLE_TURRET_EQUIPMENT), ...fanMade(SOLARIS7_VEHICLE_GEAR), ...fanMade(SOLARIS7_MECH_GEAR), ...fanMade(DRAGONS_HOBBIES_GEAR), ...fanMade(VIDEO_GAME_GEAR), ...fanMade(FROGGIE_GEAR), ...fanMade(DAMAGE_INC_GEAR), ...fanMade(GAUSS_BEAR_GEAR), ...fanMade(ORION_GEAR), ...fanMade(HEAVY_METAL_GEAR), ...fanMade(CLAN_2830_GEAR), ...fanMade(DARK_PHOENIX_GEAR), ...fanMade(SOLARIS7_WEAPONS)].sort();
    expect((await loadCatalog()).all().filter((r) => r.rulesLevel === "fan-made").map((r) => r.id).sort()).toEqual(expected);
  });
  it("is not refused by the availability check at Fan-made and is refused below it, and the level it asks is Fan-made, not Unlimited", () => {
    const at = (level: RulesLevel) => bipedRecord({ editionId: MR, year: null, rulesLevel: level, mounts: [mount("f", "fan-gun-is", "RA", 4)] });
    const refused = (level: RulesLevel) => runChecks(at(level), catalog).filter((f) => f.check === "availability" && f.level === "error").map((f) => f.message);
    expect([refused("fan-made"), refused("experimental").length > 0]).toEqual([[], true]);
    const item = levelItems(at("fan-made"), catalog).find((i) => i.what === "equipment");
    expect(item?.level).toBe("fan-made");
  });
  it("is offered by `rowOffered` the same way", () => {
    const row = { id: "fan-gun-is", rulesLevel: "fan-made" as const };
    expect([rowOffered(row, MR, "experimental"), rowOffered(row, MR, "fan-made")]).toEqual([false, true]);
    expect(rowOffered({ id: "fan-gun-is" }, MR, "fan-made")).toBe(false);
  });
});

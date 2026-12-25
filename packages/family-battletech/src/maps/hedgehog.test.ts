// The Hedgehog of Stardate Vol. 3 No. 5 on the map board (data/hedgehog.ts): its own hit table, and damage that goes from a leg to its mounting and then to the body.
import { beforeAll, describe, expect, it } from "vitest";
import { hedgehogHit } from "../data/hedgehog";
import { magazineDesignOf } from "../rules/battletechnology-designs";
import type { Catalog } from "../rules/catalog";
import { loadCatalog } from "../rules/catalog";
import { structurePoints } from "../rules/mech";
import type { MechRecord } from "../rules/mech";
import { slotsFrom } from "./critical";
import { damageLocation, inward, locationsFrom } from "./damage";
import { bodyOf } from "./units";
import type { BoardUnit } from "./units";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the Hedgehog on the map board", () => {
  const board = (): BoardUnit => {
    const unit = magazineDesignOf("magazine-sd3-5-hdg-2b", "total-warfare", catalog) as MechRecord;
    const locations = locationsFrom(unit.armor, structurePoints(unit));
    const slots = slotsFrom(unit, catalog);
    if (locations === null || slots === null) throw new Error("the board could not read it");
    return { id: "h", name: "Hedgehog", tons: 35, side: 0, column: 1, row: 1, facing: 0, role: "mech", body: bodyOf("armless-tripod"), locations, slots } as unknown as BoardUnit;
  };

  it("is hit by the table its page prints", () => {
    const column = (side: "left" | "front" | "right") => Array.from({ length: 11 }, (_, i) => hedgehogHit(i + 2, side));
    expect(column("front")).toEqual(["CL", "CL", "CM", "CM", "CT", "CT", "CT", "RL", "LL", "RM", "LM"]);
    expect(column("left")).toEqual(["LL", "LL", "LM", "LM", "CT", "CT", "CT", "CL", "CL", "CM", "HD"]);
    expect(column("right")).toEqual(["RL", "RL", "RM", "RM", "CT", "CT", "CT", "CL", "CL", "CM", "HD"]);
  });

  it("passes damage from a leg to its mounting and then to the body", () => {
    const { locations } = board();
    expect(["LL", "RL", "CL", "LM", "RM", "CM", "CT", "HD"].map((code) => inward(code, locations))).toEqual(["LM", "RM", "CM", "CT", "CT", "CT", null, null]);
    // Any other 'Mech keeps the usual way inward.
    expect([inward("LL"), inward("CL")]).toEqual(["LT", "CT"]);
    // 16 armor and 8 structure in the leg, 12 and 6 in the mounting: 45 points leave 3 for the body.
    const { unit } = damageLocation(board(), "CL", 45, false);
    expect([unit.locations?.CL?.structure, unit.locations?.CM?.structure, unit.locations?.CT?.armor]).toEqual([0, 0, 19]);
  });
});

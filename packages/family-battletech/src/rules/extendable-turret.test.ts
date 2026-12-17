// The fan-made extendable turret (Thunder's idea, data/extendable-turret.ts): its weight, its checks, its credit and the MegaMek block.
import { describe, expect, it } from "vitest";
import { AMMUNITION } from "../data/equipment/ammunition";
import { OTHER } from "../data/equipment/other";
import { WEAPONS } from "../data/equipment/weapons";
import { EXTENDABLE_TURRET_CLASSIC_RULES, EXTENDABLE_TURRET_CREDIT, EXTENDABLE_TURRET_EQUIPMENT } from "../data/extendable-turret";
import { createCatalog, expand } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord, Mount } from "./mech";
import { mtfBlocked } from "./megamek/mtf-write";

const catalog = createCatalog(expand([...WEAPONS, ...AMMUNITION, ...OTHER, ...EXTENDABLE_TURRET_EQUIPMENT]));
const linked = (m: Mount, to: string): Mount => ({ ...m, linkedTo: to });

/** A 50-ton biped at the Fan-made level with a turret in the left torso holding two medium lasers. */
const turreted = (extra: Mount[] = []): MechRecord =>
  bipedRecord({
    rulesLevel: "fan-made",
    mounts: [mount("t", "extendable-turret-is", "LT", 0), linked(mount("ml1", "medium-laser-is", "LT", 2), "t"), linked(mount("ml2", "medium-laser-is", "LT", 3), "t"), ...extra],
  });
const tonsOf = (record: MechRecord, id: string) => catalog.factsOf(record.mounts.find((m) => m.id === id) ?? mount("x", null, null, null), record)?.tons;
const turretFindings = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "extendable-turret");

describe("the extendable turret's construction (rule B)", () => {
  it("is a Fan-made item of 2 slots, credited to Thunder", () => {
    const rows = expand(EXTENDABLE_TURRET_EQUIPMENT);
    expect(rows.map((r) => [r.id, r.techBase, r.slots, r.rulesLevel])).toEqual([
      ["extendable-turret-is", "inner-sphere", 2, "fan-made"],
      ["extendable-turret-clan", "clan", 2, "fan-made"],
    ]);
    for (const row of rows) expect(row.credit).toBe(EXTENDABLE_TURRET_CREDIT);
    expect(EXTENDABLE_TURRET_CREDIT).toMatch(/game mechanics are Thunder's idea.*our own words.*Alpha Strike and Aces rules are ours/);
    expect(EXTENDABLE_TURRET_CLASSIC_RULES.map((r) => r.letter)).toEqual(["A", "B", "C", "D", "E", "F"]);
  });

  it("weighs a fifth of the weapons linked to it, rounded up to the half ton", () => {
    expect(tonsOf(turreted(), "t")).toBe(0.5); // 2 tons of lasers: 0.4, rounded up
    const ac = bipedRecord({ rulesLevel: "fan-made", mounts: [mount("t", "extendable-turret-is", "RT", 0), linked(mount("ac", "ac-10-is", "RT", 2), "t")] });
    expect(tonsOf(ac, "t")).toBe(2.5); // 12 tons: 2.4, rounded up
    const empty = bipedRecord({ rulesLevel: "fan-made", mounts: [mount("t", "extendable-turret-is", "RT", 0)] });
    expect(tonsOf(empty, "t")).toBe(0);
  });

  it("is legal with its weapons in its own location", () => {
    expect(turretFindings(turreted())).toEqual([]);
  });

  it("holds weapons only, each in its location and none split, and one turret to a location", () => {
    const wrongPlace = turreted([linked(mount("ml3", "medium-laser-is", "RT", 0), "t")]);
    expect(turretFindings(wrongPlace).map((f) => [f.level, f.where])).toEqual([["error", { mountId: "ml3" }]]);
    const notWeapon = turreted([linked(mount("hs", "heat-sink-is", "LT", 4), "t")]);
    expect(turretFindings(notWeapon).map((f) => f.message)).toEqual(["hs is not a weapon, and an extendable turret holds weapons only."]);
    const two = turreted([mount("t2", "extendable-turret-is", "LT", 5)]);
    expect(turretFindings(two).map((f) => [f.level, f.where])).toEqual([
      ["error", { mountId: "t2" }],
      ["warning", { mountId: "t2" }],
    ]);
  });
});

describe("MegaMek", () => {
  it("refuses to export a 'Mech that mounts an extendable turret", () => {
    expect(mtfBlocked(turreted())).toMatch(/no extendable turret/);
    expect(mtfBlocked(bipedRecord())).toBeUndefined();
  });
});

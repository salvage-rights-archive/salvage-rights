import { describe, expect, it } from "vitest";
import { newRecord } from "./mech";
import type { MechRecord, Mount } from "./mech";
import { layoutAdvice, layoutKey, nextModel } from "./layout-match";
import type { ListedDesign } from "./layout-match";

const EDITION = "total-warfare";
let seq = 0;
const mount = (name: string, location: Mount["location"], rear = false): Mount => ({ id: `m${String(++seq)}`, equipmentId: name.toLowerCase().replace(/\W+/g, "-"), name, techBase: "inner-sphere", location, slot: null, ...(rear ? { rear: true as const } : {}) });
const archer = (id: string, model: string, mounts: Mount[]): MechRecord => {
  const record = newRecord({ chassis: "Archer", model, tons: 70, walk: 4, techBase: "inner-sphere", configuration: "biped", year: 3025 }, EDITION, id);
  return { ...record, mounts: [...record.mounts, ...mounts] };
};
const listed = (record: MechRecord, source = "saved on this device"): ListedDesign => ({ id: record.id, chassis: record.name.chassis, model: record.name.model, source, record });
const stock = () => [mount("LRM 20", "LT"), mount("LRM 20", "RT"), mount("Medium Laser", "LA"), mount("Medium Laser", "RA"), mount("Medium Laser", "CT", true)];

describe("the Combined Unit List naming rule", () => {
  it("compares locations, not slots, and tells a rear mount from a forward one", () => {
    const a = archer("a", "ARC-2R", stock());
    const moved = archer("b", "ARC-2R", stock().map((m) => ({ ...m, slot: 5 })));
    expect(layoutKey(moved)).toBe(layoutKey(a));
    const forward = archer("c", "ARC-2R", stock().map((m) => (m.location === "CT" ? { ...m, rear: undefined } : m)) as Mount[]);
    expect(layoutKey(forward)).not.toBe(layoutKey(a));
    const other = archer("d", "ARC-2R", stock().map((m) => (m.location === "LA" ? { ...m, location: "LT" as const } : m)));
    expect(layoutKey(other)).not.toBe(layoutKey(a));
  });

  it("an armor, structure or engine change is another layout", () => {
    const a = archer("a", "ARC-2R", stock());
    expect(layoutKey({ ...a, chassis: { ...a.chassis, armorType: "Ferro-Fibrous" } })).not.toBe(layoutKey(a));
    expect(layoutKey({ ...a, chassis: { ...a.chassis, structure: "Endo Steel" } })).not.toBe(layoutKey(a));
    expect(layoutKey({ ...a, chassis: { ...a.chassis, engine: { ...a.chassis.engine, type: "XL" } } })).not.toBe(layoutKey(a));
  });

  it("numbers the next free model name", () => {
    expect(nextModel("ARC-3R", ["ARC-3R"])).toBe("ARC-3R2");
    expect(nextModel("ARC-3R", ["ARC-3R", "ARC-3R2", "arc 3r3"])).toBe("ARC-3R4");
    expect(nextModel("MAD-3", ["MAD-3"])).toBe("MAD-3-2");
  });

  it("proposes the model that already has the layout, and a new number where the name is taken", () => {
    const stockArcher = archer("listed", "ARC-2R", stock());
    const mine = archer("mine", "ARC-3R", stock());
    expect(layoutAdvice(mine, [listed(stockArcher, "Solaris7 armories")]).match?.id).toBe("listed");

    const changed = archer("mine", "ARC-2R", [...stock(), mount("Small Laser", "HD")]);
    const advice = layoutAdvice(changed, [listed(stockArcher)]);
    expect(advice.match).toBeUndefined();
    expect(advice.rename).toBe("ARC-2R2");
    expect(advice.clashes.map((d) => d.id)).toEqual(["listed"]);
  });

  it("says nothing of a design compared with itself or with another chassis", () => {
    const a = archer("a", "ARC-2R", stock());
    expect(layoutAdvice(a, [listed(a)])).toEqual({ clashes: [] });
    const other = { ...archer("b", "ARC-2R", stock()), name: { chassis: "Warhammer", model: "ARC-2R" } };
    expect(layoutAdvice(a, [listed(other)])).toEqual({ clashes: [] });
  });
});

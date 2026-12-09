// What the simplified fighter's builder asks of the rules module (Rules of Warfare pp. 70-75, plan rules-of-warfare task 9): a saved fighter
// read back leniently, the rows its tables list for a fighter, and the ton of ammunition a weapon that uses any brings with it.
import { beforeAll, describe, expect, it } from "vitest";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { fighterAmmoTon, fighterItemsOffered, fighterWithDefaults, newSimplifiedFighter } from "./simplified-fighter";

const EDITION = "rules-of-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

describe("the simplified fighter's builder", () => {
  it("reads back a saved fighter, keeping what it does not know and mending what it can", () => {
    const record = newSimplifiedFighter({ id: "f1", chassis: "Sabre", model: "SB-27", classId: "medium", bombs: 3, mounts: [{ equipmentId: "ppc-is" }] }, EDITION);
    expect(fighterWithDefaults(structuredClone(record), "other")).toEqual(record);
    // A key this version does not know stays with the record, as the other unit types keep theirs.
    expect(fighterWithDefaults({ ...structuredClone(record), note: "kept" }, "other")).toMatchObject({ id: "f1", classId: "medium", note: "kept" });
    // A record without an id takes the key's; one of another type, or without a class, is not a fighter.
    expect(fighterWithDefaults({ ...structuredClone(record), id: "" }, "key-id")?.id).toBe("key-id");
    expect(fighterWithDefaults({ ...structuredClone(record), unitType: "mech" }, "key-id")).toBeUndefined();
    expect(fighterWithDefaults({ ...structuredClone(record), classId: "assault" }, "key-id")).toBeUndefined();
    expect(fighterWithDefaults("not a fighter", "key-id")).toBeUndefined();
  });

  it("names a fighter as every other unit is named, so the shared store and file work for it", () => {
    const record = newSimplifiedFighter({ id: "f1", chassis: "Sabre", model: "SB-27", classId: "medium" }, EDITION);
    expect(record.name).toEqual({ chassis: "Sabre", model: "SB-27" });
    expect("chassis" in record).toBe(false);
    // A name with a part missing reads back with that part empty.
    expect(fighterWithDefaults({ ...structuredClone(record), name: { chassis: "Sabre" } }, "key-id")?.name).toEqual({ chassis: "Sabre", model: "" });
  });

  it("offers the weapons and equipment the book's tables list, and nothing the system does not assign", () => {
    const ids = fighterItemsOffered(catalog, EDITION).map((row) => row.id);
    expect(ids).toContain("ppc-is");
    expect(ids).toContain("medium-laser-is");
    // A row the book's tables leave out is not offered (the Heavy Large Laser, audit A 5.2).
    expect(ids).not.toContain("heavy-large-laser-clan");
    // Ammunition is added with the weapon that uses it, never on its own; the parts the system does not assign are not offered.
    expect(ids.filter((id) => id.startsWith("ammo-"))).toEqual([]);
    expect(ids).not.toContain("heat-sink-is");
  });

  it("names the ton of ammunition a weapon that uses any brings with it", () => {
    expect(fighterAmmoTon("lrm-10-is", catalog)).toBe("ammo-lrm-10-is");
    expect(fighterAmmoTon("medium-laser-is", catalog)).toBeUndefined();
  });
});

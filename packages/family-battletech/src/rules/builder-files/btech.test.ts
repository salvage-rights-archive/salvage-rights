// Btech's libraries, read from made-up designs in the program's own layout.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { weights } from "../mech";
import type { MechRecord } from "../mech";
import { btechDesign as design } from "./fixtures";
import type { BtechDesign } from "./fixtures";
import { builderKind, fromBuilderFile } from "./index";

const catalog = await loadCatalog();
let id = 0;
const [HD, RA, RL, LL, RT, CT, LT] = [0, 1, 3, 4, 5, 6, 7] as const;

const read = (...designs: number[][]) => fromBuilderFile(Uint8Array.from(designs.flat()), catalog, "total-warfare", "2026-12-24T00:00:00.000Z", () => `id-${String(++id)}`);
const open = (o?: BtechDesign) => {
  const made = read(design(o));
  if (!made?.ok) throw new Error(made?.message ?? "not a builder's file");
  return made;
};
const at = (record: MechRecord, name: string) => record.mounts.filter((m) => m.name === name).map((m) => m.location);

describe("a Btech library", () => {
  it("is told by its even length and its designs", () => {
    expect(builderKind(Uint8Array.from(design()))).toBe("btech");
    expect(builderKind(Uint8Array.from([...design(), ...design()]))).toBe("btech");
    expect(builderKind(Uint8Array.from(design().slice(0, -1)))).toBeUndefined();
    expect(builderKind(new Uint8Array(293))).toBeUndefined();
    expect(builderKind(Uint8Array.from(design({ items: [[999, RT]] })))).toBeUndefined();
  });

  it("opens a design with its armor, its items and their places", () => {
    const { record, notes, library } = open();
    expect(library).toBeUndefined();
    expect([record.name.chassis, record.name.model, record.tons, record.chassis.engine.rating]).toEqual(["Test Walker", "TW-1", 50, 200]);
    expect(record.armor).toMatchObject({ HD: { front: 9 }, LT: { front: 17, rear: 6 }, RT: { front: 17, rear: 6 }, LL: { front: 22 }, RL: { front: 22 }, LA: { front: 15 }, RA: { front: 15 }, CT: { front: 17, rear: 6 } });
    expect([at(record, "Autocannon/20"), at(record, "Autocannon/20 Ammo"), at(record, "Medium Laser")]).toEqual([["RT"], ["RT"], ["LA", "RA"]]);
    expect(weights(record, catalog.factsOf).total).toBe(50);
    expect(notes[0]).toBe("We read this from a file of Btech. It is not saved until you save it. The file does not name its designer.");
  });

  it("reads the marks for the kinds of parts, and each arm's actuators", () => {
    // Double heat sinks, MASC, endo steel, an XL engine and ferro-fibrous; the left arm whole, the right without its lower half.
    const { record, notes } = open({ marks: [0xff, 0x02], items: [[4, RA]], sinks: 10 });
    expect(JSON.stringify(record)).toMatch(/Endo Steel/);
    expect(JSON.stringify(record)).toMatch(/Ferro-Fibrous/);
    expect(JSON.stringify(record)).toMatch(/"xl/i);
    expect(at(record, "MASC")).toHaveLength(1);
    expect(record.mounts.find((m) => m.name === "Medium Laser")).toMatchObject({ location: "RA", slot: 2 });
    expect(notes).toContain("The file does not say where the MASC is, so we chose. Move it as you like in the editor.");
  });

  it("reads the Clans' items by their own numbers, jump jets and the backs of the torsos", () => {
    const { record } = open({ tech: 1, name: "Test Cat - Primary", items: [[58, 8], [58, HD], [114, LL], [114, RL], [114, CT], [189, LT]] });
    expect([record.name.chassis, record.name.model, record.techBase]).toEqual(["Test Cat", "Prime", "clan"]);
    expect(record.mounts.filter((m) => m.equipmentId === "er-medium-laser-clan").map((m) => [m.location, m.rear ?? false])).toEqual(expect.arrayContaining([["RT", true], ["HD", false]]));
    expect(at(record, "Jump Jet").sort()).toEqual(["CT", "LL", "RL"]);
    expect(at(record, "Streak SRM 4 Ammo")).toEqual(["LT"]);
  });

  it("splits a big gun over the arm and the torso", () => {
    const { record } = open({ items: [[14, 0x080f]], marks: [0x1c, 0x06] });
    const gun = record.mounts.find((m) => m.name === "Autocannon/20");
    expect([gun?.location, gun?.split?.location].sort()).toEqual(["RA", "RT"]);
    expect(gun?.location === "RT" ? gun.split?.slots : 10 - (gun?.split?.slots ?? 0)).toBe(8);
  });

  it("says what special missiles were in the tubes", () => {
    const { notes, record } = open({ items: [[21, LT], [133, LT]] });
    expect(at(record, "LRM 15 Ammo")).toEqual(["LT"]);
    expect(notes).toContain("The file has Artemis-guided LRM 15 Ammo. We read the usual kind; choose the special one in the editor.");
  });

  it("opens every design of a library, each with its own notes", () => {
    const made = read(design(), design({ name: "Second SC-2", tons: 55 }), design({ name: "Naga A", tech: 1 }));
    if (!made?.ok) throw new Error(made?.message ?? "not a builder's file");
    expect(made.library?.map((record) => [record.name.chassis, record.name.model, record.tons])).toEqual([["Test Walker", "TW-1", 50], ["Second", "SC-2", 55], ["Naga", "A", 50]]);
    expect(new Set(made.library?.map((record) => record.id)).size).toBe(3);
  });
});

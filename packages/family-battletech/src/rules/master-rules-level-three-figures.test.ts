// Where Maximum Tech, Revised (FanPro 35013) prints a figure that differs from the catalog's, Master Rules, Revised at Level Three takes the book's (plan 9, task 4): the rows' overlays, the prices, the small
// cockpit, the gyros' tech bases, the patchwork slots and what the book keeps from OmniMechs and vehicles. Each figure is audit A's (read against the page images) with its page; Total Warfare keeps the catalog's.
import { beforeAll, describe, expect, it } from "vitest";
import { PATCHWORK_ARMOR } from "../data/chassis";
import { listedLevel, MASTER_RULES_REVISED } from "../data/rulesets";
import { partAvailable } from "./availability";
import { loadCatalog, mountableOn, podMountable } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { runChecks } from "./checks";
import { ammoPriceOf, priceOf } from "./cost";
import { bipedRecord, mount } from "./fixtures";
import { patchworkOffered } from "./levels";
import { layout } from "./mech";
import { inventoryLines as inventory } from "./catalog";
import type { MechRecord } from "./mech";
import { patchworkSlotsFor } from "./mech";

const MR = "master-rules-revised";
const TW = "total-warfare";
const MAXIMUM = "Maximum Tech, Revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const seen = (id: string, edition: string): EquipmentRow => catalog.rowFor(id, edition) as EquipmentRow;
const record = (patch: Partial<MechRecord> = {}): MechRecord => bipedRecord({ editionId: MR, year: null, rulesLevel: "experimental", ...patch });

describe("the weapons and equipment whose figures differ in Maximum Tech's tables", () => {
  it("prints the Laser AMS heat as 2D6 and counts 12 for it (pp. 72, 85, 86), and the Clan one at 1.5 t and 2 slots (p. 86) (and 4 more checks, each labelled in the body)", () => {
    // prints the Laser AMS heat as 2D6 and counts 12 for it (pp. 72, 85, 86), and the Clan one at 1.5 t and 2 slots (p. 86)
    {
      const is = seen("laser-anti-missile-system-is", MR);
      expect([is.tons, is.slots, is.heat, is.heatRoll]).toEqual([1.5, 2, 12, "2D6"]);
      const clan = seen("laser-anti-missile-system-clan", MR);
      expect([clan.tons, clan.slots, clan.heat, clan.heatRoll]).toEqual([1.5, 2, 12, "2D6"]);
      // Total Warfare keeps its own rows: heat 7 and 5, 1 t and 1 slot for the Clan one.
      expect([seen("laser-anti-missile-system-is", TW).heat, seen("laser-anti-missile-system-is", TW).heatRoll]).toEqual([7, undefined]);
      expect([seen("laser-anti-missile-system-clan", TW).tons, seen("laser-anti-missile-system-clan", TW).slots, seen("laser-anti-missile-system-clan", TW).heat]).toEqual([1, 1, 5]);
    }
    // puts the 2D6 on the sheet's inventory line where the book prints it, and the figure on a current edition's
    {
      const sheet = (edition: string) => inventory({ ...record({ editionId: edition }), mounts: [mount("a", "laser-anti-missile-system-is", "RT", 0)] }, catalog)[0]?.heat;
      expect([sheet(MR), sheet(TW)]).toEqual(["2D6", "7"]);
    }
    // weighs the heavy flamer 1 t with the range 2, 4, 6 (pp. 78, 85)
    {
      const flamer = seen("heavy-flamer-is", MR);
      expect([flamer.tons, flamer.slots, flamer.heat, flamer.damage, flamer.range]).toEqual([1, 1, 5, "4", [0, 2, 4, 6]]);
      expect([seen("heavy-flamer-is", TW).tons, seen("heavy-flamer-is", TW).range]).toEqual([1.5, [0, 2, 3, 4]]);
    }
    // gives the Thumper cannon heat 6 (p. 85), and the three cannons the damage the table prints for the target hex and the hexes beside it
    expect(seen("thumper-cannon-is", MR).heat).toBe(6);
    expect(seen("thumper-cannon-is", TW).heat).toBe(5);
    expect([seen("thumper-cannon-is", MR).damage, seen("sniper-cannon-is", MR).damage, seen("long-tom-cannon-is", MR).damage]).toEqual(["5/2", "10/5", "20/10"]);
    // weighs the Clan Angel ECM 1.5 t (p. 86) and gives the null-signature system heat 10 (pp. 83, 85)
    expect([seen("angel-ecm-clan", MR).tons, seen("angel-ecm-clan", TW).tons]).toEqual([1.5, 2]);
    expect([seen("null-signature-system-is", MR).heat, seen("null-signature-system-is", TW).heat]).toEqual([10, undefined]);
  });
  it("lists each of them at Level Three, on the page that prints it (and 3 more checks, each labelled in the body)", () => {
    // lists each of them at Level Three, on the page that prints it
    {
      const pages: [string, number][] = [
        ["laser-anti-missile-system-is", 85], ["laser-anti-missile-system-clan", 86], ["heavy-flamer-is", 85], ["ammo-heavy-flamer-is", 85], ["thumper-cannon-is", 85], ["ammo-thumper-cannon-is", 85],
        ["angel-ecm-clan", 86], ["null-signature-system-is", 85],
      ];
      for (const [id, page] of pages) expect([id, listedLevel("equipment", id, MASTER_RULES_REVISED)]).toEqual([id, { level: "experimental", book: MAXIMUM, page }]);
    }
    // prices the heavy flamer 20,000 and its ammunition 2,000 a ton (pp. 78, 85, 87) and the null-signature system 2,000,000 (p. 87), and leaves Total Warfare's prices
    expect(priceOf(seen("heavy-flamer-is", MR), MR)?.price).toBe(20_000);
    expect(ammoPriceOf(seen("ammo-heavy-flamer-is", MR), MR)?.price).toEqual({ perTon: 2_000 });
    expect(priceOf(seen("null-signature-system-is", MR), MR)).toMatchObject({ price: 2_000_000, cite: { book: MAXIMUM, page: 87 } });
    expect(priceOf(seen("heavy-flamer-is", TW), TW)?.price).toBe(11_250);
    expect(priceOf(seen("null-signature-system-is", TW), TW)?.price).toBe(1_400_000);
    // keeps the coolant pod off OmniMech pods (p. 77) and CASE II off vehicles (p. 77)
    for (const id of ["coolant-pod-is", "coolant-pod-clan"]) expect([id, podMountable(seen(id, MR)), podMountable(seen(id, TW))]).toEqual([id, false, true]);
    for (const id of ["case-ii-is", "case-ii-clan"]) expect([id, mountableOn(seen(id, MR), "vehicle")]).toEqual([id, false]);
    // prices component armor 150,000 a slot: a half-ton item for one slot and a ton for two (p. 87)
    // The weight is a half ton a slot (p. 62) and the catalog prices a ton of it 300,000, which is the book's price a slot; the cockpit's ton for one slot is task 6's.
    expect(priceOf(seen("armored-component-is", MR), MR)).toMatchObject({ price: { perWeight: 300_000 } });
  });
});

describe("the parts whose figures differ in Maximum Tech", () => {
  it("frees head slot 6 alone for the small cockpit, which keeps its sensors where the standard cockpit has them (p. 61) (and 3 more checks, each labelled in the body)", () => {
    // frees head slot 6 alone for the small cockpit, which keeps its sensors where the standard cockpit has them (p. 61)
    {
      const small = (edition: string) => {
        const base = record({ editionId: edition });
        const made = { ...base, chassis: { ...base.chassis, cockpit: "small" } };
        return layout(made, catalog.factsOf).slots.HD?.map((cell) => cell.label);
      };
      expect(small(MR)).toEqual(["Life Support", "Sensors", "Cockpit", "", "Sensors", ""]);
      expect(small(TW)).toEqual(["Life Support", "Sensors", "Cockpit", "Sensors", "", ""]);
    }
    // opens the compact, heavy-duty and XL gyros to both tech bases, as the book bars neither (p. 62)
    for (const key of ["compact", "heavy-duty", "xl"]) {
      expect([key, partAvailable("gyro", key, { ...record({ techBase: "clan" }), editionId: MR })]).toEqual([key, true]);
      expect([key, partAvailable("gyro", key, { ...record({ techBase: "clan" }), editionId: MR, rulesLevel: "standard" })]).toEqual([key, false]);
      expect([key, partAvailable("gyro", key, { ...record({ techBase: "clan" }), editionId: TW })]).toEqual([key, false]);
    }
    expect(listedLevel("part", "gyro:compact", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 62 });
    // opens the compact engine to both tech bases too, as its row of the Combined Engines Table names neither (p. 58, our reading)
    expect(partAvailable("engine", "compact", { ...record({ techBase: "clan" }), editionId: MR })).toBe(true);
    expect(partAvailable("engine", "compact", { ...record({ techBase: "clan" }), editionId: TW })).toBe(false);
    // offers the small cockpit at Level Three, and not at Level Two (p. 61)
    expect(partAvailable("cockpit", "small", record())).toBe(true);
    expect(partAvailable("cockpit", "small", record({ rulesLevel: "standard" }))).toBe(false);
  });
});

describe("patchwork armor (p. 75)", () => {
  it("takes the slots the book prints: Ferro-Fibrous 3, Heavy Ferro-Fibrous 4, Reactive 3 for an Inner Sphere 'Mech, and the table's own for the rest (and 1 more checks, each labelled in the body)", () => {
    // takes the slots the book prints: Ferro-Fibrous 3, Heavy Ferro-Fibrous 4, Reactive 3 for an Inner Sphere 'Mech, and the table's own for the rest
    expect([patchworkSlotsFor("ferro-fibrous", MR), patchworkSlotsFor("heavy-ferro-fibrous", MR), patchworkSlotsFor("reactive", MR)]).toEqual([3, 4, 3]);
    expect([patchworkSlotsFor("light-ferro-fibrous", MR), patchworkSlotsFor("ferro-fibrous-clan", MR), patchworkSlotsFor("laser-reflective", MR), patchworkSlotsFor("laser-reflective-clan", MR), patchworkSlotsFor("reactive-clan", MR), patchworkSlotsFor("hardened", MR)]).toEqual([1, 1, 2, 1, 1, 0]);
    expect([patchworkSlotsFor("ferro-fibrous", TW), patchworkSlotsFor("heavy-ferro-fibrous", TW), patchworkSlotsFor("reactive", TW)]).toEqual([2, 3, 2]);
    expect([patchworkSlotsFor("ferro-fibrous"), PATCHWORK_ARMOR.slots["ferro-fibrous"]]).toEqual([2, 2]);
    // is a Level Three option of the edition, offered from there and not before, and its check runs
    {
      expect(listedLevel("part", "option:patchwork", MASTER_RULES_REVISED)).toEqual({ level: "experimental", book: MAXIMUM, page: 75 });
      expect([patchworkOffered(record()), patchworkOffered(record({ rulesLevel: "standard" }))]).toEqual([true, false]);
      const patched = record({ patchwork: { CL: "ferro-fibrous" } });
      expect(runChecks(patched, catalog).filter((f) => f.check === "parts" && f.level === "error")).toEqual([]);
      const low = runChecks({ ...patched, rulesLevel: "standard" }, catalog).filter((f) => f.level === "error");
      expect(low.some((f) => f.check === "level" && /Patchwork/.test(f.message))).toBe(true);
    }
  });
});

describe("what the book keeps from OmniMechs and vehicles", () => {
  const omni = (armorType: string): MechRecord => ({ ...record({ unitType: "omnimech" }), chassis: { ...record().chassis, armorType } });
  it("bars hardened and reactive armor from an OmniMech, and gives laser-reflective armor to it (p. 75)", () => {
    const barred = (armorType: string) => runChecks(omni(armorType), catalog).filter((f) => f.check === "omni-armor" && f.level === "error");
    expect(barred("hardened")).toHaveLength(1);
    expect(barred("hardened")[0]?.cite).toEqual({ book: MAXIMUM, page: 75 });
    expect(barred("reactive")).toHaveLength(1);
    expect(barred("laser-reflective")).toEqual([]);
    // A plain 'Mech may wear them.
    expect(runChecks(record({ chassis: { ...record().chassis, armorType: "hardened" } }), catalog).filter((f) => f.check === "omni-armor")).toEqual([]);
  });
});

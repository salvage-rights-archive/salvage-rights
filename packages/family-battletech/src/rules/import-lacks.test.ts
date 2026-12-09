// What an import's edition lacks of the unit it lands in: the design is read as a current-rules one (Total Warfare's lists, dates and levels)
// and asked against the edition it landed in, as a copy is (plan 1998, task 13).
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { fitToEdition, importLacks, lackNotes, omniImportLacks } from "./copy-edition";
import { mordelBiped, mordelWith } from "./fixtures";
import type { MechRecord } from "./mech";
import { fromMordel } from "./mordel";
import { splitRecord } from "./omni";
import { protoImportLacks } from "./protomech/copy";
import { newProtoRecord } from "./protomech/record";

const MR98 = "master-rules-1998";
const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

/** The made-up 50-ton biped with a Rotary AC/5 in the right torso: a weapon no list of Master Rules (1998) holds. */
function withRotary(): unknown {
  const list = [...(mordelBiped() as { unit: { equipment: unknown[] } }).unit.equipment];
  list.push({ id: 20, name: "Rotary AC/5", location: "RT", technology: "Inner Sphere", slots: 6, associated_id: null });
  return mordelWith(mordelBiped(), { equipment: list });
}

/** The unit imported under an edition, fitted to it as the import page saves it. */
function under(editionId: string): MechRecord {
  const made = fromMordel(withRotary(), catalog, editionId, "2026-12-06T00:00:00.000Z", () => "unit-1");
  if (!made.ok) throw new Error(made.message);
  return fitToEdition(made.record);
}

const notes = (editionId: string) => lackNotes(editionId, importLacks(under(editionId), catalog));

describe("what an import's edition lacks of the unit", () => {
  it("under Master Rules (1998) keeps the Rotary AC/5 mounted, names it, and sets the unit at Unlimited", () => {
    const record = under(MR98);
    expect(record.mounts.some((m) => m.equipmentId === "rotary-ac-5-is")).toBe(true);
    expect(record.rulesLevel).toBe("unlimited");
    expect(notes(MR98)).toContain("Not in Master Rules (1998): Rotary AC/5.");
  });

  it("under Master Rules, Revised says nothing of the Rotary AC/5, which the book prints", () => {
    expect(notes(MR).some((note) => note.includes("Rotary AC/5"))).toBe(false);
  });

  it("under Total Warfare says nothing, since its lists hold everything the design carries", () => {
    expect(notes(TW)).toEqual([]);
  });
});

describe("what an import's edition lacks of an OmniMech chassis and of a ProtoMech", () => {
  /** The Rotary AC/5 biped as an OmniMech whose every item is podded, under an edition. */
  const chassisUnder = (editionId: string) => splitRecord(under(editionId), [], () => "config-1");

  it("names the Rotary AC/5 a configuration carries once, under Master Rules (1998)", () => {
    const said = lackNotes(MR98, omniImportLacks(chassisUnder(MR98), catalog));
    expect(said.filter((note) => note === "Not in Master Rules (1998): Rotary AC/5.")).toHaveLength(1);
  });

  it("says nothing of a chassis under Total Warfare", () => {
    expect(omniImportLacks(chassisUnder(TW), catalog)).toEqual([]);
  });

  it("names a ProtoMech weight Master Rules, Revised does not build, and nothing under Total Warfare", () => {
    const proto = (editionId: string) => newProtoRecord({ id: "p", chassis: "Roc", model: "A", editionId, tons: 12, walk: 4, year: editionId === MR ? null : 3070, rulesLevel: "standard" });
    expect(lackNotes(MR, protoImportLacks(proto(MR), catalog)).some((note) => note.startsWith("Not in Master Rules, Revised: 12 tons"))).toBe(true);
    expect(protoImportLacks(proto(TW), catalog)).toEqual([]);
  });
});

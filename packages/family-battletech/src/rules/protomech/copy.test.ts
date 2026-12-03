// Copying a ProtoMech to another edition, built on the shared pieces as the vehicle's copy is (rules/vehicle/copy.ts): a new unit under the target with nothing taken out, and a list of everything the
// target does not have, from the same answers the ProtoMech checks use.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { copyTargets } from "../copy-edition";
import { checkProto } from "./checks";
import { copyProtoToEdition } from "./copy";
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";

const MR = "master-rules-revised";
const TW = "total-warfare";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: equipmentId, location, ...extra });
const record = (editionId: string, patch: Partial<ProtoRecord> = {}): ProtoRecord => ({
  ...newProtoRecord({ id: "p", chassis: "Roc", model: "A", editionId, tons: 7, walk: 5, year: editionId === MR ? null : 3070, rulesLevel: "standard" }),
  ...patch,
});
const whats = (lacks: { what: string }[]) => lacks.map((l) => l.what);

describe("where a ProtoMech may be copied", () => {
  it("is every other offered edition that builds ProtoMechs, both ways", () => {
    expect(copyTargets(TW, "protomech").map((e) => e.id)).toEqual(["bcr-tm", MR]);
    expect(copyTargets(MR, "protomech").map((e) => e.id)).toEqual([TW, "bcr-tm"]);
  });
});

describe("what a ProtoMech lacks under the book", () => {
  it("names the weight, chassis, tech base, year, level, parts and items the book does not have", () => {
    const wide = record(TW, {
      tons: 12,
      walk: 4,
      configuration: "quad",
      techBase: "mixed",
      rulesLevel: "advanced",
      booster: true,
      partialWing: true,
      jump: 2,
      jumpType: "xjj",
      cockpit: "interface",
      armorType: "edp",
      mounts: [mount("a", "plasma-cannon-clan", "mg")],
    });
    expect(whats(copyProtoToEdition(wide, MR, catalog).lacks)).toEqual([
      "12 tons",
      "Quad (ProtoQuad) chassis",
      "Mixed technology",
      "Year",
      "Advanced level",
      "The Myomer Booster",
      "Partial wing",
      "Extended jump jets (XJJ)",
      "Inner Sphere ProtoMech interface cockpit",
      "Electric Discharge ProtoMech (EDP) armor",
      "Plasma Cannon",
    ]);
  });
  it("names what only the book prints going the other way, and says nothing of a ProtoMech the target has everything of", () => {
    const plain = record(MR, { jump: 2, heatSinks: 2, mounts: [mount("a", "er-medium-laser-clan", "t")] });
    expect(whats(copyProtoToEdition(plain, TW, catalog).lacks)).toEqual(["A year"]);
  });
});

describe("the copy of a ProtoMech", () => {
  it("is a new unit under the target with a new id and (copy) after the model, nothing removed, the OFFICIAL mark dropped, and the source untouched", () => {
    const source = record(TW, { official: { status: "official", book: "TechManual", design: "x" }, booster: true, mounts: [mount("a", "er-medium-laser-clan", "t")], era: "clan-invasion", rulesLevel: "advanced" });
    const before = structuredClone(source);
    const { record: copy } = copyProtoToEdition(source, MR, catalog);
    expect(source).toEqual(before);
    expect(copy.id).not.toBe(source.id);
    expect(copy).toMatchObject({ editionId: MR, year: null, rulesLevel: "standard", name: { chassis: "Roc", model: "A (copy)" }, booster: true });
    expect(copy.era).toBeUndefined();
    expect(copy.official).toBeUndefined();
    expect(copy.mounts).toEqual(source.mounts);
    // The copy keeps the Booster, and the book's own check names it.
    expect(checkProto(copy, catalog).some((f) => f.check === "part" && f.message.includes("Myomer Booster"))).toBe(true);
  });
  it("takes the lowest level of the target's ladder that fits everything, where the source asked for none", () => {
    const { record: copy } = copyProtoToEdition(record(MR, { mounts: [mount("a", "er-medium-laser-clan", "t")] }), TW, catalog);
    expect(copy).toMatchObject({ editionId: TW, rulesLevel: "standard", year: null });
  });
});

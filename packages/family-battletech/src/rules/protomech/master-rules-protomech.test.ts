// A ProtoMech built under Master Rules, Revised (FanPro 35000): construction, pp. 124-126, read against the page images (audit A section 5.3 and
// section 4, "unit-type" and "parts"). Four of the designs are the published ProtoMechs of Maximum Tech, Revised (p. 99, "ProtoMech Table"), which
// the Mordel set holds a record of: their builds (never their Battle Values, which are BV2) add up to their tonnage to the kilogram, and that is the
// check that the arithmetic below is the book's. Every figure is worked in a comment.
import { beforeAll, describe, expect, it } from "vitest";
import { PROTO_STRUCTURE } from "../../data/protomech";
import { createCatalog, loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { ammoKg, engineKg, engineRating, structureKg, structurePoints, tally, usesAmmo } from "./build";
import { checkProto } from "./checks";
import { offeredEquipment } from "./offered";
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";

const MR = "master-rules-revised";
const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition";
const at = (page: number): string => `${BOOK}, p. ${String(page)}`;
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: id, location, ...extra });
const make = (fields: Partial<ProtoRecord> & { tons: number; walk: number }, editionId = MR): ProtoRecord => ({ ...newProtoRecord({ editionId, tons: fields.tons, walk: fields.walk }), ...fields });
const errors = (record: ProtoRecord) => checkProto(record, catalog).filter((f) => f.level === "error");
const named = (record: ProtoRecord, check: string) => checkProto(record, catalog).filter((f) => f.check === check);

/** Roc (7 t), Maximum Tech, Revised p. 99. Walk 5, run 5 x 1.5 = 7.5 -> 8, engine 7 x 8 = 56 -> 60 (rating over 39 not divisible by 5: the next one up).
 *  structure 7 x 100 = 700; engine 60 = 1,500 (Fusion Engine Table, p. 117); cockpit 500; jump 5 x 100 (6 to 9 tons) = 500; heat 5 (ER Medium Laser) x 250 = 1,250;
 *  armor 31 x 50 = 1,550; ER Medium Laser 1,000. 700 + 1,500 + 500 + 500 + 1,250 + 1,550 + 1,000 = 7,000. */
const roc = (): ProtoRecord => make({ tons: 7, walk: 5, jump: 5, heatSinks: 5, mainGun: true, armor: { hd: 3, t: 10, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("l", "er-medium-laser-clan", "mg")] });
/** Harpy (2 t). Walk 3, run 4.5 -> 5, engine 2 x 5 = 10 -> 10 x 25 = 250 (under 40: 25 kg a point). structure 200; engine 250; cockpit 500; jump 3 x 50 (2 to 5 tons) = 150;
 *  armor 11 x 50 = 550; Machine Gun 250; 20 shots x 5 kg = 100. 200 + 250 + 500 + 150 + 550 + 250 + 100 = 2,000. */
const harpy = (): ProtoRecord => make({ tons: 2, walk: 3, jump: 3, armor: { hd: 2, t: 4, la: 1, ra: 1, lg: 3, mg: 0 }, mounts: [mount("g", "machine-gun-clan", "t", { shots: 20 })] });
/** Gorgon (8 t). Walk 4, run 6, engine 8 x 6 = 48 -> 50 = 1,500. structure 800; engine 1,500; cockpit 500; heat 1 (ER Micro Laser) x 250 = 250; armor 34 x 50 = 1,700; ER Micro Laser 250;
 *  LRM 10 tubes x 200 = 2,000; ammunition 12 shots x 10 missiles x 25 / 3 = 1,000. 800 + 1,500 + 500 + 250 + 1,700 + 250 + 2,000 + 1,000 = 8,000. */
const gorgon = (): ProtoRecord =>
  make({ tons: 8, walk: 4, heatSinks: 1, mainGun: true, armor: { hd: 4, t: 12, la: 4, ra: 4, lg: 7, mg: 3 }, mounts: [mount("e", "er-micro-laser-clan", "t"), mount("m", "lrm-5-clan", "mg", { tubes: 10, shots: 12 })] });
/** Minotaur (9 t). Walk 3, run 4.5 -> 5, engine 9 x 5 = 45 = 1,000. structure 900; engine 1,000; cockpit 500; jump 3 x 100 = 300; heat 10 (two ER Medium Lasers) x 250 = 2,500; armor 36 x 50 = 1,800;
 *  two ER Medium Lasers 2,000. 900 + 1,000 + 500 + 300 + 2,500 + 1,800 + 2,000 = 9,000. */
const minotaur = (): ProtoRecord =>
  make({ tons: 9, walk: 3, jump: 3, heatSinks: 10, armor: { hd: 5, t: 15, la: 3, ra: 3, lg: 10, mg: 0 }, mounts: [mount("a", "er-medium-laser-clan", "t"), mount("b", "er-medium-laser-clan", "t")] });

describe("the designs the book's rules build", () => {
  it("weighs four published ProtoMechs at exactly their tonnage and finds nothing wrong, with no year, era or level to ask for", () => {
    for (const [name, record] of [["Roc", roc()], ["Harpy", harpy()], ["Gorgon", gorgon()], ["Minotaur", minotaur()]] as const) {
      expect(tally(record, catalog).total, name).toBe(record.tons * 1000);
      expect(checkProto(record, catalog), name).toEqual([]);
    }
  });
  it("reads the structure and armor tables as printed: 2 to 9 tons, one main gun location of 1 box and 3 armor points", () => {
    // Internal Structure Table (p. 124): head, torso, each arm, legs, main gun boxes; ProtoMech Armor Table (p. 125): the most armor in each.
    const head = [1, 1, 1, 1, 2, 2, 2, 2];
    const legs = [2, 2, 3, 3, 4, 4, 5, 5];
    const armorHead = [3, 3, 4, 4, 5, 5, 6, 6];
    const armorArm = [2, 2, 2, 2, 4, 4, 4, 4];
    const armorLegs = [4, 4, 6, 6, 8, 8, 10, 10];
    const total = [18, 20, 25, 27, 36, 38, 43, 45];
    for (let i = 0; i < 8; i += 1) {
      const tons = i + 2;
      const row = PROTO_STRUCTURE.rows[tons];
      expect(row?.structure, `${String(tons)} t structure`).toEqual({ hd: head[i], t: tons, la: head[i], ra: head[i], lg: legs[i], mg: 1 });
      expect(row?.armor, `${String(tons)} t armor`).toEqual({ hd: armorHead[i], t: 2 * tons, la: armorArm[i], ra: armorArm[i], lg: armorLegs[i], mg: 3 });
      expect(Object.values(row?.armor ?? {}).reduce((s, n) => s + n, 0), `${String(tons)} t total`).toBe(total[i]);
      expect(structureKg({ tons } as ProtoRecord), `${String(tons)} t skeleton`).toBe(tons * 100);
    }
    expect(structurePoints(make({ tons: 9, walk: 3, mainGun: true }))).toBe(2 + 9 + 2 + 2 + 5 + 1);
  });
  it("takes the engine from the Running MP, 25 kg a point under rating 40 and the next engine up above it", () => {
    // 5 t, walk 4: run 6, 5 x 6 = 30 -> 30 x 25 = 750. 4 t, walk 7: run 10.5 -> 11, 4 x 11 = 44 -> the 45 engine, 1,000 (Fusion Engine Table, p. 117).
    const light = make({ tons: 5, walk: 4 });
    const odd = make({ tons: 4, walk: 7 });
    expect([engineRating(light), engineKg(light), engineRating(odd), engineKg(odd)]).toEqual([30, 750, 45, 1000]);
  });
});

describe("the findings cite the book's own pages", () => {
  it("allows 2 to 9 tons, Clan only, biped only, and says so on p. 124", () => {
    const heavy = make({ tons: 10, walk: 3 });
    const weight = named(heavy, "weight").find((f) => f.level === "error" && f.where?.field === "tons");
    expect(weight?.message).toContain("2 to 9 tons");
    expect(weight?.cite).toBe(at(124));
    expect(named(make({ tons: 9, walk: 3 }), "weight").filter((f) => f.where?.field === "tons")).toEqual([]);
    const mixed = { ...make({ tons: 5, walk: 3 }), techBase: "mixed", rulesLevel: "advanced" as const };
    expect(named(mixed, "tech-base").map((f) => [f.level, f.cite])).toEqual([["error", at(124)]]);
    expect(named({ ...make({ tons: 5, walk: 3 }), techBase: "inner-sphere" }, "tech-base").map((f) => [f.level, f.cite])).toEqual([["error", at(124)]]);
    for (const configuration of ["quad", "glider"]) expect(named({ ...make({ tons: 12, walk: 4 }), configuration }, "configuration").map((f) => [f.level, f.cite]), configuration).toEqual([["error", at(124)]]);
  });
  it("does not have the Myomer Booster, partial wing, extended jump jets, UMUs, the Inner Sphere interface or Electric Discharge armor", () => {
    const parts: [string, Partial<ProtoRecord>][] = [
      ["The Myomer Booster", { booster: true }],
      ["Partial wing", { partialWing: true, jump: 2 }],
      ["Extended jump jets (XJJ)", { jumpType: "xjj", jump: 2 }],
      ["Underwater maneuvering units (UMU)", { jumpType: "umu", jump: 2 }],
      ["Inner Sphere ProtoMech interface cockpit", { cockpit: "interface", techBase: "mixed" }],
      ["Electric Discharge ProtoMech (EDP) armor", { armorType: "edp", armor: { hd: 1, t: 1, la: 0, ra: 0, lg: 0, mg: 0 } }],
    ];
    for (const [label, patch] of parts) {
      const found = named({ ...make({ tons: 5, walk: 4 }), ...patch }, "part").filter((f) => f.level === "error" && f.message.includes("Master Rules, Revised"));
      expect(found.map((f) => [f.message.includes(label), f.cite]), label).toEqual([[true, at(125)]]);
    }
  });
  it("finds the engine, jump jets and armor against pp. 125", () => {
    // 9 t, walk 30: run 45, 9 x 45 = 405 over the 400 rating a table engine reaches.
    expect(named(make({ tons: 9, walk: 30 }), "engine")[0]?.cite).toBe(at(125));
    // Jump MP at most the Walking MP.
    expect(named(make({ tons: 5, walk: 3, jump: 4 }), "jump")[0]?.cite).toBe(at(125));
    // A 5 t ProtoMech holds 4 armor points in its head at most (Armor Table).
    expect(named(make({ tons: 5, walk: 3, armor: { hd: 5, t: 0, la: 0, ra: 0, lg: 0, mg: 0 } }), "armor").map((f) => [f.level, f.cite])).toEqual([["error", at(125)]]);
  });
  it("holds each location to the book's limits: arms one item of 500 kg, the torso two items of 2,000 kg together, the main gun one item of any weight", () => {
    const base = { tons: 9, walk: 3, mainGun: true };
    const micro = (id: string, location: string) => mount(id, "er-micro-laser-clan", location); // 250 kg each
    const cites = (mounts: ProtoMount[]) => named(make({ ...base, mounts }), "location").map((f) => [f.level, f.cite]);
    // Two micro lasers in an arm: 2 items for a limit of 1 (500 kg together is within the 500 kg).
    expect(cites([micro("a", "la"), micro("b", "la")])).toEqual([["error", at(125)]]);
    // A 1 t Heavy Medium Laser in an arm: one item, 1,000 kg over the 500 kg.
    expect(cites([mount("a", "heavy-medium-laser-clan", "ra")])).toEqual([["error", at(125)]]);
    // Three items in the torso for a limit of two (750 kg, within the weight); two Heavy Medium Lasers weigh 2,000 kg, the limit itself; a 6 t ER PPC and a 0.25 t micro laser are 6,250 kg over it, on p. 126.
    expect(cites([micro("a", "t"), micro("b", "t"), micro("c", "t")])).toEqual([["error", at(125)]]);
    expect(cites([mount("a", "heavy-medium-laser-clan", "t"), mount("b", "heavy-medium-laser-clan", "t")])).toEqual([]);
    expect(cites([mount("a", "er-ppc-clan", "t"), micro("b", "t")])).toEqual([["error", at(126)]]);
    // The head and legs hold none.
    expect(cites([micro("a", "hd")])).toEqual([["error", at(125)]]);
    // The main gun holds one item of any weight: a 4 t ER Large Laser; two items are over.
    expect(cites([mount("a", "er-large-laser-clan", "mg")])).toEqual([]);
    expect(cites([micro("a", "mg"), micro("b", "mg")])).toEqual([["error", at(126)]]);
  });
  it("puts weapons in the torso to the rear and on no other location, and says so on p. 126", () => {
    expect(named(make({ tons: 9, walk: 3, mounts: [mount("a", "er-micro-laser-clan", "la", { rear: true })] }), "rear").map((f) => [f.level, f.cite])).toEqual([["error", at(126)]]);
    expect(named(make({ tons: 9, walk: 3, mounts: [mount("a", "er-micro-laser-clan", "t", { rear: true })] }), "rear")).toEqual([]);
  });
  it("bars what the book bars: CASE, A-pods, MASC, targeting computers, ATMs and double heat sinks", () => {
    for (const id of ["case-clan", "a-pods-clan", "masc-clan", "targeting-computer-clan", "atm-6-clan", "double-heat-sink-clan"]) {
      const found = named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("x", id, "mg")] }), "item").filter((f) => f.level === "error");
      expect(found.map((f) => f.cite), id).toEqual([expect.stringContaining(BOOK)]);
      expect(offeredEquipment(make({ tons: 9, walk: 3 }), catalog).map((r) => r.id), id).not.toContain(id);
    }
  });
  it("cites p. 126 for the heat sinks, the launchers and the ammunition", () => {
    expect(named(make({ tons: 5, walk: 3, mounts: [mount("e", "er-medium-laser-clan", "t")] }), "heat")[0]?.cite).toBe(at(126));
    const launcher = (tubes: number) => make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("m", "srm-2-clan", "mg", { tubes })] });
    expect(named(launcher(7), "tubes").map((f) => [f.message, f.cite])).toEqual([["A ProtoMech SRM launcher has 1 to 6 tubes; this one has 7.", at(126)]]);
    expect(named(launcher(6), "tubes")).toEqual([]);
    expect(named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("m", "machine-gun-clan", "mg")] }), "ammo")[0]?.cite).toBe(at(126));
  });
  it("makes the weight add up to the tonnage, our reading of p. 116 for a procedure p. 124 bases on the 'Mech's", () => {
    const light = make({ tons: 4, walk: 3 });
    const found = named(light, "weight").filter((f) => f.level === "error");
    expect(found.map((f) => f.cite)).toEqual([at(116)]);
    expect(named(make({ tons: 2, walk: 8, armor: { hd: 3, t: 4, la: 2, ra: 2, lg: 4, mg: 0 } }), "weight").filter((f) => f.level === "error" && f.message.includes("over")).map((f) => f.cite)).toEqual([at(116)]);
  });
  it("asks nothing of a year, an era or a rules level", () => {
    const dated = { ...roc(), year: 3050, era: "late-succession-war", rulesLevel: "introductory" as const };
    expect(checkProto(dated, catalog).filter((f) => ["level", "year", "era", "part"].includes(f.check))).toEqual([]);
    expect(checkProto({ ...roc(), year: 2900, rulesLevel: "experimental" }, catalog).filter((f) => ["level", "year", "era", "part"].includes(f.check))).toEqual([]);
  });
  it("keeps each tech base to its own equipment: an Inner Sphere item on a Clan ProtoMech is an error citing p. 124, Star League era or not", () => {
    const lent = createCatalog(catalog.all().map((r) => (r.id === "medium-laser-is" ? { ...r, units: [...(r.units ?? ["mech"]), "protomech" as const] } : r)));
    const record = make({ tons: 9, walk: 3, mounts: [mount("m", "medium-laser-is", "t")] });
    expect(checkProto(record, lent).filter((f) => f.check === "item").map((f) => [f.level, f.cite])).toEqual([["error", at(124)]]);
  });
});

describe("ammunition by the shot, in kilograms (p. 126)", () => {
  const ctx = (): { editionId: string; catalog: Catalog } => ({ editionId: MR, catalog });
  it("weighs the shots the table prints: AMS 40, Heavy MG 10, Light MG 5, MG 5, Narc 150, and 10 a missile for the SRM", () => {
    const kg = (id: string, extra: Partial<ProtoMount> = {}) => ammoKg(mount("m", id, "t", { shots: 4, ...extra }), ctx());
    // 4 shots each: 4 x 40, 4 x 10, 4 x 5, 4 x 5, 4 x 150; an SRM-3: 4 volleys x 3 missiles x 10.
    expect([kg("ams-clan"), kg("heavy-machine-gun-clan"), kg("light-machine-gun-clan"), kg("machine-gun-clan"), kg("narc-missile-beacon-clan"), kg("srm-2-clan", { tubes: 3 })]).toEqual([160, 40, 20, 20, 600, 120]);
    // The table's AC/2 (20) and AC/5 (50) are the Clan's Ultra AC/2 and Ultra AC/5, the only Clan autocannon of those sizes (our reading of p. 126).
    expect([kg("ultra-ac-2-clan"), kg("ultra-ac-5-clan")]).toEqual([80, 200]);
  });
  it("weighs a missile of the LRM at a third of 25 kg, and carries the fraction: 5 volleys of an LRM-20 are 100 missiles, 833.33 rounded up to 834", () => {
    const lrm = mount("m", "lrm-5-clan", "mg", { tubes: 20, shots: 5 });
    expect([ammoKg(lrm, ctx()), ammoKg(lrm)]).toEqual([834, 833]); // the current editions' 8.33 a missile gives 833
  });
  it("weighs a weapon the table does not list as its ton over its shots a ton, as the same ammunition weighs for other units", () => {
    // LB 2-X: 45 shots a ton, 1,000 / 45 = 22.2 kg a shot, so 9 shots = 200 kg; TechManual's table says 20 a shot, 180.
    const lb = mount("m", "lb-2-x-ac-clan", "mg", { shots: 9 });
    expect([ammoKg(lb, ctx()), ammoKg(lb)]).toEqual([200, 180]);
    expect(usesAmmo(lb, ctx())).toBe(true);
    expect(usesAmmo(mount("l", "er-micro-laser-clan", "t"), ctx())).toBe(false);
  });
});

describe("the current editions keep their ProtoMechs", () => {
  it("still allows 12 tons, quads, the booster and a dated check", () => {
    const heavy = { ...make({ tons: 12, walk: 3 }, TW), year: 3100, rulesLevel: "advanced" as const };
    expect(errors(heavy).filter((f) => f.check === "weight" && f.where?.field === "tons")).toEqual([]);
    expect(errors({ ...heavy, configuration: "quad" }).filter((f) => f.check === "configuration")).toEqual([]);
    expect(named({ ...make({ tons: 5, walk: 4 }, TW), year: null }, "year")).not.toEqual([]);
    expect(named(make({ tons: 4, walk: 3 }, TW), "weight").filter((f) => f.level === "error")).toEqual([]);
  });
});

// A ProtoMech built under Master Rules, Revised (FanPro 35000): construction, pp. 124-126, read against the page images (audit A section 5.3 and section 4, "unit-type" and "parts"). The eight designs are
// the published ProtoMechs of Technical Readout: 3060 (FanPro 10987), pp. 196-203, built in master-rules-designs.ts from the page images (Maximum Tech, Revised p. 99 prints no builds): each adds up to its
// tonnage to the kilogram, and that is the check that the arithmetic below is the book's. Every figure is worked in a comment.
import { beforeAll, describe, expect, it } from "vitest";
import { PROTO_STRUCTURE, PROTO_WEIGHT } from "../../data/protomech";
import { createCatalog, loadCatalog } from "../catalog";
import type { Catalog } from "../catalog";
import { ammoKg, engineKg, engineRating, structureKg, structurePoints, tally, usesAmmo } from "./build";
import { checkProto } from "./checks";
import { protoBookOf, protoWeights } from "./edition";
import { listedLevel, MASTER_RULES_REVISED, rowOffered } from "../../data/rulesets";
import { offeredEquipment, protoMountable } from "./offered";
import { tonnageChoices } from "./options";
import { newProtoRecord } from "./record";
import type { ProtoMount, ProtoRecord } from "./record";
import { MASTER_RULES as MR, PUBLISHED, published } from "./master-rules-designs";

const TW = "total-warfare";
const BOOK = "BattleTech Master Rules, Revised Edition";
const at = (page: number): string => `${BOOK}, p. ${String(page)}`;
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: id, location, ...extra });
const make = (fields: Partial<ProtoRecord> & { tons: number; walk: number }, editionId = MR): ProtoRecord => ({ ...newProtoRecord({ editionId, tons: fields.tons, walk: fields.walk }), ...fields });
const roc = (): ProtoRecord => published("Roc");
const errors = (record: ProtoRecord) => checkProto(record, catalog).filter((f) => f.level === "error");
const named = (record: ProtoRecord, check: string) => checkProto(record, catalog).filter((f) => f.check === check);

// The weights of the eight designs, in kilograms (structure, engine, cockpit 500, jump jets, heat sinks at 250 a point, armor at 50 a point, then the items):
//  Harpy (2 t, p. 196): walk 3, run 4.5 -> 5, engine 2 x 5 = 10 -> 10 x 25 = 250 (under 40: 25 kg a point). structure 200; engine 250; cockpit 500; jump 3 x 50 (2 to 5 tons) = 150;
//   armor 11 x 50 = 550; Machine Gun 250; 20 shots x 5 kg = 100. 200 + 250 + 500 + 150 + 550 + 250 + 100 = 2,000.
//  Siren (3 t, p. 197): walk 10, run 15, engine 3 x 15 = 45 = 1,000 (Fusion Engine Table, p. 117). structure 300; engine 1,000; cockpit 500; armor 12 x 50 = 600; a Light Machine Gun of 250 in each arm and
//   10 shots x 5 kg = 50 of ammunition beside it, no heat sinks (a machine gun makes no heat). 300 + 1,000 + 500 + 600 + 2 x (250 + 50) = 3,000.
//  Satyr (4 t, p. 198): walk 7, run 10.5 -> 11, engine 4 x 11 = 44 -> the 45 engine, 1,000. structure 400; engine 1,000; cockpit 500; heat 2 (ER Small Laser) x 250 = 500; armor 12 x 50 = 600; ER Small Laser 500;
//   Light Active Probe 500 (an equipment item of the torso). 400 + 1,000 + 500 + 500 + 600 + 500 + 500 = 4,000.
//  Centaur (5 t, p. 199): walk 6, run 9, engine 5 x 9 = 45 = 1,000. structure 500; engine 1,000; cockpit 500; heat 1 (ER Micro Laser) x 250 = 250; armor 20 x 50 = 1,000; ER Micro Laser 250 in the main gun;
//   SRM 2 tubes 2 x 250 = 500 and its 10 volleys x 2 missiles x 10 kg = 200; LRM 3 tubes 3 x 200 = 600 and its 8 volleys x 3 missiles x 25 / 3 = 200 (the torso holds two items, 500 + 600 = 1,100 kg).
//   500 + 1,000 + 500 + 250 + 1,000 + 250 + 500 + 200 + 600 + 200 = 5,000.
//  Hydra (6 t, p. 200): walk 4, run 6, engine 6 x 6 = 36 -> 36 x 25 = 900. structure 600; engine 900; cockpit 500; heat 1 (Micro Pulse Laser) x 250 = 250; armor 29 x 50 = 1,450; Streak SRM 3 tubes 3 x 500 = 1,500
//   in the main gun with 10 volleys x 3 missiles x 10 kg = 300; Micro Pulse Laser 500. 600 + 900 + 500 + 250 + 1,450 + 1,500 + 300 + 500 = 6,000.
//  Roc (7 t, p. 201): walk 5, run 5 x 1.5 = 7.5 -> 8, engine 7 x 8 = 56 -> 60 (rating over 39 not divisible by 5: the next one up).
//   structure 7 x 100 = 700; engine 60 = 1,500 (Fusion Engine Table, p. 117); cockpit 500; jump 5 x 100 (6 to 9 tons) = 500; heat 5 (ER Medium Laser) x 250 = 1,250;
//   armor 31 x 50 = 1,550; ER Medium Laser 1,000. 700 + 1,500 + 500 + 500 + 1,250 + 1,550 + 1,000 = 7,000.
//  Gorgon (8 t, p. 202): walk 4, run 6, engine 8 x 6 = 48 -> 50 = 1,500. structure 800; engine 1,500; cockpit 500; heat 1 (ER Micro Laser) x 250 = 250; armor 34 x 50 = 1,700; ER Micro Laser 250;
//   LRM 10 tubes x 200 = 2,000; ammunition 12 shots x 10 missiles x 25 / 3 = 1,000. 800 + 1,500 + 500 + 250 + 1,700 + 250 + 2,000 + 1,000 = 8,000.
//  Minotaur (9 t, p. 203): walk 3, run 4.5 -> 5, engine 9 x 5 = 45 = 1,000. structure 900; engine 1,000; cockpit 500; jump 3 x 100 = 300; heat 10 (two ER Medium Lasers) x 250 = 2,500; armor 36 x 50 = 1,800;
//   two ER Medium Lasers 2,000. 900 + 1,000 + 500 + 300 + 2,500 + 1,800 + 2,000 = 9,000.

describe("the designs the book's rules build", () => {
  it("weighs the eight published ProtoMechs and what they hold", () => {
    {
      // weighs all eight published ProtoMechs at exactly their tonnage and finds nothing wrong, with no year, era or level to ask for
      expect(PUBLISHED.map((p) => p.name)).toEqual(["Harpy", "Siren", "Satyr", "Centaur", "Hydra", "Roc", "Gorgon", "Minotaur"]);
      for (const p of PUBLISHED) {
        const record = p.build();
        expect(tally(record, catalog).total, p.name).toBe(record.tons * 1000);
        expect(checkProto(record, catalog), p.name).toEqual([]);
      }
    }
    {
      // holds what the Siren, Centaur, Hydra and Satyr put where the other four do not: arm weapons, two torso items, a Streak launcher in the main gun, an equipment item
      const siren = tally(published("Siren"), catalog);
      expect(siren.lines.filter((l) => l.label.startsWith("Light Machine Gun")).map((l) => [l.label, l.kg])).toEqual([["Light Machine Gun", 250], ["Light Machine Gun ammunition", 50], ["Light Machine Gun", 250], ["Light Machine Gun ammunition", 50]]);
      const centaur = tally(published("Centaur"), catalog);
      expect(centaur.lines.filter((l) => l.label === "SRM 2" || l.label === "LRM 3").map((l) => l.kg)).toEqual([500, 600]); // 1,100 kg in the torso, under its 2,000
      expect(tally(published("Hydra"), catalog).lines.filter((l) => l.label.startsWith("Streak SRM 3")).map((l) => l.kg)).toEqual([1500, 300]);
      expect(tally(published("Satyr"), catalog).lines.find((l) => l.label === "Light Active Probe")?.kg).toBe(500);
    }
  });
  it("reads the structure, armor and engine tables as printed", () => {
    {
      // reads the structure and armor tables as printed: 2 to 9 tons, one main gun location of 1 box and 3 armor points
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
    }
    {
      // takes the engine from the Running MP, 25 kg a point under rating 40 and the next engine up above it
      // 5 t, walk 4: run 6, 5 x 6 = 30 -> 30 x 25 = 750. 4 t, walk 7: run 10.5 -> 11, 4 x 11 = 44 -> the 45 engine, 1,000 (Fusion Engine Table, p. 117).
      const light = make({ tons: 5, walk: 4 });
      const odd = make({ tons: 4, walk: 7 });
      expect([engineRating(light), engineKg(light), engineRating(odd), engineKg(odd)]).toEqual([30, 750, 45, 1000]);
    }
  });
});

describe("the findings cite the book's own pages", () => {
  it("cites the book's pages for weight, tech base, configuration, parts, engine, jump and armor", () => {
    {
      // allows 2 to 9 tons, Clan only, biped only, and says so on p. 124
      const heavy = make({ tons: 10, walk: 3 });
      const weight = named(heavy, "weight").find((f) => f.level === "error" && f.where?.field === "tons");
      expect(weight?.message).toContain("2 to 9 tons");
      expect(weight?.cite).toBe(at(124));
      expect(named(make({ tons: 9, walk: 3 }), "weight").filter((f) => f.where?.field === "tons")).toEqual([]);
      const mixed = { ...make({ tons: 5, walk: 3 }), techBase: "mixed", rulesLevel: "advanced" as const };
      expect(named(mixed, "tech-base").map((f) => [f.level, f.cite])).toEqual([["error", at(124)]]);
      expect(named({ ...make({ tons: 5, walk: 3 }), techBase: "inner-sphere" }, "tech-base").map((f) => [f.level, f.cite])).toEqual([["error", at(124)]]);
      for (const configuration of ["quad", "glider"]) expect(named({ ...make({ tons: 12, walk: 4 }), configuration }, "configuration").map((f) => [f.level, f.cite]), configuration).toEqual([["error", at(124)]]);
    }
    {
      // does not have the Myomer Booster, partial wing, extended jump jets, UMUs, the Inner Sphere interface or Electric Discharge armor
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
    }
    {
      // finds the engine, jump jets and armor against pp. 125
      // 9 t, walk 30: run 45, 9 x 45 = 405 over the 400 rating a table engine reaches.
      expect(named(make({ tons: 9, walk: 30 }), "engine")[0]?.cite).toBe(at(125));
      // Jump MP at most the Walking MP.
      expect(named(make({ tons: 5, walk: 3, jump: 4 }), "jump")[0]?.cite).toBe(at(125));
      // A 5 t ProtoMech holds 4 armor points in its head at most (Armor Table).
      expect(named(make({ tons: 5, walk: 3, armor: { hd: 5, t: 0, la: 0, ra: 0, lg: 0, mg: 0 } }), "armor").map((f) => [f.level, f.cite])).toEqual([["error", at(125)]]);
    }
  });
  it("holds each location to the book's limits, and puts weapons to the rear only in the torso", () => {
    {
      // holds each location to the book's limits: arms one item of 500 kg, the torso two items of 2,000 kg together, the main gun one item of any weight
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
    }
    {
      // puts weapons in the torso to the rear and on no other location, and says so on p. 126
      expect(named(make({ tons: 9, walk: 3, mounts: [mount("a", "er-micro-laser-clan", "la", { rear: true })] }), "rear").map((f) => [f.level, f.cite])).toEqual([["error", at(126)]]);
      expect(named(make({ tons: 9, walk: 3, mounts: [mount("a", "er-micro-laser-clan", "t", { rear: true })] }), "rear")).toEqual([]);
    }
  });
  it("bars what the book bars, and gives every other unmountable Clan item its reason and page", () => {
    {
      // bars what the book bars: CASE, A-pods, MASC, targeting computers, ATMs and double heat sinks
      // Each barred item is an error citing the page that bars it: p. 125 for the special construction, MASC, CASE, A-pods and targeting computers, p. 126 for ATMs and double heat sinks; the message names the thing.
      const barred: [string, number, string][] = [
        ["case-clan", 125, "CASE"],
        ["a-pods-clan", 125, "A-pods"],
        ["masc-clan", 125, "MASC"],
        ["targeting-computer-clan", 125, "targeting computers"],
        ["atm-6-clan", 126, "ATMs"],
        ["double-heat-sink-clan", 126, "double heat sinks"],
      ];
      for (const [id, page, what] of barred) {
        const found = named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("x", id, "mg")] }), "item").filter((f) => f.level === "error");
        expect(found.map((f) => f.cite), id).toEqual([at(page)]);
        expect(found[0]?.message, id).toContain(what);
        expect(offeredEquipment(make({ tons: 9, walk: 3 }), catalog).map((r) => r.id), id).not.toContain(id);
      }
    }
    {
      // gives every Clan item of the book's tables that no ProtoMech carries the book's reason and its page, not the bare grant of p. 125
      // Our reading of pp. 124-126: p. 125 gives a ProtoMech all the Clan 'Mech equipment of pp. 122-123 but the items it names, so an item that is on the tables and not named is kept off by something else the
      // book says: its weight against the 9 tons of p. 124, the launchers built by the tube (p. 126), the ammunition bin (p. 126), the heat sinks assigned at construction (p. 126), the jump jets set by the
      // jump MP (p. 125), or a one-shot launcher that is described apart from those tables.
      const reasons: [id: string, page: number, words: RegExp][] = [
        ["arrow-iv-clan", 124, /12 tons.*9 tons/], ["thumper-artillery-clan", 124, /15 tons/], ["sniper-artillery-clan", 124, /20 tons/], ["long-tom-artillery-clan", 124, /30 tons/],
        ["lb-20-x-ac-clan", 124, /12 tons/], ["ultra-ac-20-clan", 124, /12 tons/],
        ["lrm-10-clan", 126, /by the tube/], ["srm-4-clan", 126, /by the tube/], ["streak-srm-4-clan", 126, /by the tube/],
        ["cargo-standard-clan", 125, /cargo space/], ["lrm-5-os-clan", 125, /one-shot/], ["srm-2-os-clan", 125, /one-shot/],
        ["ammo-lrm-10-clan", 126, /bin/], ["heat-sink-clan", 126, /heat sinks/], ["jump-jet-clan", 125, /jump/],
      ];
      for (const [id, page, words] of reasons) {
        const found = named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("x", id, "mg")] }), "item").filter((f) => f.level === "error");
        expect(found.map((f) => f.cite), id).toEqual([at(page)]);
        expect(found[0]?.message, id).toMatch(words);
      }
      // No row of the edition's Clan tables is left with the bare "cannot be mounted" and nothing else.
      // The edition's own book: Maximum Tech's Level Three rows are not a ProtoMech's (that book has no ProtoMech rules), and a test below names them.
      for (const base of catalog.all().filter((r) => r.techBase === "clan" && rowOffered(r, MR) && listedLevel("equipment", r.id, MASTER_RULES_REVISED)?.level === "standard")) {
        const seen = catalog.rowFor(base.id, MR) ?? base;
        if (protoMountable(seen)) continue;
        const found = named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("x", base.id, "mg")] }), "item").filter((f) => f.level === "error");
        expect(found.map((f) => f.message.endsWith("cannot be mounted on a ProtoMech.")), base.id).toEqual([false]);
      }
    }
  });
  it("cites p. 126 for heat sinks, launchers and ammunition, sends unlisted items to p. 125, and holds the weight to the tonnage", () => {
    {
      // cites p. 126 for the heat sinks, the launchers and the ammunition
      expect(named(make({ tons: 5, walk: 3, mounts: [mount("e", "er-medium-laser-clan", "t")] }), "heat")[0]?.cite).toBe(at(126));
      const launcher = (tubes: number) => make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("m", "srm-2-clan", "mg", { tubes })] });
      expect(named(launcher(7), "tubes").map((f) => [f.message, f.cite])).toEqual([["A ProtoMech SRM launcher has 1 to 6 tubes; this one has 7.", at(126)]]);
      expect(named(launcher(6), "tubes")).toEqual([]);
      expect(named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("m", "machine-gun-clan", "mg")] }), "ammo")[0]?.cite).toBe(at(126));
    }
    {
      // sends an item the book does not list to the page that gives a ProtoMech the Clan 'Mech equipment, p. 125 (it is the 'Mech chapter's p. 115 that no ProtoMech rule rests on)
      // A ProtoMech autocannon is a later book's weapon, offered to ProtoMechs by the catalog and in no table of this edition.
      const found = named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("x", "protomech-ac-2-clan", "mg", { shots: 1 })] }), "item");
      expect(found.map((f) => [f.level, f.cite])).toEqual([["error", at(125)]]);
      expect(found[0]?.message).toContain("not in the equipment tables");
    }
    {
      // makes a weapon that uses ammunition and has none an error, as p. 126 makes the bin a requirement; the current editions keep it a warning
      const bare = (editionId: string) => named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("m", "machine-gun-clan", "mg")] }, editionId), "ammo").map((f) => [f.level, f.cite]);
      expect(bare(MR)).toEqual([["error", at(126)]]);
      expect(bare(TW)).toEqual([["warning", "TechManual, p. 88"]]);
      // A launcher with no volleys is the same, and a weapon with its ammunition is not.
      const launcher = (shots: number) => named(make({ tons: 9, walk: 3, mainGun: true, mounts: [mount("m", "srm-2-clan", "mg", { tubes: 2, shots })] }), "ammo").map((f) => f.level);
      expect([launcher(0), launcher(3)]).toEqual([["error"], []]);
    }
    {
      // makes the weight add up to the tonnage, our reading of p. 116 for a procedure p. 124 bases on the 'Mech's
      const light = make({ tons: 4, walk: 3 });
      const found = named(light, "weight").filter((f) => f.level === "error");
      expect(found.map((f) => f.cite)).toEqual([at(116)]);
      expect(named(make({ tons: 2, walk: 8, armor: { hd: 3, t: 4, la: 2, ra: 2, lg: 4, mg: 0 } }), "weight").filter((f) => f.level === "error" && f.message.includes("over")).map((f) => f.cite)).toEqual([at(116)]);
    }
  });
  it("asks nothing of a year, era or level, and keeps each tech base to its own equipment", () => {
    {
      // asks nothing of a year, an era or a rules level
      const dated = { ...roc(), year: 3050, era: "late-succession-war", rulesLevel: "introductory" as const };
      expect(checkProto(dated, catalog).filter((f) => ["level", "year", "era", "part"].includes(f.check))).toEqual([]);
      expect(checkProto({ ...roc(), year: 2900, rulesLevel: "experimental" }, catalog).filter((f) => ["level", "year", "era", "part"].includes(f.check))).toEqual([]);
    }
    {
      // keeps each tech base to its own equipment: an Inner Sphere item on a Clan ProtoMech is an error citing p. 124, Star League era or not
      const lent = createCatalog(catalog.all().map((r) => (r.id === "medium-laser-is" ? { ...r, units: [...(r.units ?? ["mech"]), "protomech" as const] } : r)));
      const record = make({ tons: 9, walk: 3, mounts: [mount("m", "medium-laser-is", "t")] });
      expect(checkProto(record, lent).filter((f) => f.check === "item").map((f) => [f.level, f.cite])).toEqual([["error", at(124)]]);
    }
  });
});

describe("ammunition by the shot, in kilograms (p. 126)", () => {
  const ctx = (): { editionId: string; catalog: Catalog } => ({ editionId: MR, catalog });
  it("weighs ammunition by the shot, in kilograms (p. 126)", () => {
    {
      // weighs the shots the table prints: AMS 40, Heavy MG 10, Light MG 5, MG 5, Narc 150, and 10 a missile for the SRM
      const kg = (id: string, extra: Partial<ProtoMount> = {}) => ammoKg(mount("m", id, "t", { shots: 4, ...extra }), ctx());
      // 4 shots each: 4 x 40, 4 x 10, 4 x 5, 4 x 5, 4 x 150; an SRM-3: 4 volleys x 3 missiles x 10.
      expect([kg("ams-clan"), kg("heavy-machine-gun-clan"), kg("light-machine-gun-clan"), kg("machine-gun-clan"), kg("narc-missile-beacon-clan"), kg("srm-2-clan", { tubes: 3 })]).toEqual([160, 40, 20, 20, 600, 120]);
      // The table names ammunition classes, so its AC/2 (20) and AC/5 (50) are every Clan autocannon of those sizes: the Ultra and the LB-X (our reading of p. 126, whose first column is headed "Ammo Type").
      expect([kg("ultra-ac-2-clan"), kg("ultra-ac-5-clan"), kg("lb-2-x-ac-clan"), kg("lb-5-x-ac-clan")]).toEqual([80, 200, 80, 200]);
    }
    {
      // weighs a missile of the LRM at a third of 25 kg, and carries the fraction: 5 volleys of an LRM-20 are 100 missiles, 833.33 kg (p. 126 prints no rounding)
      const lrm = mount("m", "lrm-5-clan", "mg", { tubes: 20, shots: 5 });
      expect([ammoKg(lrm, ctx()), ammoKg(lrm)].map((kg) => Number(kg.toFixed(2)))).toEqual([833.33, 833]); // the current editions' 8.33 a missile gives 833
    }
    {
      // weighs a weapon the table does not list as its ton over its shots a ton, as the same ammunition weighs for other units
      // The Vehicle Flamer, the one other Clan weapon with ammunition that is light enough for a ProtoMech, is not a class of the table: 20 shots a ton, 1,000 / 20 = 50 kg a shot, so 6 shots = 300 kg.
      const flamer = mount("m", "vehicle-flamer-clan", "mg", { shots: 6 });
      expect(ammoKg(flamer, ctx())).toBe(300);
      expect(usesAmmo(flamer, ctx())).toBe(true);
      expect(usesAmmo(mount("l", "er-micro-laser-clan", "t"), ctx())).toBe(false);
    }
  });
});

describe("the Artemis IV fire-control system, which p. 125 gives a ProtoMech with the other Clan equipment and p. 131 describes", () => {
  const ARTEMIS = "artemis-iv-clan";
  // A 9 t ProtoMech with an LRM 5 and its Artemis IV in the torso (1,000 + 1,000 kg: the torso's two items and its 2,000 kg), the tests change one thing at a time.
  const armed = (patch: Partial<ProtoRecord> = {}, mounts: ProtoMount[] = [mount("l", "lrm-5-clan", "t", { tubes: 5 }), mount("a", ARTEMIS, "t")]) => make({ tons: 9, walk: 3, mainGun: true, ...patch, mounts });
  const artemis = (record: ProtoRecord) => named(record, "artemis");
  it("offers, weighs and places the Artemis IV in the torso, and holds it to its limits", () => {
    {
      // is offered to the book's ProtoMech, in its Clan form, and to no ProtoMech of the current editions, which keep what they offered
      expect(offeredEquipment(make({ tons: 9, walk: 3 }), catalog).map((r) => r.id)).toContain(ARTEMIS);
      expect(offeredEquipment(make({ tons: 9, walk: 3 }), catalog).map((r) => r.id)).not.toContain("artemis-iv-is");
      for (const edition of [TW, "bcr-tm"]) expect(offeredEquipment(make({ tons: 9, walk: 3 }, edition), catalog).map((r) => r.id), edition).not.toContain(ARTEMIS);
    }
    {
      // weighs 1,000 kg and is one item of the location, so the torso holds it beside a launcher and finds nothing wrong
      const record = armed();
      expect(tally(record, catalog).lines.find((l) => l.label === "a")?.kg).toBe(1000);
      expect([named(record, "item"), named(record, "location"), artemis(record)]).toEqual([[], [], []]);
    }
    {
      // holds to the location limits: not in an arm (500 kg, p. 125), and not with a launcher in the main gun, which takes one item (p. 126)
      const arm = named(armed({}, [mount("a", ARTEMIS, "la")]), "location");
      expect(arm.map((f) => [f.level, f.cite])).toEqual([["error", at(125)]]);
      const gun = named(armed({}, [mount("l", "lrm-5-clan", "mg", { tubes: 5 }), mount("a", ARTEMIS, "mg")]), "location");
      expect(gun.map((f) => [f.level, f.cite])).toEqual([["error", at(126)]]);
    }
  });
  it("ties the Artemis IV to the launcher it serves, one class together", () => {
    {
      // must be in the location of the launcher it serves, which must be a standard LRM or SRM size: cited to p. 131 (our reading of p. 131 with p. 126)
      const wrong = (mounts: ProtoMount[]) => artemis(armed({}, mounts)).map((f) => [f.level, f.cite, f.where?.mountId]);
      // Alone, with a launcher in the main gun (not the same location), with a Streak SRM (the page bars it), and with a 7-tube launcher (no standard LRM has 7 tubes).
      expect(wrong([mount("a", ARTEMIS, "t")])).toEqual([["error", at(131), "a"]]);
      expect(wrong([mount("l", "lrm-5-clan", "mg", { tubes: 5 }), mount("a", ARTEMIS, "t")])).toEqual([["error", at(131), "a"]]);
      expect(wrong([mount("k", "streak-srm-2-clan", "t", { tubes: 2 }), mount("a", ARTEMIS, "t")])).toEqual([["error", at(131), "a"]]);
      expect(wrong([mount("l", "lrm-5-clan", "t", { tubes: 7 }), mount("a", ARTEMIS, "t")])).toEqual([["error", at(131), "a"]]);
      // A standard size of either kind serves.
      expect(wrong([mount("s", "srm-2-clan", "t", { tubes: 4 }), mount("a", ARTEMIS, "t")])).toEqual([]);
    }
    {
      // is on every launcher of a class or none (p. 131): an LRM without it beside an LRM with it is an error, an SRM without it is not
      const mounts = [mount("l", "lrm-5-clan", "t", { tubes: 5 }), mount("a", ARTEMIS, "t"), mount("m", "lrm-5-clan", "mg", { tubes: 10 })];
      expect(artemis(armed({}, mounts)).map((f) => [f.level, f.cite, f.where?.mountId])).toEqual([["error", at(131), "m"]]);
      expect(artemis(armed({}, [mount("l", "lrm-5-clan", "t", { tubes: 5 }), mount("a", ARTEMIS, "t"), mount("s", "srm-2-clan", "mg", { tubes: 2 })]))).toEqual([]);
    }
  });
});

describe("the edition's ProtoMech data holds nothing twice and nothing unread", () => {
  it("holds nothing twice in the edition's ProtoMech data", () => {
    {
      // has no switch for the checks it skips (the book branches of the checks are that switch), and no weight range of its own
      const rules = protoBookOf(MR)?.rules;
      expect(rules).toBeDefined();
      expect(rules && "checksOff" in rules).toBe(false);
      expect(rules && "weight" in rules).toBe(false);
      expect(rules?.ultraheavy).toBe(false);
    }
    {
      // reads the weights from the one table: 2 and 9 under the book (no Ultraheavy band), 2 and 15 under the current editions, and the Tons list and the check agree
      expect([protoWeights(MR), protoWeights(TW)]).toEqual([{ min: PROTO_WEIGHT.min, max: PROTO_WEIGHT.standardMax }, { min: PROTO_WEIGHT.min, max: PROTO_WEIGHT.max }]);
      const list = tonnageChoices(make({ tons: 5, walk: 3 }));
      expect([list[0], list.at(-1)]).toEqual([PROTO_WEIGHT.min, PROTO_WEIGHT.standardMax]);
      for (const tons of [list[0] ?? 0, list.at(-1) ?? 0]) expect(named(make({ tons, walk: 3 }), "weight").filter((f) => f.where?.field === "tons"), String(tons)).toEqual([]);
      expect(named(make({ tons: (list.at(-1) ?? 0) + 1, walk: 3 }), "weight").filter((f) => f.where?.field === "tons")).not.toEqual([]);
    }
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

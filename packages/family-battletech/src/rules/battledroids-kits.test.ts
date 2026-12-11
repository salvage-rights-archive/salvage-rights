// The kit designs added to the Battledroids edition: four printed on the TCI booklet stat sheets (Set 2: Locust LCT-1V and Griffin GRF-1N; Set 1:
// Scorpion SCP-1N and a second printing of the Shadow Hawk SHD-2H), and two reconstructions from the kits' labels (Thunderbolt TDR-5S, Battlemaster
// BLR-1G) that no source prints. Printed figures are read off the booklet photographs; every expected number here is the sheet's or the construction
// rules' own, not taken from the code. The SHD-2H of the Jakt box back is the book's own p. 16 listing, figure for figure, so it is checked against
// that listing and not added twice.
import { beforeAll, describe, expect, it } from "vitest";
import {
  BATTLEDROIDS_KIT_BOOKLETS, BATTLEDROIDS_KIT_LABELS, BATTLEDROIDS_OTHER_DESIGNS, BATTLEDROIDS_READY_MADE, otherDesignId,
} from "../data/battledroids-units";
import { rulesetOf } from "../data/rulesets";
import { battledroidsOtherMechs } from "./battledroids-extra";
import { battledroidsReadyMechs } from "./battledroids-ready-made";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { officialState } from "./official";

let catalog: Catalog;
let mechs: MechRecord[];
beforeAll(async () => {
  catalog = await loadCatalog();
  mechs = battledroidsOtherMechs(catalog);
});

const mechOf = (model: string, chassis?: string): MechRecord => {
  const mech = mechs.find((one) => one.name.model === model && (chassis === undefined || one.name.chassis === chassis));
  if (mech === undefined) throw new Error(`${model} is not offered`);
  return mech;
};
const points = (mech: MechRecord) => Object.values(mech.armor).reduce((sum, plate) => sum + (plate?.front ?? 0) + (plate?.rear ?? 0), 0);
const mountsOf = (mech: MechRecord) => mech.mounts
  .filter((mount) => mount.equipmentId !== "heat-sink-is" && mount.equipmentId !== "jump-jet-is")
  .map((mount) => `${mount.equipmentId ?? ""}@${mount.location ?? ""}${mount.rear === true ? "-rear" : ""}`).sort();

describe("the Shadow Hawk SHD-2H of the Jakt box back", () => {
  it("is the book's own p. 16 listing, so it is not offered a second time", () => {
    const listing = BATTLEDROIDS_READY_MADE.find((spec) => spec.model === "SHD-2H");
    // Box sheet read in full: 55 t, CoreTek 275, 5/8/3, 12 sinks, armor 152, head 9, CT 23/8, torsos 18/6, arms 16, legs 16;
    // auto cannon + 20 rounds LT, LRM 5 RT, 24 LRM rounds LT, medium laser RA, SRM 2 head, 50 SRM rounds LT.
    expect(listing).toMatchObject({ tons: 55, walk: 5, jump: 3, heatSinks: 12, engine: { rating: 275, tons: 15.5 }, armor: { factor: 152, tons: 9.5 } });
    expect(listing?.armor.boxes).toEqual({
      HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 },
      LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 },
    });
    expect(listing?.mounts).toEqual([["ac-5-is", "LT"], ["ammo-ac-5-is", "LT"], ["lrm-5-is", "RT"], ["ammo-lrm-5-is", "LT"], ["medium-laser-is", "RA"], ["srm-2-is", "HD"], ["ammo-srm-2-is", "LT"]]);
    expect(battledroidsReadyMechs(catalog).some((mech) => mech.name.model === "SHD-2H")).toBe(true);
  });

  it("has a second printing on the Set 1 booklet, offered apart, with the rounds where that sheet puts them", () => {
    const mech = mechOf("SHD-2H");
    expect([mech.tons, mech.chassis.engine.rating, mech.chassis.heatSinks?.count]).toEqual([55, 275, 12]);
    expect(mech.mounts.filter((mount) => mount.equipmentId === "jump-jet-is")).toHaveLength(3);
    expect(points(mech)).toBe(152);
    expect(mountsOf(mech)).toEqual(["ac-5-is@LT", "ammo-ac-5-is@LT", "ammo-lrm-5-is@RT", "ammo-srm-2-is@CT", "lrm-5-is@RT", "medium-laser-is@RA", "srm-2-is@HD"]);
    expect(weights(mech, catalog.factsOf).total).toBe(55);
    expect(mech.source?.kind === "book" ? mech.source.cite : undefined).toEqual({ book: BATTLEDROIDS_KIT_BOOKLETS, page: 1 });
    expect(officialState(mech)).toEqual({ official: false });
    expect(BATTLEDROIDS_OTHER_DESIGNS.find((design) => design.model === "SHD-2H")?.slips?.join(" ")).toContain("two critical boxes");
  });
});

describe("the printed booklet designs", () => {
  it("builds the Locust LCT-1V figure for figure", () => {
    const mech = mechOf("LCT-1V");
    expect([mech.tons, mech.chassis.engine.rating, mech.chassis.heatSinks?.count]).toEqual([20, 160, 10]);
    expect(mech.mounts.filter((mount) => mount.equipmentId === "jump-jet-is")).toHaveLength(0);
    expect(mech.armor).toEqual({
      HD: { front: 8 }, CT: { front: 10, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 },
      LA: { front: 4 }, RA: { front: 4 }, LL: { front: 8 }, RL: { front: 8 },
    });
    expect(points(mech)).toBe(64);
    expect(mountsOf(mech)).toEqual(["ammo-machine-gun-is@CT", "machine-gun-is@LA", "machine-gun-is@RA", "medium-laser-is@CT"]);
    const rows = weights(mech, catalog.factsOf);
    // The page's tons: engine 6, gyro 2, cockpit 3, armor 4, structure 2; the weapons bring it to the 20 it prints.
    expect(["Engine", "Gyro", "Cockpit", "Armor"].map((label) => rows.lines.find((row) => row.label === label)?.tons)).toEqual([6, 2, 3, 4]);
    expect(rows.total).toBe(20);
    expect(runChecks(mech, catalog).filter((finding) => finding.level === "error")).toEqual([]);
  });

  it("builds the Griffin GRF-1N of Set 2 figure for figure, distinct from the book's own GRF-1N", () => {
    const mech = mechOf("GRF-1N");
    expect([mech.tons, mech.chassis.engine.rating, mech.chassis.heatSinks?.count]).toEqual([55, 275, 12]);
    expect(mech.mounts.filter((mount) => mount.equipmentId === "jump-jet-is")).toHaveLength(5);
    expect(mech.armor).toEqual({
      HD: { front: 9 }, CT: { front: 20, rear: 7 }, LT: { front: 20, rear: 7 }, RT: { front: 20, rear: 7 },
      LA: { front: 14 }, RA: { front: 14 }, LL: { front: 17 }, RL: { front: 17 },
    });
    expect(points(mech)).toBe(152);
    expect(mountsOf(mech)).toEqual(["ammo-lrm-10-is@RT", "ammo-lrm-10-is@RT", "lrm-10-is@RT", "ppc-is@RA"]);
    const rows = weights(mech, catalog.factsOf);
    expect(rows.lines.find((row) => row.label === "Engine")?.tons).toBe(15.5);
    expect(rows.total).toBe(55);
    // The book's own listing has the same model with other figures: both stay, under other ids.
    const listing = BATTLEDROIDS_READY_MADE.find((spec) => spec.model === "GRF-1N");
    expect([listing?.jump, listing?.armor.factor]).toEqual([6, 144]);
    expect(otherDesignId("griffin-grf-1n-set-2")).not.toContain("listing");
  });

  it("builds the four-legged Scorpion SCP-1N of Set 1 figure for figure, as a printed design", () => {
    const mech = mechOf("SCP-1N");
    // Printed: 55 t, structure 5.5, Vox 330 (24.5), 6/9/0, 10 sinks, gyro 4, cockpit 3, armor 112 (7 t); PPC RT 3, SRM 6 RT 2, SRM rounds (15) LT 1.
    expect([mech.configuration, mech.tons, mech.chassis.engine.rating, mech.chassis.heatSinks?.count]).toEqual(["quad", 55, 330, 10]);
    expect(mech.armor).toEqual({
      HD: { front: 8 }, CT: { front: 24, rear: 8 }, LT: { front: 11, rear: 5 }, RT: { front: 11, rear: 5 },
      FLL: { front: 10 }, FRL: { front: 10 }, RLL: { front: 10 }, RRL: { front: 10 },
    });
    expect(points(mech)).toBe(112);
    expect(mountsOf(mech)).toEqual(["ammo-srm-6-is@LT", "ppc-is@RT", "srm-6-is@RT"]);
    const rows = weights(mech, catalog.factsOf);
    expect(["Engine", "Gyro", "Cockpit", "Armor"].map((label) => rows.lines.find((row) => row.label === label)?.tons)).toEqual([24.5, 4, 3, 7]);
    expect(rows.total).toBe(55);
    expect(runChecks(mech, catalog).filter((finding) => finding.level === "error")).toEqual([]);
    expect(BATTLEDROIDS_OTHER_DESIGNS.find((design) => design.model === "SCP-1N")?.reconstruction).toBeUndefined();
  });

  it("keeps both printings of the four-legged rules, the Set 1 booklet's the fuller", () => {
    const quad = rulesetOf("battledroids").rules?.quad;
    expect(quad?.cite).toEqual({ book: "TCI Battledroids kit backs", page: 1 });
    expect(quad?.fallingBonus).toBe(-3);
    expect(quad?.booklet?.cite).toEqual({ book: BATTLEDROIDS_KIT_BOOKLETS, page: 1 });
    const text = (quad?.booklet?.lines ?? []).join(" ");
    for (const part of ["Death From Above", "clubs", "Piloting Skill Roll Table", "may not run", "loses the -3", "no longer move"]) expect(text).toContain(part);
  });

  it("marks the booklet designs as booklet figures, not OFFICIAL, with no price or year", () => {
    for (const model of ["LCT-1V", "GRF-1N", "SCP-1N"]) {
      const mech = mechOf(model);
      expect(officialState(mech)).toEqual({ official: false });
      expect(mech.source?.kind === "book" ? mech.source.cite : undefined).toEqual({ book: BATTLEDROIDS_KIT_BOOKLETS, page: 1 });
      expect(mech.year).toBeNull();
      expect(BATTLEDROIDS_OTHER_DESIGNS.find((design) => design.model === model)?.reconstruction).toBeUndefined();
    }
  });
});

describe("the reconstructions from the kits' labels", () => {
  const RECONSTRUCTED = ["TDR-5S", "BLR-1G"];

  it("offers exactly the two, each marked as our reconstruction, not printed, and never OFFICIAL", () => {
    const flagged = BATTLEDROIDS_OTHER_DESIGNS.filter((design) => design.reconstruction !== undefined).map((design) => design.model);
    expect(flagged).toEqual(RECONSTRUCTED);
    for (const model of RECONSTRUCTED) {
      const mech = mechOf(model);
      expect(officialState(mech)).toEqual({ official: false });
      expect(mech.source?.kind === "book" ? mech.source.cite.book : undefined).toBe(BATTLEDROIDS_KIT_LABELS);
      expect(BATTLEDROIDS_KIT_LABELS).toContain("our reconstruction: not printed");
      expect(mech.notes.overview).toMatch(/^Our reconstruction: not printed\./);
      const rows = (rulesetOf("battledroids").rules?.otherDesigns ?? []).filter((row) => row.reconstruction !== undefined).map((row) => row.name);
      expect(rows).toEqual(["TDR-5S Thunderbolt", "BLR-1G Battlemaster"]);
    }
  });

  it("says for every figure whether the label, a later book or our own choice gave it", () => {
    for (const design of BATTLEDROIDS_OTHER_DESIGNS.filter((one) => one.reconstruction !== undefined)) {
      const sources = design.reconstruction?.sources ?? [];
      expect(sources.length, design.model).toBeGreaterThanOrEqual(3);
      expect(sources.some((one) => one.from === "kit label"), design.model).toBe(true);
      expect(sources.some((one) => one.from === "later book"), design.model).toBe(true);
      expect(sources.some((one) => one.from === "our choice"), design.model).toBe(true);
      for (const one of sources) expect([one.figure, one.detail].every((text) => text.length > 10), `${design.model}: ${one.figure}`).toBe(true);
    }
    // The Thunderbolt's legs follow the later entry now that the swapped table rows are read right, and the source line says why they fit.
    expect(BATTLEDROIDS_OTHER_DESIGNS.find((design) => design.model === "TDR-5S")?.reconstruction?.sources.map((one) => one.figure).join(" ")).toContain("Legs 29");
  });

  it("builds the Thunderbolt TDR-5S (65 tons, engine 260, 15 sinks, armor 208) and the Battlemaster BLR-1G, and follows the edition's rules", () => {
    const mech = mechOf("TDR-5S");
    expect([mech.configuration ?? "biped", mech.tons, mech.chassis.engine.rating, mech.chassis.heatSinks?.count]).toEqual(["biped", 65, 260, 15]);
    // The later entry's 29 on each leg fits a 65-ton leg (15 structure boxes once the table's swapped rows are read right, so up to 30).
    expect(points(mech)).toBe(208);
    expect(mech.armor).toEqual({
      HD: { front: 9 }, CT: { front: 30, rear: 11 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 },
      LA: { front: 20 }, RA: { front: 20 }, LL: { front: 29 }, RL: { front: 29 },
    });
    expect(mountsOf(mech)).toEqual([
      "ammo-lrm-15-is@CT", "ammo-lrm-15-is@CT", "ammo-machine-gun-is@LA", "ammo-srm-2-is@RT", "large-laser-is@RA", "lrm-15-is@RT",
      "machine-gun-is@LA", "machine-gun-is@LA", "medium-laser-is@LT", "medium-laser-is@LT", "medium-laser-is@LT", "srm-2-is@RT",
    ]);
    expect(weights(mech, catalog.factsOf).total).toBe(65);
    // The Battlemaster BLR-1G: 85 tons, engine 340, 18 sinks, armor 232, six medium lasers.
    const blr = mechOf("BLR-1G");
    expect([blr.tons, blr.chassis.engine.rating, blr.chassis.heatSinks?.count]).toEqual([85, 340, 18]);
    expect(points(blr)).toBe(232);
    expect(mountsOf(blr)).toEqual([
      "ammo-machine-gun-is@LT", "ammo-srm-6-is@LT", "ammo-srm-6-is@LT", "machine-gun-is@LA", "machine-gun-is@LA", "medium-laser-is@LT", "medium-laser-is@LT",
      "medium-laser-is@LT-rear", "medium-laser-is@RT", "medium-laser-is@RT", "medium-laser-is@RT-rear", "ppc-is@RA", "srm-6-is@LT",
    ]);
    expect(weights(blr, catalog.factsOf).total).toBe(85);
    // And both follow the edition's rules: no error on any reconstruction.
    for (const model of RECONSTRUCTED) {
      expect(runChecks(mechOf(model), catalog).filter((finding) => finding.level === "error"), model).toEqual([]);
    }
  });
});

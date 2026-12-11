// BattleTech, Third Edition (FASA 1604, 1992): the fourteen 'Mechs its booklet of pre-printed record sheets carries, offered as ready-made
// designs. Each is the sheet's figures (audit s. 10): tonnage, Walking MP and the engine rating that follows it, the Jumping MP its boxes
// count, the heat sinks its "Total Single Heat Sinks" line gives, the armor dot by dot on the page image, the weapons with their locations
// and the rounds of ammunition, the printed "Technology Base" year and the printed Cost. OFFICIAL as printed even where our checks flag one
// (owner ruling 15); the printed year a sortable field and a note, never a date the availability check reads (ruling 29); the printed cost
// kept, with the four sheets our borrowed Master Rules arithmetic does not reproduce saying so (audit s. 6 and s. 12). Figures from
// `edition-3rd-1992-audit.md`; plan `third-edition-plan.md`, task 5.
import { beforeAll, describe, expect, it } from "vitest";
import { rulesetOf } from "../data/rulesets";
import { THIRD_EDITION_SHEET } from "../data/third-edition-ready-made";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { officialState } from "./official";
import { readyMadeOf, thirdEditionReadyMechs } from "./third-edition-ready-made";

const EDITION = "third-edition";

/** One sheet's figures: the booklet's sheet (the sheets print no page number) and what the page image shows. */
interface Card {
  sheet: number;
  chassis: string;
  model: string;
  tons: number;
  /** Walking MP, and the Jumping MP the sheet's jump boxes count. */
  walk: number;
  jump: number;
  /** Every heat sink the sheet's line counts, the engine's ten free ones included. */
  sinks: number;
  armor: MechRecord["armor"];
  /** The year beside "Technology Base", and the C-bill total at the foot of the sheet. */
  year: number;
  cost: number;
}

const CARD = (sheet: number, chassis: string, model: string, tons: number, walk: number, jump: number, sinks: number, year: number, cost: number, armor: MechRecord["armor"]): Card => ({
  sheet, chassis, model, tons, walk, jump, sinks, year, cost, armor,
});

// Audit s. 10, in the booklet's order (idx 59 to 72). Armor as the dots are counted: head, center torso front and rear, left and right torso
// front and rear, both arms, both legs.
const CARDS: readonly Card[] = [
  CARD(1, "Locust", "LCT-1V", 20, 8, 0, 10, 2499, 1_512_401, { HD: { front: 8 }, CT: { front: 10, rear: 2 }, LT: { front: 8, rear: 2 }, RT: { front: 8, rear: 2 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 8 }, RL: { front: 8 } }),
  CARD(2, "Stinger", "STG-3R", 20, 6, 6, 10, 2479, 1_615_440, { HD: { front: 4 }, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 5 }, RL: { front: 5 } }),
  CARD(3, "Wasp", "WSP-1A", 20, 6, 6, 10, 2471, 1_646_640, { HD: { front: 4 }, CT: { front: 6, rear: 4 }, LT: { front: 6, rear: 2 }, RT: { front: 6, rear: 2 }, LA: { front: 4 }, RA: { front: 4 }, LL: { front: 5 }, RL: { front: 5 } }),
  CARD(4, "Phoenix Hawk", "PXH-1", 45, 6, 6, 10, 3025, 4_067_540, { HD: { front: 6 }, CT: { front: 23, rear: 5 }, LT: { front: 18, rear: 4 }, RT: { front: 18, rear: 4 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 15 }, RL: { front: 15 } }),
  CARD(5, "Griffin", "GRF-1N", 55, 5, 5, 12, 2492, 4_957_108, { HD: { front: 9 }, CT: { front: 20, rear: 7 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 14 }, RA: { front: 14 }, LL: { front: 18 }, RL: { front: 18 } }),
  CARD(6, "Shadow Hawk", "SHD-2H", 55, 5, 3, 12, 2550, 4_539_383, { HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } }),
  CARD(7, "Wolverine", "WVR-6R", 55, 5, 5, 12, 2932, 4_827_683, { HD: { front: 8 }, CT: { front: 20, rear: 8 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } }),
  CARD(8, "Rifleman", "RFL-3N", 60, 4, 0, 10, 2505, 4_869_600, { HD: { front: 6 }, CT: { front: 22, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 12 }, RL: { front: 12 } }),
  CARD(9, "Crusader", "CRD-3R", 65, 4, 0, 10, 3025, 5_547_411, { HD: { front: 9 }, CT: { front: 33, rear: 8 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 21 }, RL: { front: 21 } }),
  CARD(10, "Thunderbolt", "TDR-5S", 65, 4, 0, 15, 2491, 5_446_761, { HD: { front: 9 }, CT: { front: 30, rear: 11 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 29 }, RL: { front: 29 } }),
  CARD(11, "Archer", "ARC-2R", 70, 4, 0, 10, 2474, 6_384_974, { HD: { front: 9 }, CT: { front: 33, rear: 10 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 26 }, RL: { front: 26 } }),
  CARD(12, "Warhammer", "WHM-6R", 70, 4, 0, 18, 2515, 6_026_784, { HD: { front: 9 }, CT: { front: 22, rear: 9 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 15 }, RL: { front: 15 } }),
  CARD(13, "Marauder", "MAD-3R", 75, 4, 0, 16, 2600, 6_635_125, { HD: { front: 9 }, CT: { front: 35, rear: 10 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 18 }, RL: { front: 18 } }),
  CARD(14, "Battlemaster", "BLR-1G", 85, 4, 0, 18, 2830, 8_549_344, { HD: { front: 9 }, CT: { front: 40, rear: 11 }, LT: { front: 28, rear: 8 }, RT: { front: 28, rear: 8 }, LA: { front: 24 }, RA: { front: 24 }, LL: { front: 26 }, RL: { front: 26 } }),
];

/** [catalog id, location, how many] the sheet's Weapons Inventory lists, the "(R)" mounts kept apart below. */
type Place = readonly [string, string, number];
const LOADOUT: Readonly<Record<string, readonly Place[]>> = {
  "LCT-1V": [["medium-laser-is", "CT", 1], ["machine-gun-is", "RA", 1], ["machine-gun-is", "LA", 1], ["ammo-machine-gun-is", "LA", 1]],
  "STG-3R": [["medium-laser-is", "RA", 1], ["machine-gun-is", "LA", 1], ["machine-gun-is", "RA", 1], ["ammo-machine-gun-is", "LA", 1]],
  "WSP-1A": [["medium-laser-is", "RA", 1], ["srm-2-is", "LL", 1], ["ammo-srm-2-is", "LL", 1]],
  "PXH-1": [["large-laser-is", "RA", 1], ["medium-laser-is", "RA", 1], ["medium-laser-is", "LA", 1], ["machine-gun-is", "LA", 1], ["machine-gun-is", "RA", 1], ["ammo-machine-gun-is", "LA", 1]],
  "GRF-1N": [["ppc-is", "RA", 1], ["lrm-10-is", "RT", 1], ["ammo-lrm-10-is", "RT", 2]],
  "SHD-2H": [["ac-5-is", "LT", 1], ["lrm-5-is", "RT", 1], ["srm-2-is", "HD", 1], ["medium-laser-is", "RA", 1], ["ammo-ac-5-is", "LT", 1], ["ammo-lrm-5-is", "RT", 1], ["ammo-srm-2-is", "CT", 1]],
  "WVR-6R": [["ac-5-is", "RA", 1], ["srm-6-is", "LT", 1], ["medium-laser-is", "HD", 1], ["ammo-ac-5-is", "RA", 1], ["ammo-srm-6-is", "LT", 1]],
  "RFL-3N": [["large-laser-is", "RA", 1], ["large-laser-is", "LA", 1], ["ac-5-is", "LA", 1], ["ac-5-is", "RA", 1], ["medium-laser-is", "RT", 1], ["medium-laser-is", "LT", 1], ["ammo-ac-5-is", "RA", 1]],
  "CRD-3R": [["lrm-15-is", "RA", 1], ["lrm-15-is", "LA", 1], ["srm-6-is", "LL", 1], ["srm-6-is", "RL", 1], ["medium-laser-is", "LA", 1], ["medium-laser-is", "RA", 1], ["machine-gun-is", "LA", 1], ["machine-gun-is", "RA", 1], ["ammo-lrm-15-is", "RA", 2], ["ammo-srm-6-is", "CT", 1], ["ammo-machine-gun-is", "LA", 1]],
  "TDR-5S": [["large-laser-is", "RA", 1], ["lrm-15-is", "RT", 1], ["medium-laser-is", "LT", 3], ["srm-2-is", "RT", 1], ["machine-gun-is", "LA", 2], ["ammo-lrm-15-is", "RT", 2], ["ammo-srm-2-is", "RT", 1], ["ammo-machine-gun-is", "LA", 1]],
  "ARC-2R": [["lrm-20-is", "RT", 1], ["lrm-20-is", "LT", 1], ["medium-laser-is", "RA", 1], ["medium-laser-is", "LA", 1], ["ammo-lrm-20-is", "RT", 4]],
  "WHM-6R": [["ppc-is", "RA", 1], ["ppc-is", "LA", 1], ["srm-6-is", "RT", 1], ["medium-laser-is", "RT", 1], ["medium-laser-is", "LT", 1], ["small-laser-is", "LT", 1], ["small-laser-is", "RT", 1], ["machine-gun-is", "LT", 1], ["machine-gun-is", "RT", 1], ["ammo-srm-6-is", "RT", 1], ["ammo-machine-gun-is", "LT", 1]],
  "MAD-3R": [["ppc-is", "RA", 1], ["ppc-is", "LA", 1], ["medium-laser-is", "LA", 1], ["medium-laser-is", "RA", 1], ["ac-5-is", "RT", 1], ["ammo-ac-5-is", "RT", 1]],
  "BLR-1G": [["ppc-is", "RA", 1], ["medium-laser-is", "LT", 2], ["medium-laser-is", "RT", 2], ["machine-gun-is", "LA", 2], ["srm-6-is", "LT", 1], ["ammo-machine-gun-is", "LA", 1], ["ammo-srm-6-is", "LT", 2]],
};

/** The "(R)" mounts the sheets mark: the Archer's two centre-torso mediums, the Battlemaster's one in each side torso (audit s. 10). */
const REAR: Readonly<Record<string, readonly Place[]>> = {
  "ARC-2R": [["medium-laser-is", "CT", 2]],
  "BLR-1G": [["medium-laser-is", "LT", 1], ["medium-laser-is", "RT", 1]],
};

/** The arms the audit's notes say carry no actuator: the Locust no lower arm or hand, the Rifleman, Warhammer and Marauder no hand. */
const ARMS: Readonly<Record<string, MechRecord["arms"]>> = {
  "LCT-1V": { LA: { lowerArm: false, hand: false }, RA: { lowerArm: false, hand: false } },
  "RFL-3N": { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
  "WHM-6R": { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
  "MAD-3R": { LA: { lowerArm: true, hand: false }, RA: { lowerArm: true, hand: false } },
};

/** The four sheets the Master Rules formulas do not reproduce with the equipment as read (audit s. 6): printed minus our figure. */
const RESIDUALS: Readonly<Record<string, number>> = { "CRD-3R": -84_000, "TDR-5S": 20_000, "WHM-6R": -26_000, "BLR-1G": 26_000 };

let catalog: Catalog;
let mechs: MechRecord[];
beforeAll(async () => {
  catalog = await loadCatalog();
  mechs = thirdEditionReadyMechs(catalog);
});

const mechOf = (model: string): MechRecord => {
  const found = mechs.find((mech) => mech.name.model === model);
  if (found === undefined) throw new Error(`${model} is not one of the fourteen ready-made 'Mechs`);
  return found;
};
const nonNotes = (mech: MechRecord) => runChecks(mech, catalog).filter((finding) => finding.level !== "note");
/** The mounts of one kind, aggregated as [id, location, how many], kept in one order so two lists compare. */
const placesOf = (mech: MechRecord, keep: (mount: MechRecord["mounts"][number]) => boolean) => {
  const counted = new Map<string, [string, string, number]>();
  for (const mount of mech.mounts.filter(keep)) {
    const id = mount.equipmentId ?? "";
    const key = `${id}@${mount.location ?? ""}`;
    const [wasId, wasPlace, n] = counted.get(key) ?? [id, String(mount.location), 0];
    counted.set(key, [wasId, wasPlace, n + 1]);
  }
  return [...counted.values()].sort((a, b) => a.join("|").localeCompare(b.join("|")));
};
const listed = (places: readonly Place[]) => places.map(([id, location, n]): [string, string, number] => [id, location, n]).sort((a, b) => a.join("|").localeCompare(b.join("|")));

describe("the Third Edition's fourteen ready-made 'Mechs", () => {
  it("offers, reads, places and adds up the fourteen sheets", () => {
    {
      // offers every sheet of the booklet, each under its own name
      expect(mechs.map((mech) => [mech.name.model, mech.name.chassis])).toEqual(CARDS.map((card) => [card.model, card.chassis]));
      expect(new Set(mechs.map((mech) => mech.id)).size).toBe(14);
      expect(mechs.every((mech) => mech.editionId === EDITION && mech.configuration === "biped" && mech.techBase === "inner-sphere")).toBe(true);
      // The booklet prints no page number, so a design cites its sheet by place in the booklet, in the book of the box's sheets.
      expect(mechs.map((mech) => (mech.source?.kind === "book" ? mech.source.cite : undefined))).toEqual(CARDS.map((card) => ({ book: THIRD_EDITION_SHEET, page: card.sheet })));
    }
    {
      // reads each sheet's tonnage, movement, engine, heat sinks and armor dot by dot
      for (const card of CARDS) {
        const mech = mechOf(card.model);
        expect([card.model, mech.tons], card.model).toEqual([card.model, card.tons]);
        // The engine rating is the tonnage times the Walking MP, and the Running MP follows at half again (p. 42, the sheet's own figures).
        expect([card.model, mech.chassis.engine.rating], card.model).toEqual([card.model, card.tons * card.walk]);
        expect([card.model, mech.chassis.engine.rating / mech.tons], card.model).toEqual([card.model, card.walk]);
        const jets = mech.mounts.filter((mount) => mount.equipmentId === "jump-jet-is");
        expect([card.model, jets.length], card.model).toEqual([card.model, card.jump]);
        expect([card.model, mech.chassis.heatSinks.type, mech.chassis.heatSinks.count], card.model).toEqual([card.model, "single", card.sinks]);
        // The armor is the dots on the page image, location by location.
        expect([card.model, mech.armor], card.model).toEqual([card.model, card.armor]);
      }
    }
    {
      // places each sheet's weapons and ammunition where the Weapons Inventory prints them, with the (R) mounts to the rear
      for (const card of CARDS) {
        const mech = mechOf(card.model);
        // The placed heat sinks and the jump jets are the chassis's, not the sheet's inventory; every other mount is the sheet's.
        const front = placesOf(mech, (mount) => mount.equipmentId !== "heat-sink-is" && mount.equipmentId !== "jump-jet-is" && mount.rear !== true);
        expect([card.model, front], card.model).toEqual([card.model, listed(LOADOUT[card.model] ?? [])]);
        const rear = placesOf(mech, (mount) => mount.rear === true);
        expect([card.model, rear], card.model).toEqual([card.model, listed(REAR[card.model] ?? [])]);
      }
      // The Archer's pair is in the centre torso, the Battlemaster's one in each side torso: no other sheet marks a rear mount.
      expect(mechOf("ARC-2R").mounts.filter((mount) => mount.rear === true).map((mount) => mount.location)).toEqual(["CT", "CT"]);
      expect(mechOf("BLR-1G").mounts.filter((mount) => mount.rear === true).map((mount) => mount.location).sort()).toEqual(["LT", "RT"]);
    }
    {
      // carries the arm actuators the audit reads on the sheets, and no other
      for (const card of CARDS) expect([card.model, mechOf(card.model).arms], card.model).toEqual([card.model, ARMS[card.model]]);
    }
    {
      // adds every design up to its tonnage
      for (const card of CARDS) {
        const mech = mechOf(card.model);
        expect([card.model, weights(mech, catalog.factsOf).total], card.model).toEqual([card.model, card.tons]);
      }
    }
  });

  it("marks, dates and costs the sheets as printed", () => {
    {
      // is OFFICIAL as printed, the mark naming the sheet, and every finding still shows
      for (const card of CARDS) {
        const mech = mechOf(card.model);
        expect([card.model, officialState(mech)], card.model).toEqual([card.model, { official: true, book: THIRD_EDITION_SHEET, page: card.sheet }]);
        // The sheet's figures are kept even where our own checks have something to say: no error and no warning, and the armor note alone.
        expect([card.model, nonNotes(mech).map((finding) => `${finding.check}: ${finding.message}`)], card.model).toEqual([card.model, []]);
        expect([card.model, [...new Set(runChecks(mech, catalog).map((finding) => finding.check))]], card.model).toEqual([card.model, ["armor"]]);
      }
    }
    {
      // stores each sheet's printed year and cost as figures to sort by, not as the design's date
      expect(rulesetOf(EDITION).rules?.readyMade?.map((design) => [design.name, design.sheet, design.year, design.cost])).toEqual(
        CARDS.map((card) => [`${card.model} ${card.chassis}`, card.sheet, card.year, card.cost]),
      );
      // The printed year is the sheet's "Technology Base": the list sorts by it and the availability check reads none of it (ruling 29).
      expect(mechs.map((mech) => mech.year)).toEqual(CARDS.map(() => null));
      expect(mechs.map((mech) => mech.source?.values.cost)).toEqual(CARDS.map((card) => card.cost));
    }
    {
      // counts the Stinger's and the Wasp's head armor at 4, as the page image shows
      expect([mechOf("STG-3R").armor.HD?.front, mechOf("WSP-1A").armor.HD?.front]).toEqual([4, 4]);
    }
    {
      // keeps the printed cost where the borrowed Master Rules figures do not reproduce it, and records why
      for (const card of CARDS) {
        const design = rulesetOf(EDITION).rules?.readyMade?.find((row) => row.name.includes(card.model));
        if (design === undefined) throw new Error(`${card.model} is not in the edition's list`);
        const residual = RESIDUALS[card.model];
        const ours = unitCost(mechOf(card.model), catalog).total;
        if (residual === undefined) {
          expect([card.model, design.slips], card.model).toEqual([card.model, undefined]);
          // The ten the audit reproduces: the app's own total is the sheet's figure, to the C-bill (a third of a C-bill on three of them).
          expect([card.model, Math.abs(ours - card.cost) <= 2], card.model).toEqual([card.model, true]);
          continue;
        }
        // The sheet's own total is kept, and the note says in our words that our arithmetic comes out another way, by the audit's figure before
        // its tonnage multiplier (the app's own total stands well apart from the sheet's, as the audit's check does).
        expect([card.model, design.cost, mechOf(card.model).source?.values.cost], card.model).toEqual([card.model, card.cost, card.cost]);
        const said = (design.slips ?? []).join(" ");
        expect([card.model, said.includes(card.cost.toLocaleString("en-US"))], card.model).toEqual([card.model, true]);
        expect([card.model, said.includes(Math.abs(residual).toLocaleString("en-US"))], card.model).toEqual([card.model, true]);
        expect([card.model, said.includes("before the tonnage multiplier")], card.model).toEqual([card.model, true]);
        expect([card.model, Math.abs(ours - card.cost) > 1_000], card.model).toEqual([card.model, true]);
      }
      // The four the audit reads: the Crusader, Thunderbolt, Warhammer and Battlemaster (audit s. 6 and s. 12).
      expect(Object.keys(RESIDUALS)).toEqual(["CRD-3R", "TDR-5S", "WHM-6R", "BLR-1G"]);
    }
    {
      // offers its own fourteen, and no other edition's, and builds one by the id its row names
      expect(rulesetOf(EDITION).rules?.readyMade).toHaveLength(14);
      expect(rulesetOf("master-rules-1998").rules?.readyMade).toBeUndefined();
      expect(rulesetOf("master-rules-revised").rules?.readyMade).toBeUndefined();
      const first = (rulesetOf(EDITION).rules?.readyMade ?? [])[0];
      if (first === undefined) throw new Error("the edition offers no design");
      const made = readyMadeOf(first.id, catalog);
      expect([made.id, made.name.model, made.tons, made.source?.kind === "book" ? made.source.cite : undefined]).toEqual([first.id, "LCT-1V", 20, { book: THIRD_EDITION_SHEET, page: 1 }]);
    }
  });

});

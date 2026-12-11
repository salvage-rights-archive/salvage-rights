// Battledroids, A Game of Armored Combat (FASA 1604, 1984): the ten Battledroids its Expert chapter lists (pp. 16-17) as ready-made designs, and
// the three tanks, two jeeps and one infantry squad its play chapter prints as fixed units (pp. 22-23). Every figure is read on the listing or the
// page: the sheet's tonnage, engine and its tons, walking, running and jumping MP with the jet tons, the heat sinks and the tons they add, the armor
// factor, tons and boxes, and each weapon's location and number of critical boxes. The sheets' own slips are recorded in our words (audit s. 3.6); no
// listing text ships. Figures from `edition-battledroids-1984-audit.md` sections 2 and 4; plan `battledroids-plan.md`, task 3.
import { beforeAll, describe, expect, it } from "vitest";
import { BATTLEDROIDS_SHEETS } from "../data/battledroids-units";
import { isPrintCorrection } from "../data/print-correction";
import { rulesetOf } from "../data/rulesets";
import { battledroidsReadyMechs, readyMadeOf } from "./battledroids-ready-made";
import type { Catalog } from "./catalog";
import { loadCatalog } from "./catalog";
import { runChecks } from "./checks";
import type { MechRecord } from "./mech";
import { weights } from "./mech";
import { officialState } from "./official";

const EDITION = "battledroids";

/** One listing on pp. 16-17, figure for figure. */
interface Card {
  /** The printed page the listing is on. */
  page: number;
  chassis: string;
  model: string;
  tons: number;
  /** Walking, running and jumping MP, and the tons the listing gives the jump jets. */
  walk: number;
  run: number;
  jump: number;
  jetTons: number;
  /** Every heat sink on the listing, and the tons its "Total Heat Sinks" line adds. */
  sinks: number;
  sinkTons: number;
  /** The engine the listing names, its rating and its tons. */
  engine: readonly [maker: string, rating: number, tons: number];
  /** Armor Factor, its tons, and the boxes the page prints: head, center torso, both torsos, both arms, both legs. */
  armor: number;
  armorTons: number;
  boxes: MechRecord["armor"];
  /** The equipment outside the heat sinks and the jump jets, as `id@location`, a rear mount marked `@CT-rear`. */
  loadout: readonly string[];
}

const CARD = (
  page: number,
  chassis: string,
  model: string,
  tons: number,
  walk: number,
  run: number,
  jump: number,
  jetTons: number,
  sinks: number,
  sinkTons: number,
  engine: readonly [string, number, number],
  armor: number,
  armorTons: number,
  boxes: MechRecord["armor"],
  loadout: readonly string[],
): Card => ({ page, chassis, model, tons, walk, run, jump, jetTons, sinks, sinkTons, engine, armor, armorTons, boxes, loadout });

// pp. 16-17 in the book's order. Armor is counted as the page prints it.
const CARDS: readonly Card[] = [
  CARD(16, "Stinger", "STG-3R", 20, 6, 9, 6, 3, 10, 0, ["GM", 120, 4], 64, 4,
    { HD: { front: 9 }, CT: { front: 10, rear: 4 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 8 }, RL: { front: 8 } },
    ["medium-laser-is@RA", "machine-gun-is@RA", "machine-gun-is@LA", "ammo-machine-gun-is@CT"]),
  CARD(16, "Griffin", "GRF-1N", 55, 5, 8, 6, 3, 12, 2, ["CoreTek", 275, 15.5], 144, 9,
    { HD: { front: 8 }, CT: { front: 20, rear: 6 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: { front: 13 }, RA: { front: 13 }, LL: { front: 16 }, RL: { front: 16 } },
    ["ppc-is@RA", "lrm-10-is@RT", "ammo-lrm-10-is@RT", "ammo-lrm-10-is@RT"]),
  CARD(16, "Archer", "ARC-2R", 70, 4, 6, 0, 0, 10, 0, ["VOX", 280, 16], 208, 13,
    { HD: { front: 9 }, CT: { front: 35, rear: 10 }, LT: { front: 30, rear: 7 }, RT: { front: 30, rear: 7 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 25 }, RL: { front: 25 } },
    ["lrm-20-is@RT", "lrm-20-is@LT", "ammo-lrm-20-is@RT", "ammo-lrm-20-is@RT", "ammo-lrm-20-is@LT", "ammo-lrm-20-is@LT",
      "medium-laser-is@RA", "medium-laser-is@LA", "medium-laser-is@CT-rear", "medium-laser-is@CT-rear"]),
  CARD(16, "Shadow Hawk", "SHD-2H", 55, 5, 8, 3, 1.5, 12, 2, ["CoreTek", 275, 15.5], 152, 9.5,
    { HD: { front: 9 }, CT: { front: 23, rear: 8 }, LT: { front: 18, rear: 6 }, RT: { front: 18, rear: 6 }, LA: { front: 16 }, RA: { front: 16 }, LL: { front: 16 }, RL: { front: 16 } },
    ["ac-5-is@LT", "ammo-ac-5-is@LT", "lrm-5-is@RT", "ammo-lrm-5-is@LT", "medium-laser-is@RA", "srm-2-is@HD", "ammo-srm-2-is@LT"]),
  CARD(16, "Warhammer", "WHM-6R", 70, 4, 6, 0, 0, 18, 8, ["VOX", 280, 16], 160, 10,
    { HD: { front: 9 }, CT: { front: 22, rear: 9 }, LT: { front: 17, rear: 8 }, RT: { front: 17, rear: 8 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 15 }, RL: { front: 15 } },
    ["ppc-is@LA", "ppc-is@RA", "srm-6-is@RT", "ammo-srm-6-is@RT", "medium-laser-is@RT", "medium-laser-is@LT",
      "small-laser-is@RT", "small-laser-is@LT", "machine-gun-is@RT", "machine-gun-is@LT", "ammo-machine-gun-is@CT"]),
  CARD(17, "Phoenix Hawk", "PXH-1K", 45, 6, 9, 6, 3, 10, 0, ["GM", 270, 14.5], 128, 8,
    { HD: { front: 6 }, CT: { front: 25, rear: 5 }, LT: { front: 18, rear: 3 }, RT: { front: 18, rear: 3 }, LA: { front: 10 }, RA: { front: 10 }, LL: { front: 15 }, RL: { front: 15 } },
    ["large-laser-is@RA", "medium-laser-is@RA", "medium-laser-is@LA", "machine-gun-is@RA", "machine-gun-is@LA", "ammo-machine-gun-is@CT"]),
  CARD(17, "Wasp", "WSP-1A", 20, 6, 9, 6, 3, 10, 0, ["GM", 120, 4], 64, 4,
    { HD: { front: 6 }, CT: { front: 10, rear: 4 }, LT: { front: 7, rear: 2 }, RT: { front: 7, rear: 2 }, LA: { front: 6 }, RA: { front: 6 }, LL: { front: 7 }, RL: { front: 7 } },
    ["medium-laser-is@RA", "srm-2-is@LL", "ammo-srm-2-is@CT"]),
  CARD(17, "Crusader", "CRD-3R", 65, 4, 6, 0, 0, 10, 0, ["Magna", 260, 13.5], 184, 11.5,
    { HD: { front: 6 }, CT: { front: 30, rear: 8 }, LT: { front: 24, rear: 6 }, RT: { front: 24, rear: 6 }, LA: { front: 20 }, RA: { front: 20 }, LL: { front: 20 }, RL: { front: 20 } },
    ["lrm-15-is@RA", "lrm-15-is@LA", "ammo-lrm-15-is@RT", "ammo-lrm-15-is@LT", "srm-6-is@RL", "srm-6-is@LL", "ammo-srm-6-is@CT",
      "medium-laser-is@RA", "medium-laser-is@LA", "machine-gun-is@RA", "machine-gun-is@LA", "ammo-machine-gun-is@CT"]),
  CARD(17, "Marauder", "MAD-3R", 75, 4, 6, 0, 0, 16, 6, ["Vlar", 300, 19], 184, 11.5,
    { HD: { front: 9 }, CT: { front: 35, rear: 16 }, LT: { front: 16, rear: 8 }, RT: { front: 16, rear: 8 }, LA: { front: 22 }, RA: { front: 22 }, LL: { front: 16 }, RL: { front: 16 } },
    ["ppc-is@RA", "ppc-is@LA", "medium-laser-is@RA", "medium-laser-is@LA", "ac-5-is@RT", "ammo-ac-5-is@LT"]),
  // The listing prints "VOX 260" at 13.5 tons; the stored engine is the 240 the rule gives (p. 3), the Pitban of 11.5 tons (p. 23): see the corrections below.
  CARD(17, "Rifleman", "RFL-3N", 60, 4, 6, 0, 0, 10, 0, ["Pitban", 240, 11.5], 120, 7.5,
    { HD: { front: 6 }, CT: { front: 22, rear: 4 }, LT: { front: 15, rear: 2 }, RT: { front: 15, rear: 2 }, LA: { front: 15 }, RA: { front: 15 }, LL: { front: 12 }, RL: { front: 12 } },
    ["large-laser-is@RA", "large-laser-is@LA", "ac-5-is@RA", "ac-5-is@LA", "ammo-ac-5-is@CT"]),
];

/** The critical boxes each row of the edition's list takes, as pp. 16-17 print them (audit s. 5). */
const BOXES: Readonly<Record<string, number>> = {
  "small-laser-is": 1, "medium-laser-is": 1, "large-laser-is": 2, "ppc-is": 3, "flamer-is": 1,
  "ac-5-is": 4, "machine-gun-is": 1,
  "lrm-5-is": 1, "lrm-10-is": 2, "lrm-15-is": 3, "lrm-20-is": 5, "srm-2-is": 1, "srm-4-is": 1, "srm-6-is": 2,
  "ammo-ac-5-is": 1, "ammo-machine-gun-is": 1, "ammo-lrm-5-is": 1, "ammo-lrm-10-is": 1, "ammo-lrm-15-is": 1, "ammo-lrm-20-is": 1,
  "ammo-srm-2-is": 1, "ammo-srm-4-is": 1, "ammo-srm-6-is": 1,
};

let catalog: Catalog;
let mechs: MechRecord[];
beforeAll(async () => {
  catalog = await loadCatalog();
  mechs = battledroidsReadyMechs(catalog);
});

const mechOf = (model: string): MechRecord => {
  const mech = mechs.find((one) => one.name.model === model);
  if (mech === undefined) throw new Error(`${model} is not one of the book's designs`);
  return mech;
};
const designOf = (model: string) => (rulesetOf(EDITION).rules?.readyMade ?? []).find((row) => row.name.includes(model));

describe("the ten ready-made Battledroids (pp. 16-17)", () => {
  it("offers the book's ten, in its order, each with its page and no year or price", () => {
    expect(rulesetOf(EDITION).rules?.readyMade?.map((design) => [design.name, design.sheet, design.book, design.year, design.cost])).toEqual(
      CARDS.map((card) => [`${card.model} ${card.chassis}`, card.page, BATTLEDROIDS_SHEETS, undefined, undefined]),
    );
    expect(BATTLEDROIDS_SHEETS).toBe("Battledroids");
    // No other edition offers them, and the book's list is not the Second Edition's or a later book's.
    expect(rulesetOf(EDITION).rules?.readyMade).toHaveLength(10);
    for (const other of ["manual-1987", "master-rules-1998", "battledroids"]) if (other !== EDITION) expect(rulesetOf(other).rules?.readyMade, other).toBeUndefined();
  });

  it("builds each as the listing prints it: tonnage, engine, movement, jump jets and heat sinks", () => {
    for (const card of CARDS) {
      const mech = mechOf(card.model);
      const [maker, printed, tons] = card.engine;
      // Sixty tons at four walking MP needs a 240 engine: the Rifleman's printed 260 is corrected to it (see the corrections below), so every card's
      // engine is the stored one.
      const rating = printed;
      expect([card.model, mech.tons, mech.chassis.engine.type, mech.chassis.engine.rating, mech.chassis.heatSinks], card.model).toEqual([
        card.model, card.tons, "standard", rating, { type: "single", count: card.sinks },
      ]);
      // The engine name is the Engine Table's for the rating, and its tons are the listing's.
      expect([card.model, rulesetOf(EDITION).rules?.engineMakers?.[rating]], card.model).toEqual([card.model, maker]);
      const engineLine = weights(mech, catalog.factsOf).lines.find((row) => row.label === "Engine");
      expect([card.model, engineLine?.tons], card.model).toEqual([card.model, tons]);
      // Walking MP is the rating over the tonnage; running is one and a half times it, rounded up; the jets weigh a half ton each.
      const line = weights(mech, catalog.factsOf).lines;
      const jets = mech.mounts.filter((mount) => mount.equipmentId === "jump-jet-is");
      expect([card.model, rating / card.tons, Math.ceil((card.walk * 3) / 2), jets.length], card.model).toEqual([card.model, card.walk, card.run, card.jump]);
      const jetTons = line.filter((row) => row.label === "Jump Jet").reduce((sum, row) => sum + (row.tons ?? 0), 0);
      expect([card.model, jetTons], card.model).toEqual([card.model, card.jetTons]);
      expect([card.model, line.find((row) => row.label === "Heat sinks")?.tons], card.model).toEqual([card.model, card.sinkTons]);
    }
  });

  it("keeps the sheet's armor box by box, and its factor and tons", () => {
    for (const card of CARDS) {
      const mech = mechOf(card.model);
      expect([card.model, mech.armor], card.model).toEqual([card.model, card.boxes]);
      const line = weights(mech, catalog.factsOf).lines.find((row) => row.label === "Armor");
      // The Stinger's 69 boxes need 4.5 tons, not the 4 its listing prints (a slip, below); every other listing's boxes weigh its own figure.
      expect([card.model, line?.tons], card.model).toEqual([card.model, card.model === "STG-3R" ? 4.5 : card.armorTons]);
      // The factor is the points the page prints (the Stinger's 69 boxes against its factor of 64 are a slip, below).
      const points = Object.values(card.boxes).reduce((sum, plate) => sum + (plate?.front ?? 0) + (plate?.rear ?? 0), 0);
      expect([card.model, points], card.model).toEqual([card.model, card.model === "STG-3R" ? 69 : card.armor]);
    }
  });

  it("carries the sheet's weapons in the sheet's locations, each taking its printed boxes", () => {
    for (const card of CARDS) {
      const mech = mechOf(card.model);
      const carried = mech.mounts
        .filter((mount) => mount.equipmentId !== "heat-sink-is" && mount.equipmentId !== "jump-jet-is")
        .map((mount) => `${mount.equipmentId ?? ""}@${mount.location ?? ""}${mount.rear === true ? "-rear" : ""}`)
        .sort();
      expect([card.model, carried], card.model).toEqual([card.model, [...card.loadout].sort()]);
      for (const mount of mech.mounts) {
        const facts = catalog.factsOf(mount, mech);
        const printed = mount.equipmentId === "heat-sink-is" || mount.equipmentId === "jump-jet-is" ? 1 : BOXES[mount.equipmentId ?? ""];
        expect([card.model, mount.equipmentId, facts?.slots], card.model).toEqual([card.model, mount.equipmentId, printed]);
      }
    }
  });

  it("adds up to the sheet's figures, and records where the sheet's own figures do not", () => {
    const totals = Object.fromEntries(CARDS.map((card) => [card.model, weights(mechOf(card.model), catalog.factsOf).total]));
    expect(totals).toEqual({
      // The seven whose own figures add to their tonnage.
      "GRF-1N": 55, "ARC-2R": 70, "SHD-2H": 55, "WHM-6R": 70, "PXH-1K": 45, "MAD-3R": 75,
      // The Stinger's 69 printed boxes need 4.5 tons, not the 4 it prints; it and the Wasp add to 21 tons against 20; the Crusader to 64.5 against 65.
      "STG-3R": 21.5, "WSP-1A": 21, "CRD-3R": 64.5,
      // The Rifleman's listing adds to 60 with the 260 engine it names; 60 tons at four walking MP takes a 240 (corrected), which weighs 2 tons less.
      "RFL-3N": 58,
    });
    // The slips are our words, each naming the figure the sheet prints and the figure its own sum gives.
    const slip = (model: string) => (designOf(model)?.slips ?? []).join(" ");
    expect(slip("STG-3R")).toContain("21");
    expect(slip("STG-3R")).toContain("69");
    expect(slip("STG-3R")).toContain("64");
    expect(slip("WSP-1A")).toContain("21");
    expect(slip("WSP-1A")).toContain("20");
    expect(slip("CRD-3R")).toContain("64.5");
    expect(slip("CRD-3R")).toContain("65");
    expect(slip("RFL-3N")).toContain("VOX 260");
    expect(slip("RFL-3N")).toContain("13.5");
    expect(slip("RFL-3N")).toContain("240");
    expect(slip("RFL-3N")).toContain("Magna");
    // The Rifleman's engine is a correction (it carries the note); the Stinger, the Wasp and the Crusader are undetermined or allowed and stay as printed.
    expect(designOf("RFL-3N")?.slips?.every(isPrintCorrection)).toBe(true);
    for (const model of ["STG-3R", "WSP-1A", "CRD-3R"]) expect(designOf(model)?.slips?.some(isPrintCorrection), model).toBe(false);
    // A design whose figures add up has no slip.
    for (const model of ["GRF-1N", "ARC-2R", "SHD-2H", "WHM-6R", "PXH-1K", "MAD-3R"]) expect([model, designOf(model)?.slips], model).toEqual([model, undefined]);
  });

  it("marks each OFFICIAL as printed, names its page, and keeps the sheet's figures through its checks, and builds one design by the id its row names", () => {
    for (const card of CARDS) {
      const mech = mechOf(card.model);
      expect([card.model, officialState(mech)], card.model).toEqual([card.model, { official: true, book: BATTLEDROIDS_SHEETS, page: card.page }]);
      expect([card.model, mech.source?.kind === "book" ? mech.source.cite : undefined], card.model).toEqual([card.model, { book: BATTLEDROIDS_SHEETS, page: card.page }]);
      // The book prints no price and no date: the record carries neither.
      expect([card.model, mech.year, mech.source?.kind === "book" ? mech.source.values : undefined], card.model).toEqual([card.model, null, {}]);
      // The Stinger and the Wasp are the two the book's own figures put over their tonnage: every other listing raises no error, and the notes
      // our checks add (an armor figure, the record's own placement) do not make the design any less OFFICIAL as printed.
      const errors = runChecks(mech, catalog).filter((finding) => finding.level === "error").map((finding) => finding.check);
      expect([card.model, errors], card.model).toEqual([card.model, card.model === "STG-3R" || card.model === "WSP-1A" ? ["weight"] : []]);
    }
    // And one design by the id its row names.
    const first = (rulesetOf(EDITION).rules?.readyMade ?? [])[0];
    if (first === undefined) throw new Error("the edition offers no design");
    const made = readyMadeOf(first.id, catalog);
    expect([made.id, made.name.model, made.tons, made.source?.kind === "book" ? made.source.cite : undefined]).toEqual([first.id, "STG-3R", 20, { book: BATTLEDROIDS_SHEETS, page: 16 }]);
    expect(readyMadeOf("battledroids-listing-stg-3r", catalog).name.chassis).toBe("Stinger");
  });
});

describe("the book's fixed units (pp. 22-23)", () => {
  const units = () => rulesetOf(EDITION).rules?.fixedUnits ?? [];

  it("lists the three tanks, two jeeps and one 9-man squad, and builds no vehicle", () => {
    expect(units().map((unit) => [unit.id, unit.name, unit.kind, unit.page])).toEqual([
      ["scorpion", "SCR-8N Scorpion", "tank", 22],
      ["hunter", "HNT-3R Hunter", "tank", 22],
      ["vedette", "VDE-3T Vedette", "tank", 22],
      ["jeep-srm", "Jeep (SRM 2)", "jeep", 22],
      ["jeep-mg", "Jeep (machine gun)", "jeep", 22],
      ["squad", "Infantry squad", "infantry", 23],
    ]);
    // The book gives no construction rules for them: the edition still builds the Battledroid alone.
    expect(rulesetOf(EDITION).rules?.typePages.vehicle).toBeUndefined();
  });

  it("keeps each tank's armor, movement and weapons as p. 22 prints them, and the jeeps' and the squad's", () => {
    const tank = (id: string) => {
      const unit = units().find((one) => one.id === id);
      if (unit === undefined) throw new Error(`${id} is not listed`);
      return unit;
    };
    for (const id of ["scorpion", "hunter", "vedette"]) {
      expect([id, tank(id).mp, tank(id).armor], id).toEqual([id, { move: 4, fire: 3 }, { front: 20, side: 10, rear: 8, turret: 5 }]);
    }
    // A tank fires into the three hexes before it and its own hex: the Scorpion's and the Hunter's weapons are in front, the Vedette's in a turret.
    expect(tank("scorpion").loadouts).toEqual([[{ name: "SRM 6", shots: 15, count: 3, arc: "front" }]]);
    expect(tank("scorpion").turret).toBeUndefined();
    expect(tank("hunter").loadouts).toEqual([[{ name: "LRM 20", shots: 18, arc: "front" }]]);
    expect(tank("hunter").turret).toBeUndefined();
    expect(tank("vedette").loadouts).toEqual([[{ name: "Auto Cannon", shots: 40, arc: "turret" }, { name: "Machine Gun", shots: 200, arc: "turret" }]]);
    expect(tank("vedette").turret).toBe(true);
    // The jeeps and the squad: movement, weapons and the damage that kills them.
    const unit = (id: string) => {
      const found = units().find((one) => one.id === id);
      if (found === undefined) throw new Error(`${id} is not listed`);
      return found;
    };
    expect([unit("jeep-srm").mp, unit("jeep-srm").destroyedBy, unit("jeep-srm").loadouts]).toEqual([{ move: 6, fire: 5 }, 5, [[{ name: "SRM 2", shots: 5, arc: "any" }]]]);
    expect([unit("jeep-mg").mp, unit("jeep-mg").destroyedBy, unit("jeep-mg").loadouts]).toEqual([{ move: 6, fire: 5 }, 5, [[{ name: "Machine Gun", shots: 10, arc: "any" }]]]);
    // The squad is nine men, moves one hex, and dies to one point of damage; it carries either launcher or gun, as the book gives it.
    expect([unit("squad").troopers, unit("squad").mp, unit("squad").destroyedBy, unit("squad").loadouts]).toEqual([
      9, 1, 1, [[{ name: "SRM 2", shots: 12, arc: "any" }], [{ name: "Machine Gun", shots: 25, arc: "any" }]],
    ]);
  });
});

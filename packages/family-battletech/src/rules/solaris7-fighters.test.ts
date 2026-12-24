// Every fighter and ship of the old Solaris7 armories that the lists offer opens as the app builds it: at its tonnage, with every item known, with a complete Alpha Strike
// card exactly where the list says so, and with a note that owns up to what the checks find. And every Omni has a base and all its configurations in one chassis.
import { beforeAll, describe, expect, it } from "vitest";
import { NUTS_AND_BOLTS } from "../data/solaris7-bays";
import { SOLARIS7_FIGHTERS, SOLARIS7_OMNIS, SOLARIS7_PROTOS, SOLARIS7_SUITS, SOLARIS7_UNITS, SOLARIS7_VEHICLES } from "../data/solaris7-units";
import type { Solaris7UnitRow } from "../data/solaris7-units";
import { DEFAULT_AERO_EDITION } from "../data/aero";
import type { AeroRecord } from "./aero";
import { fighterKind, fighterTally, locationsOf } from "./aero";
import { aeroBattleValue } from "./aero-bv";
import { checkAero } from "./aero-checks";
import { sidesUnder } from "./aero-copy";
import { convertAero } from "./as-convert-aero";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { solaris7FighterOf } from "./solaris7-fighters";
import { solaris7OmniFighterOf, solaris7OmniMechOf, solaris7OmniRow, solaris7OmniVehicleOf } from "./solaris7-omnis";
import { loadSheets } from "./solaris7-sheets";
import { readDigest } from "./testdata/read-digest";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const open = async (id: string): Promise<AeroRecord> => {
  const record = await solaris7FighterOf(id, readDigest);
  if (record === undefined) throw new Error(id);
  return record;
};

// An Omni is in the digest of its first configuration.
const sheetsOf = (row: Solaris7UnitRow) => loadSheets(SOLARIS7_FIGHTERS.find((one) => one[0] === solaris7OmniRow(row[0])?.[2][0]) ?? row, readDigest);

describe("the Solaris7 armories' fighters and ships", () => {
  it("have ids of their own and no e-mail address", async () => {
    const ids = [...SOLARIS7_UNITS, ...SOLARIS7_VEHICLES, ...SOLARIS7_FIGHTERS, ...SOLARIS7_SUITS, ...SOLARIS7_PROTOS].map((row) => row[0]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const row of SOLARIS7_FIGHTERS) {
      const { fighters, omnis } = await sheetsOf(row);
      expect(JSON.stringify([row, fighters, omnis]), row[0]).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
    }
  });

  it("open at their tonnage under their own book, with a complete card exactly where the list says", async () => {
    for (const row of SOLARIS7_FIGHTERS) {
      const [id, chassis, model, tons, by, , card] = row;
      const record = await open(id);
      const omni = solaris7OmniRow(id)?.[0];
      const { fighters, omnis } = await sheetsOf(row);
      const marks = (omni === undefined ? fighters?.[id] : omnis?.[omni]?.layouts[id])?.[0] ?? "";
      // The card is made as the Alpha Strike page makes it.
      const conversion = convertAero({ ...record, ...sidesUnder(record, DEFAULT_AERO_EDITION), editionId: DEFAULT_AERO_EDITION, rulesLevel: "fan-made" }, catalog);
      // Only the current edition has rules levels.
      expect([id, record.id, record.name.chassis, record.name.model, record.tons, record.rulesLevel]).toEqual([id, omni === undefined ? id : `${omni}:${id}`, chassis, model, tons, record.editionId === DEFAULT_AERO_EDITION ? "fan-made" : undefined]);
      expect([id, record.mounts.filter((mount) => mount.equipmentId === null || catalog.byId(mount.equipmentId) === undefined)]).toEqual([id, []]);
      expect([id, (conversion.unit.card?.pv ?? 0) > 0]).toEqual([id, card === 1]);
      if (fighterKind(record) !== undefined) expect([id, fighterTally(record, catalog).remaining >= 0]).toEqual([id, true]);
      const errors = checkAero(record, catalog).filter((finding) => finding.level === "error");
      expect([id, marks.includes("r"), errors.map((one) => one.message)]).toEqual([id, errors.length > 0, errors.map((one) => one.message)]);
      // A type its book does not know counts for nothing: Clan double heat sinks are "double" here.
      expect([id, checkAero(record, catalog).filter((finding) => finding.message.includes("does not offer")).map((one) => one.message)]).toEqual([id, []]);
      // The Nuts & Bolts books name their writers together.
      if (by === NUTS_AND_BOLTS) expect(record.notes["notes"]).toContain("The book names its writers together");
      else if (by !== "") expect(record.notes["notes"]).toContain(`Designed by ${by}.`);
      expect(record.notes["notes"]).toMatch(/Source: https?:\/\//);
    }
  }, 120_000);

  it("have their armor and weapons in the places their own book names, a spheroid DropShip's on its sides and not on wings", async () => {
    const elsewhere = await Promise.all(
      SOLARIS7_FIGHTERS.map(async ([id]) => {
        const record = await open(id);
        const { armor, arcs } = locationsOf(record);
        // The hull holds what is no weapon; boats and pods have no arc.
        const mounted = record.mounts.map((mount) => mount.arc).filter((arc) => arc !== "" && arc !== "FU" && arc !== "WG" && !arcs.includes(arc));
        return { id, places: [...Object.keys(record.armor.points).filter((place) => !armor.includes(place)), ...new Set(mounted)] };
      }),
    );
    expect(elsewhere.filter((one) => one.places.length > 0)).toEqual([]);
  });

  it("come to the Battle Value their pages print", async () => {
    // 66, the Super Hornet II, carries a targeting computer.
    const printed: readonly (readonly [string, number])[] = [["66", 1163], ["82", 441], ["262", 2042], ["289", 892], ["290", 1048], ["491", 634], ["551", 814], ["552", 1351], ["685", 549], ["687", 59]];
    const ours = await Promise.all(printed.map(async ([id]) => [id, aeroBattleValue(await open(`solaris7-fighter-${id}`), catalog)?.total]));
    expect(ours).toEqual(printed);
    const ships: readonly (readonly [string, number])[] = [["12", 58730], ["27", 303949], ["177", 8150], ["310", 301588], ["464", 5013], ["465", 2959], ["495", 1825], ["496", 7450]];
    expect(await Promise.all(ships.map(async ([id]) => [id, aeroBattleValue(await open(`solaris7-ship-${id}`), catalog)?.total]))).toEqual(ships);
  });

  it("come to the Battle Value Nuts & Bolts II prints", async () => {
    const printed: readonly (readonly [string, number])[] = [["cameron-meteor-crm-1c", 445], ["jonas-jns-1n", 1062], ["hurricane-hr-c4n", 1624], ["skyscreamer", 1291], ["herlig", 987], ["flyswatter", 17076], ["junshi-tei", 12010], ["mammoth-sctv", 2199], ["ketsurui", 76980], ["bright-star", 2820], ["invincible", 72895]];
    // The book has the Cameron Meteor at 444 and the Junshi-Tei at 12,009.
    expect(await Promise.all(printed.map(async ([id]) => [id, aeroBattleValue(await open(`solaris7-bay-nb-${id}`), catalog)?.total]))).toEqual(printed);
  });

  it("keep a ship as its designer made it, and say so", async () => {
    const monitor = await open("solaris7-ship-933");
    expect(monitor.asDesigned).toEqual({ kfTons: 0, sail: false });
    expect(monitor.notes["notes"]).toContain("It cannot jump by itself.");
    const heavy = await open("solaris7-ship-4");
    expect(heavy.notes["notes"]).toContain("it weighs 44.85 tons more than its tonnage");
    expect(checkAero(heavy, catalog).filter((finding) => finding.check === "weight").map((finding) => finding.level)).toEqual(["note"]);
  });

  it("is nothing for another id", async () => {
    expect(await solaris7FighterOf("solaris7-8061", readDigest)).toBeUndefined();
  });
});

describe("the Solaris7 armories' Omnis", () => {
  it("have a base and all their configurations in one chassis, opened by its own id or by any configuration's", async () => {
    const read = async (id: string) => (await solaris7OmniMechOf(id, readDigest)) ?? (await solaris7OmniVehicleOf(id, readDigest)) ?? (await solaris7OmniFighterOf(id, readDigest));
    const seen = new Set<string>();
    for (const [omni, , layouts] of SOLARIS7_OMNIS) {
      const whole = await read(omni);
      expect([omni, whole?.configurationId, whole?.chassis.configurations.map((one) => one.id).sort()]).toEqual([omni, undefined, [...layouts].sort()]);
      expect(JSON.stringify(whole?.chassis.notes)).toContain("This is the base of the Omni");
      const last = layouts.at(-1) ?? "";
      const one = await read(last);
      expect([one?.chassis.id, one?.configurationId]).toEqual([omni, last]);
      for (const id of layouts) {
        expect([id, seen.has(id)]).toEqual([id, false]);
        seen.add(id);
      }
    }
  }, 60_000);

  it("say what they need of a kept copy, so that one from before the Omnis is fetched anew", async () => {
    const answers: unknown[] = [];
    await solaris7OmniMechOf(SOLARIS7_OMNIS[0]?.[0] ?? "", async <T,>(id: string, has?: (data: T) => boolean) => {
      const data = await readDigest<T>(id);
      answers.push(has?.(data), has?.({ ...data, omnis: undefined }));
      return data;
    });
    expect(answers).toEqual([true, false]);
  });
});

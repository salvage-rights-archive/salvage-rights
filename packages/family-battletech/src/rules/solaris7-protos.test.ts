// Every ProtoMech of the old Solaris7 armories that the lists offer opens as the app builds it: at its tonnage, with every part of its weight used, every
// item known, and a note that says whose it is and where it is from.
import { beforeAll, describe, expect, it } from "vitest";
import { SOLARIS7_PROTOS } from "../data/solaris7-units";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { tally } from "./protomech/build";
import { checkProto } from "./protomech/checks";
import { withDefaults } from "./protomech/record";
import type { ProtoRecord } from "./protomech/record";
import { loadSheets } from "./solaris7-sheets";
import { solaris7ProtoOf } from "./solaris7-protos";
import { readDigest } from "./testdata/read-digest";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const open = async (id: string): Promise<ProtoRecord> => {
  const record = await solaris7ProtoOf(id, readDigest);
  if (record === undefined) throw new Error(id);
  return record;
};

describe("the Solaris7 armories' ProtoMechs", () => {
  it("weigh what their pages print, with every item known and nothing the checks call an error", async () => {
    expect(SOLARIS7_PROTOS.length).toBe(5);
    for (const row of SOLARIS7_PROTOS) {
      const [id, chassis, model, tons, by, , card] = row;
      const record = await open(id);
      const weight = tally(record, catalog);
      expect([id, record.id, record.name.chassis, record.name.model, record.tons, record.rulesLevel, card]).toEqual([id, id, chassis, model, tons, "fan-made", 0]);
      expect([id, weight.total, weight.unknown]).toEqual([id, tons * 1000, []]);
      const file = (await loadSheets(row, readDigest)).protos?.[id];
      expect([id, file?.[0], checkProto(record, catalog).filter((finding) => finding.level !== "note").map((finding) => finding.message)]).toEqual([id, "", []]);
      expect(record.notes["notes"]).toContain(`Designed by ${by}.`);
      expect(record.notes["notes"]).toContain("Source: https://web.archive.org/web/");
      expect(JSON.stringify([row, file]), id).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
      // Saving it and reading it back changes nothing.
      expect(withDefaults(JSON.parse(JSON.stringify(record)))).toEqual(record);
    }
  });

  it("says so where it read something its page left out", async () => {
    expect((await open("solaris7-proto-20")).notes["notes"]).toContain("Four, one for each point of heat");
    const campe = await open("solaris7-proto-71");
    expect([campe.year, campe.notes["notes"]]).toEqual([3078, expect.stringContaining("It is built for 3078")]);
  });

  it("is nothing for another id", async () => {
    expect(await solaris7ProtoOf("solaris7-suit-15", readDigest)).toBeUndefined();
  });
});

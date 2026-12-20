// Every suit of the old Solaris7 armories that the lists offer opens as the app builds it: in its weight class, with every item known or kept as its designer made it, and with a
// note that owns up to what the checks find.
import { beforeAll, describe, expect, it } from "vitest";
import { SOLARIS7_SUITS } from "../data/solaris7-units";
import { checkBa } from "./battlearmor/checks";
import { build } from "./battlearmor/construct";
import { withDefaults } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { loadSheets } from "./solaris7-sheets";
import { solaris7SuitOf } from "./solaris7-suits";
import { readDigest } from "./testdata/read-digest";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
const open = async (id: string): Promise<BaRecord> => {
  const record = await solaris7SuitOf(id, readDigest);
  if (record === undefined) throw new Error(id);
  return record;
};

describe("the Solaris7 armories' battle armor", () => {
  it("opens in its weight class, with every item known and its errors owned up to", async () => {
    expect(SOLARIS7_SUITS.length).toBeGreaterThan(0);
    for (const row of SOLARIS7_SUITS) {
      const [id, chassis, model, tons, by, , card, kind] = row;
      const record = await open(id);
      const built = build(record, catalog);
      expect([id, record.id, record.name.chassis, record.name.model, record.rulesLevel]).toEqual([id, id, chassis, model, "fan-made"]);
      expect([id, built.weightClass?.label, (built.maxKg ?? 0) / 1000, card]).toEqual([id, kind, tons, 0]);
      expect([id, built.unknown]).toEqual([id, []]);
      expect([id, built.totalKg <= (built.maxKg ?? 0) + (record.asDesigned?.overKg ?? 0)]).toEqual([id, true]);
      const file = (await loadSheets(row, readDigest)).suits?.[id];
      const errors = checkBa(record, catalog).filter((finding) => finding.level === "error").map((finding) => finding.message);
      expect([id, file?.[0].includes("r"), errors]).toEqual([id, errors.length > 0, errors]);
      if (by !== "") expect(record.notes["notes"]).toContain(`Designed by ${by}.`);
      expect(record.notes["notes"]).toContain("Source: https://web.archive.org/web/");
      expect(JSON.stringify([row, file]), id).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
      // Saving it and reading it back changes nothing.
      expect(withDefaults(JSON.parse(JSON.stringify(record)))).toEqual(record);
    }
  }, 60_000);

  it("keeps an overweight suit and an item of its designer's own, and says so", async () => {
    const notes = (record: BaRecord) => checkBa(record, catalog).filter((finding) => finding.level === "note").map((finding) => finding.message).join(" ");
    const raven = await open("solaris7-suit-215");
    expect(raven.asDesigned).toEqual({ overKg: 5 });
    expect(notes(raven)).toContain("5 kg over the 750 kg");
    expect(raven.notes["notes"]).toContain("5 kg over the weight of its class");
    expect(notes(await open("solaris7-suit-15"))).toContain("Goliath Gauss Rifle is not in our table. It counts 260 kg and 4 slots.");
  });

  it("is nothing for another id", async () => {
    expect(await solaris7SuitOf("solaris7-8061", readDigest)).toBeUndefined();
  });
});

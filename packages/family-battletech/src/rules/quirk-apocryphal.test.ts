import { beforeAll, describe, expect, it } from "vitest";
import { APOCRYPHAL } from "../data/quirks-apocryphal";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { unitCost } from "./cost";
import { bipedRecord } from "./fixtures";
import { toMtf } from "./megamek/mtf-write";
import type { MechRecord, Mount } from "./mech";
import { mechQuirkSubject, quirkTotals } from "./quirk-checks";
import { apocryphalOffered, quirkRow, writtenFor } from "./quirks";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const mount = (id: string, equipmentId: string, location: Mount["location"]): Mount => ({ id, equipmentId, name: id, techBase: "inner-sphere", location, slot: null });
const unit = (chassis: string, model: string, quirks: string[], changes: Partial<MechRecord> = {}): MechRecord => ({ ...bipedRecord(), name: { chassis, model }, mounts: [], rulesLevel: "licensed-noncanon", quirks: quirks.map((id) => ({ id })), ...changes });
const warnings = (record: MechRecord) => runChecks(record, catalog).filter((f) => f.check === "quirks" && f.level === "warning").map((f) => f.message);

describe("apocryphal quirks", () => {
  it("each has a book, a page and an effect, no points, and no file code", () => {
    expect(APOCRYPHAL.length).toBeGreaterThan(50);
    for (const row of APOCRYPHAL) {
      expect(row.id, row.id).toMatch(/^apo_[a-z0-9_]+$/);
      expect(row.cite.book, row.id).toMatch(/^BattleTechnology, /);
      expect(row.cite.page, row.id).toBeGreaterThan(0);
      expect(row.effect.length, row.id).toBeGreaterThan(10);
      expect(row.points, row.id).toEqual({});
      expect(row.noFile, row.id).toBe(true);
      expect(row.apocryphal, row.id).toBeDefined();
      expect(row.apocryphal?.equipment === true || (row.apocryphal?.designs?.length ?? 0) > 0, row.id).toBe(true);
      expect(quirkRow(row.id, "unit"), row.id).toBe(row);
    }
    expect(new Set(APOCRYPHAL.map((r) => r.id)).size).toBe(APOCRYPHAL.length);
  });

  it("is offered from Licensed non-canon up", () => {
    expect(apocryphalOffered("experimental")).toBe(false);
    expect(apocryphalOffered(undefined)).toBe(false);
    for (const level of ["licensed-noncanon", "fan-made", "unlimited"] as const) expect(apocryphalOffered(level)).toBe(true);
  });

  it("warns below its level", () => {
    expect(warnings(unit("Spider", "SDR-5V", ["apo_rugged_build"], { rulesLevel: "experimental" }))).toContain("Rugged Build is an apocryphal quirk, which is Licensed non-canon level; this unit is built at Experimental level.");
    expect(warnings(unit("Spider", "SDR-5V", ["apo_rugged_build"]))).toEqual([]);
  });

  it("knows the models it was written for, by chassis name or model code", () => {
    const row = quirkRow("apo_leg_launcher", "unit")!;
    expect(writtenFor(row, { chassis: "Wasp", model: "WSP-1L" })).toBe(true);
    expect(writtenFor(row, { chassis: "My Scout", model: "WSP-1A" })).toBe(true);
    expect(writtenFor(row, { chassis: "Stinger", model: "STG-3R" })).toBe(false);
    expect(warnings(unit("Stinger", "STG-3R", ["apo_leg_launcher"], { mounts: [mount("s", "srm-2-is", "LL")] }))).toContain("Leg-Mounted Launcher was written for the Wasp (WSP-1A); this unit is not one.");
  });

  it("holds a hardware quirk to the models that have the hardware", () => {
    expect(warnings(unit("Wasp", "WSP-1A", ["apo_leg_launcher"], { mounts: [mount("s", "srm-2-is", "LL")] }))).toEqual([]);
    expect(warnings(unit("Wasp", "WSP-1D", ["apo_leg_launcher"], { mounts: [mount("f", "flamer-is", "LL")] }))).toContain("Leg-Mounted Launcher needs an SRM launcher in a leg; this unit does not have it.");
    expect(warnings(unit("Panther", "PNT-9R", ["apo_pinched_cooling"], { mounts: [mount("p", "ppc-is", "RA")] }))).toEqual([]);
    expect(warnings(unit("Centurion", "CN9-A", ["apo_autocannon_punch"], { mounts: [mount("a", "ac-10-is", "RA")] }))).toEqual([]);
    expect(warnings(unit("Centurion", "CN9-A", ["apo_autocannon_punch"]))).toHaveLength(1);
  });

  it("lets a targeting system go on any unit, one to a unit", () => {
    expect(warnings(unit("Anything", "X", ["apo_tts_sloane_220"]))).toEqual([]);
    expect(warnings(unit("Anything", "X", ["apo_tts_sloane_220", "apo_tts_tek_tru_trak"]))).toContain("A unit has one targeting and tracking system.");
  });

  it("is left out of a MegaMek file, scores no points and does not change the cost", () => {
    const record = unit("Spider", "SDR-5V", ["apo_rugged_build"]);
    const made = toMtf(record, catalog);
    expect(made.text).not.toContain("apo_");
    expect(made.warnings).toContain("Rugged Build has no MegaMek code, so it is not in the file.");
    expect(quirkTotals(mechQuirkSubject(record, catalog))).toEqual({ positive: 0, negative: 0 });
    expect(unitCost(record, catalog).total).toBe(unitCost({ ...record, quirks: [] }, catalog).total);
  });
});

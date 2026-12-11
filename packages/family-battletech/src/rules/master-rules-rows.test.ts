// The Master Rules, Revised munitions the catalog holds, and the items only that book prints (rows with `onlyEditions`).
import { beforeAll, describe, expect, it } from "vitest";
import { MASTER_RULES_REVISED_LIST } from "../data/equipment/master-rules";
import { equipmentAvailable } from "./availability";
import { runChecks } from "./checks";
import { loadCatalog } from "./catalog";
import type { Catalog, EquipmentRow } from "./catalog";
import { bipedRecord, mount } from "./fixtures";
import type { MechRecord } from "./mech";
import type { TechBase } from "./mech";

const EDITION = "master-rules-revised";
const BOOK = "BattleTech Master Rules, Revised Edition";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const pageOf = (id: string) => MASTER_RULES_REVISED_LIST.find(([listed]) => listed === id)?.[1];
const under = (editionId: string, techBase: TechBase = "inner-sphere", patch: Partial<MechRecord> = {}): MechRecord =>
  bipedRecord({ editionId, techBase, year: null, rulesLevel: "standard", ...patch });

/** What the book prints that no current book does: id and printed page. */
const ONLY: [id: string, page: number][] = [
  ["ammo-flare-lrm-is", 141],
  ["ammo-flare-lrm-clan", 141],
  ["ammo-incendiary-ac-is", 133],
  ["ammo-incendiary-ac-clan", 133],
  ["ammo-precision-clan", 133],
  ["ammo-narc-explosive-clan", 146],
  ["ammo-swarm-i-clan", 143],
];

describe("the book's special munitions the catalog already holds", () => {
  const LISTED: [page: number, ids: string[]][] = [
    [76, ["ammo-arrow-iv-homing-is", "ammo-arrow-iv-homing-clan"]],
    [77, ["ammo-thunder-fascam-artillery-is", "ammo-thunder-fascam-artillery-clan", "ammo-inferno-iv-is", "ammo-thunder-vibrabomb-iv-is"]],
    [131, ["ammo-artemis-capable-is", "ammo-artemis-capable-clan"]],
    [133, ["ammo-armor-piercing-is", "ammo-armor-piercing-clan", "ammo-flechette-is", "ammo-flechette-clan", "ammo-precision-is"]],
    [141, ["ammo-fragmentation-is", "ammo-fragmentation-clan", "ammo-incendiary-lrm-is", "ammo-incendiary-lrm-clan", "ammo-inferno-is", "ammo-inferno-clan"]],
    [142, ["ammo-semi-guided-is", "ammo-swarm-is", "ammo-swarm-clan"]],
    [143, ["ammo-swarm-i-is"]],
    [144, ["ammo-thunder-is", "ammo-thunder-clan", "ammo-thunder-augmented-is", "ammo-thunder-inferno-is", "ammo-thunder-vibrabomb-is", "ammo-thunder-active-is"]],
    [145, ["ammo-narc-capable-is", "ammo-narc-capable-clan"]],
    [146, ["ammo-improved-narc-ecm-is", "ammo-improved-narc-explosive-is", "ammo-improved-narc-haywire-is", "ammo-improved-narc-nemesis-is", "ammo-narc-explosive-is"]],
  ];
  it("lists each with the page the book describes it on (and 1 more checks, each labelled in the body)", () => {
    // lists each with the page the book describes it on
    for (const [page, ids] of LISTED) expect(ids.map((id) => [id, pageOf(id)])).toEqual(ids.map((id) => [id, page]));
    // offers each to a record of its base under the edition, and leaves the later books' rounds out
    for (const [, ids] of LISTED) {
      for (const id of ids) {
        const row = catalog.byId(id)!;
        expect([id, equipmentAvailable(row, under(EDITION, row.techBase), catalog)]).toEqual([id, true]);
      }
    }
    expect(equipmentAvailable(catalog.byId("ammo-arrow-iv-cluster-is")!, under(EDITION), catalog)).toBe(false);
    expect(equipmentAvailable(catalog.byId("ammo-inferno-iv-clan")!, under(EDITION, "clan"), catalog)).toBe(false);
    expect(equipmentAvailable(catalog.byId("ammo-semi-guided-is")!, under(EDITION, "clan"), catalog)).toBe(false);
  });
});

describe("the items only the book prints", () => {
  it("are catalog rows that name the book, its page and the one edition", () => {
    for (const [id, page] of ONLY) {
      const row = catalog.byId(id);
      expect([id, row?.onlyEditions, row?.cite, row?.checked, pageOf(id)]).toEqual([id, [EDITION], { book: BOOK, page }, "page", page]);
    }
  });
  it("are hidden under every current edition and Gothic below Licensed non-canon, offered again at and above it (plan 1998, task 5), and offered to a record of their base under the edition", () => {
    for (const [id] of ONLY) {
      const row = catalog.byId(id)!;
      for (const level of ["introductory", "standard", "advanced", "experimental"] as const) {
        for (const editionId of ["total-warfare", "bcr-tm", "gothic", "classic"]) {
          const record = under(editionId, row.techBase, { rulesLevel: level });
          expect([id, editionId, level, equipmentAvailable(row, record, catalog, true)]).toEqual([id, editionId, level, false]);
          expect(catalog.offered(editionId, { techBase: row.techBase, year: null, level }).map((r: EquipmentRow) => r.id)).not.toContain(id);
        }
      }
      // The book dropped them; at Licensed non-canon the current editions offer what it printed, cited to its page. Gothic and Classic have no older book to read.
      for (const level of ["licensed-noncanon", "fan-made", "unlimited"] as const) {
        // "classic" is the generic catalog with no edition of its own, so it reads the older book too.
        for (const editionId of ["total-warfare", "bcr-tm", "classic"]) {
          const record = under(editionId, row.techBase, { rulesLevel: level });
          expect([id, editionId, level, equipmentAvailable(row, record, catalog, true)]).toEqual([id, editionId, level, true]);
          expect(catalog.offered(editionId, { techBase: row.techBase, year: null, level }).map((r: EquipmentRow) => r.id)).toContain(id);
        }
        expect([id, "gothic", catalog.offered("gothic", { techBase: row.techBase, year: null, level }).map((r: EquipmentRow) => r.id).includes(id)]).toEqual([id, "gothic", false]);
      }
      expect([id, equipmentAvailable(row, under(EDITION, row.techBase), catalog)]).toEqual([id, true]);
      expect([id, catalog.offered(EDITION, { techBase: row.techBase, year: null }).map((r: EquipmentRow) => r.id).includes(id)]).toEqual([id, true]);
      const other = row.techBase === "clan" ? "inner-sphere" : "clan";
      expect([id, equipmentAvailable(row, under(EDITION, other), catalog)]).toEqual([id, false]);
    }
  });
  it("are an availability error on a record of a current edition that carries one, and none under the edition (and 4 more checks, each labelled in the body)", () => {
    // are an availability error on a record of a current edition that carries one, and none under the edition
    {
      const record = under("total-warfare", "inner-sphere", { year: 3025, mounts: [mount("t", "ammo-flare-lrm-is", "RT", null)] });
      const errors = (r: MechRecord) => runChecks(r, catalog).filter((f) => f.check === "availability" && f.level === "error");
      const found = errors(record);
      expect(found).toHaveLength(1);
      expect(found[0]?.message).toContain("Master Rules, Revised");
      expect(found[0]?.where).toEqual({ mountId: "t" });
      expect(errors({ ...record, editionId: EDITION })).toEqual([]);
    }
    // are an error on a 'Mech under the edition, citing the page of the book's list that offers the row (122 Inner Sphere, 123 Clan)
    {
      for (const [id, base, printed] of [["long-tom-artillery-is", "inner-sphere", 122], ["long-tom-artillery-clan", "clan", 123]] as const) {
        const record = under(EDITION, base, { mounts: [mount("t", id, "RT", null)] });
        const found = runChecks(record, catalog).filter((f) => f.check === "unit-type" && f.level === "error");
        expect(found.map((f) => f.message), id).toEqual(["t is not equipment a BattleMech may mount."]);
        expect(found[0]?.cite, id).toEqual({ book: BOOK, page: printed });
      }
      // A current edition keeps the row's own cite (the current book), which names no page of this book.
      const current = under("total-warfare", "inner-sphere", { mounts: [mount("t", "long-tom-artillery-is", "RT", null)] });
      expect(runChecks(current, catalog).filter((f) => f.check === "unit-type" && f.level === "error")[0]?.cite?.book).toBe("Tactical Operations: Advanced Units and Equipment");
    }
    // match the Long Tom Artillery and its ammunition from an import under a current edition
    expect(catalog.match("Long Tom Artillery", "inner-sphere", "total-warfare")?.id).toBe("long-tom-artillery-is");
    expect(catalog.match("Long Tom Artillery", "clan", "total-warfare")?.id).toBe("long-tom-artillery-clan");
    expect(catalog.match("Long Tom Artillery Ammo", "inner-sphere", "total-warfare")?.id).toBe("ammo-long-tom-artillery-is");
    expect(catalog.match("Long Tom Artillery Ammo", "clan", "total-warfare")?.id).toBe("ammo-long-tom-artillery-clan");
    // never match a name from an import under a current edition
    expect(catalog.match("Precision Autocannon Ammo", "clan")).toBeUndefined();
    expect(catalog.match("Incendiary Autocannon Ammo", "inner-sphere")).toBeUndefined();
    expect(catalog.match("Flare LRM Ammo", "inner-sphere")).toBeUndefined();
    expect(catalog.match("Narc Missile Beacon (Explosive) Ammo", "clan")).toBeUndefined();
    expect(catalog.match("Narc Missile Beacon (Explosive) Ammo", "inner-sphere")?.id).toBe("ammo-narc-explosive-is");
    // match a name from an import under the edition that prints them, and under no other
    for (const [id] of ONLY) {
      const row = catalog.byId(id)!;
      expect([id, catalog.match(row.name, row.techBase, EDITION)?.id, catalog.match(row.name, row.techBase, "total-warfare")?.id]).toEqual([id, id, undefined]);
    }
  });
});

describe("the single-shot launchers (p. 140)", () => {
  // SRM, MRM, LRM and Narc missile beacon launchers, either base where the catalog has the launcher. Not the improved one-shot, which this book does not print, and not the Streak SRM
  // or the iNarc launcher, which the page does not name. The page speaks of the launchers without a base, and its own Clan LRM and SRM are those launchers, so the Clan rows are listed too.
  const SIZES = { lrm: [5, 10, 15, 20], mrm: [10, 20, 30, 40], srm: [2, 4, 6] } as const;
  const IDS = [
    ...Object.entries(SIZES).flatMap(([family, sizes]) => sizes.map((n) => `${family}-${String(n)}-os-is`)),
    ...(["lrm", "srm"] as const).flatMap((family) => SIZES[family].map((n) => `${family}-${String(n)}-os-clan`)),
    "narc-missile-beacon-os-is", "narc-missile-beacon-os-clan",
  ];
  it("lists each one-shot row of those launchers with page 140 (and 1 more checks, each labelled in the body)", () => {
    // lists each one-shot row of those launchers with page 140
    expect(IDS.map((id) => [id, pageOf(id)])).toEqual(IDS.map((id) => [id, 140]));
    expect(MASTER_RULES_REVISED_LIST.filter(([id]) => /-(os|ios)-(is|clan)$/.test(id)).map(([id]) => id).sort()).toEqual([...IDS].sort());
    // offers each to a record of its base under the edition, and leaves out the improved, Streak and iNarc one-shots
    for (const id of IDS) {
      const row = catalog.byId(id)!;
      expect([id, equipmentAvailable(row, under(EDITION, row.techBase), catalog)]).toEqual([id, true]);
    }
    for (const id of ["lrm-10-ios-is", "srm-4-ios-clan", "streak-srm-2-os-is", "streak-srm-4-os-clan", "improved-narc-launcher-os-is"]) {
      const row = catalog.byId(id);
      expect([id, row !== undefined && equipmentAvailable(row, under(EDITION, row.techBase), catalog)]).toEqual([id, false]);
    }
  });
});

describe("the Clan munitions feed the launchers their Inner Sphere rows do", () => {
  it("states `feeds` on each", () => {
    for (const stem of ["narc-capable", "fragmentation", "inferno", "swarm", "swarm-i", "thunder"]) {
      expect([stem, catalog.byId(`ammo-${stem}-clan`)?.feeds]).toEqual([stem, catalog.byId(`ammo-${stem}-is`)?.feeds]);
      expect(catalog.byId(`ammo-${stem}-is`)?.feeds).toBeDefined();
    }
  });
});

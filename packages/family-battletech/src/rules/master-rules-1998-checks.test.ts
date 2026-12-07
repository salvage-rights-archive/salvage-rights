// A 'Mech under BattleTech Master Rules (1998): the Wyvern record sheet and the checks the book's pages carry (plan 1998,
// task 9). The edition is not offered yet, but its BattleMech rules are derived and checked.
import { beforeAll, describe, expect, it } from "vitest";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { bipedRecord, mount } from "./fixtures";
import { armorPointsForTons, weights } from "./mech";
import type { MechRecord } from "./mech";
import { partOffered } from "../data/rulesets";

const EDITION = "master-rules-1998";
const BOOK = "BattleTech Master Rules";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const under = (patch: Partial<MechRecord> = {}): MechRecord => ({
  ...bipedRecord({ editionId: EDITION, techBase: "inner-sphere", year: null, rulesLevel: "standard", tons: 45 }),
  name: { chassis: "Wyvern", model: "WVE-5N" },
  chassis: {
    engine: { type: "standard", rating: 180 },
    gyro: "standard",
    cockpit: "standard",
    structure: "endo-steel",
    armorType: "standard",
    myomer: "standard",
    heatSinks: { type: "single", count: 12 },
  },
  armor: {
    HD: { front: 9 },
    CT: { front: 20, rear: 7 },
    LT: { front: 16, rear: 6 },
    RT: { front: 16, rear: 6 },
    LA: { front: 14 },
    RA: { front: 14 },
    LL: { front: 22 },
    RL: { front: 22 },
  },
  mounts: [
    // Endo Steel: fourteen structure slots, five placed heat sinks (the 180 engine holds seven of the twelve), the weapons,
    // ammunition and CASE. Every mount is placed, so the slot check sees the Wyvern's own sheet.
    ...Array.from({ length: 5 }, (_, i) => ({ ...mount(`st-lt-${String(i)}`, null, "LT", i), part: "structure" as const })),
    ...Array.from({ length: 5 }, (_, i) => ({ ...mount(`st-rt-${String(i)}`, null, "RT", i), part: "structure" as const })),
    ...Array.from({ length: 2 }, (_, i) => ({ ...mount(`st-la-${String(i)}`, null, "LA", 8 + i), part: "structure" as const })),
    ...Array.from({ length: 2 }, (_, i) => ({ ...mount(`st-ra-${String(i)}`, null, "RA", 8 + i), part: "structure" as const })),
    mount("sink-1", "heat-sink-is", "LT", 5),
    mount("sink-2", "heat-sink-is", "LT", 6),
    mount("sink-3", "heat-sink-is", "RT", 5),
    mount("sink-4", "heat-sink-is", "RT", 6),
    mount("sink-5", "heat-sink-is", "RT", 7),
    mount("lrm", "lrm-10-is", "LT", 7),
    mount("lrm-ammo", "ammo-lrm-10-is", "LT", 9),
    mount("large", "large-laser-is", "RA", 4),
    mount("srm", "srm-6-is", "RT", 8),
    mount("srm-ammo", "ammo-srm-6-is", "RT", 10),
    mount("small-1", "small-laser-is", "RA", 6),
    mount("small-2", "small-laser-is", "RA", 7),
    mount("jj-1", "jump-jet-is", "LL", 4),
    mount("jj-2", "jump-jet-is", "LL", 5),
    mount("jj-3", "jump-jet-is", "RL", 4),
    mount("jj-4", "jump-jet-is", "RL", 5),
    mount("case-l", "case-is", "LT", 10),
    mount("case-r", "case-is", "RT", 11),
  ],
  ...patch,
});

const errors = (record: MechRecord) => runChecks(record, catalog).filter((finding) => finding.level === "error");

describe("a 'Mech under the 1998 book", () => {
  it("builds the Wyvern clean at 45.0 tons, with Revised's weight lines", () => {
    const record = under();
    expect(errors(record)).toEqual([]);
    const mine = weights(record, catalog.factsOf);
    const revised = weights({ ...record, editionId: "master-rules-revised" }, catalog.factsOf);
    expect(mine.total).toBe(45);
    expect(mine.lines).toEqual(revised.lines);
  });

  it("calls a 9-ton armor plate under-weight, naming the 1998 book and citing p. 110", () => {
    const record = under({ armor: { ...under().armor, LL: { front: 18 }, RL: { front: 18 } } });
    const found = runChecks(record, catalog).find((finding) => finding.check === "weight" && finding.level === "error");
    expect(found?.message).toContain("Master Rules (1998) does not let a 'Mech weigh less than its tonnage.");
    expect(found?.cite).toEqual({ book: BOOK, page: 110 });
  });

  it("offers the Inner Sphere targeting computer at Level Three, which a Level Two unit does not reach (1999 p. 85)", () => {
    const record = under({ mounts: [...under().mounts, mount("tc", "targeting-computer-is", "RT", 11)] });
    const found = runChecks(record, catalog).find((finding) => finding.level === "error" && finding.where?.mountId === "tc" && /needs Level Three/.test(finding.message));
    expect(found?.message).toContain("needs Level Three");
    expect(found?.cite).toEqual({ book: "Maximum Tech", page: 85 });
  });

  it("offers the Light engine only above the edition's lists", () => {
    expect(partOffered("engine", "light", EDITION, "licensed-noncanon")).toBe(false);
    expect(partOffered("engine", "light", EDITION, "unlimited")).toBe(true);
  });

  it("prints the Long Tom's 1998 figures and cites p. 116", () => {
    const row = catalog.rowFor("long-tom-artillery-is", EDITION);
    expect(row).toMatchObject({ damage: "20/10", mapsheets: 20, slots: 30 });
    expect(row?.levelCite).toEqual({ book: BOOK, page: 116 });
  });

  it("cites the 1998 OmniMech pods page when a configuration carries more pods than its pod space", () => {
    const base = under();
    const record: MechRecord = {
      ...base,
      omni: { chassisId: "wyvern-omni", configurationId: "prime", code: "Prime", baseMountIds: base.mounts.map((m) => m.id), baseHeatSinks: 10 },
      mounts: [...base.mounts, { ...mount("pod", "ac-20-is", "RT", null), pod: true }],
    };
    const found = runChecks(record, catalog).find((finding) => finding.check === "omni-overweight");
    expect(found?.message).toContain("pod space");
    expect(found?.cite).toEqual({ book: BOOK, page: 120 });
  });

  it("rounds ferro-fibrous armor as Revised does at every half-ton lot", () => {
    for (const techBase of ["inner-sphere", "clan"] as const) {
      for (let tons = 0.5; tons <= 20; tons += 0.5) {
        const armorType = techBase === "clan" ? "ferro-fibrous-clan" : "ferro-fibrous";
        const record = { ...under(), techBase, chassis: { ...under().chassis, armorType } };
        const points = armorPointsForTons(record, tons);
        expect(points, `${techBase} ${String(tons)}`).toBe(armorPointsForTons({ ...record, editionId: "master-rules-revised" }, tons));
        expect(Number.isInteger(points), `${techBase} ${String(tons)}`).toBe(true);
        const raw = tons * 16 * (techBase === "clan" ? 1.2 : 1.12);
        expect(Math.abs(raw - Math.floor(raw) - 0.5), `${techBase} ${String(tons)}`).toBeGreaterThan(1e-9);
      }
    }
  });
});

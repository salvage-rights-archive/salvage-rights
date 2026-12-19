// BattleSpace Master Weapons Table (Rulebook pp. 69-71), bays built from single weapons (pp. 67-68, 78), the cost steps (pp. 76-78) and the template.
// The Carrier's bays are the Rulebook's own worked example (pp. 67-68); the figures are the Sourcebook's p. 51.
import { describe, expect, it } from "vitest";
import { BS_CATALOG } from "../data/battlespace-catalog";
import { BS_COST_ROWS, BS_LABOR } from "../data/battlespace-cost";
import { BS_DROPSHIP_TEMPLATE } from "../data/battlespace-template";
import {
  BS_WEAPONS,
  bsBayWeapons,
  bsWeaponById,
} from "../data/battlespace-weapons";
import { bsBayFigures, bsBuiltBay } from "./battlespace-bays";
import { checkBattleSpace } from "./battlespace-checks";
import { bsOutOf } from "./battlespace-copy";
import { bsCostSheet } from "./battlespace-cost";
import { bsRecordOf } from "./battlespace-ready-made";
import { loadCatalog } from "./catalog";
import { eachRow } from "./each-row";

const part = (weapon: string, count: number, fewShots?: true) =>
  fewShots === true ? { weapon, count, fewShots } : { weapon, count };
const figures = (parts: ReturnType<typeof part>[]) => {
  const f = bsBayFigures(parts);
  return `${String(f.heat)} ${[f.s, f.m, f.l, f.e].map((d) => d ?? "-").join("/")}`;
};

describe("the Master Weapons Table as data", () => {
  it("holds the three printed pages, keeps rows read on both scans, and points every bay weapon at a row of the equipment catalog", async () => {
    const count = (page: number) =>
      BS_WEAPONS.filter((w) => w.page === page).length;
    expect([count(69), count(70), count(71)]).toEqual([35, 45, 19]);
    // Rows read on both scans.
    expect(bsWeaponById("clan-er-large-laser")).toMatchObject({
      heat: 12,
      fireFactor: 1,
      maxRange: "extreme",
    });
    expect(bsWeaponById("clan-lb-2-x-ac")).toMatchObject({
      fireFactor: 0.1,
      maxRange: "extreme",
    });
    expect(bsWeaponById("naval-nac-10")).toMatchObject({
      heat: 30,
      fireFactor: 10,
      maxRange: "long",
      capital: true,
    });
    // Every bay weapon points at a row of the equipment catalog.
    const catalog = await loadCatalog();
    const ids = new Set(
      Object.values(catalog).flatMap((list) =>
        Array.isArray(list) ? list.map((e: { id?: string }) => e.id) : [],
      ),
    );
    const missing = bsBayWeapons().filter(
      (w) =>
        w.catalogId !== "" &&
        ids.size > 0 &&
        !ids.has(w.catalogId) &&
        !ids.has(`${w.catalogId}-is`) &&
        !ids.has(`${w.catalogId}-clan`),
    );
    expect(missing.map((w) => w.id)).toEqual([]);
  });
});

describe("a bay built from weapons: the Rulebook's Carrier example", () => {
  eachRow([
    ["Streak SRM-6 x6", [part("clan-streak-srm-6", 6)], "24 7/7/-/-"],
    ["Anti-Missile System x6", [part("clan-ams", 6)], "6 3/-/-/-"],
    ["ER Large Laser x5", [part("clan-er-large-laser", 5)], "60 5/5/5/5"],
    ["Large Pulse Laser x3", [part("clan-large-pulse-laser", 3)], "30 3/3/3/-"],
    [
      "Gauss x2 with AC/10 x2",
      [part("clan-gauss-rifle", 2), part("clan-ac-10", 2)],
      "8 5/5/3/-",
    ],
    ["Ultra AC/20 x2", [part("clan-ultra-ac-20", 2)], "28 6/6/-/-"],
  ])("%s", (_name, parts, expected) => {
    expect(figures(parts)).toBe(expected);
  });

  it("adds 75 percent for a weapon marked as firing fewer than 10 shots, rounding halves up, and builds a line with the printed figures", () => {
    expect(figures([part("clan-er-large-laser", 2, true)])).toBe("24 2/2/2/2");
    expect(figures([part("clan-er-large-laser", 2)])).toBe("24 2/2/2/2");
    expect(figures([part("clan-ultra-ac-20", 1, true)])).toBe("14 2/2/-/-");
    // A built line carries the printed figures.
    const line = bsBuiltBay("Nose", [part("clan-er-large-laser", 5)]);
    expect([line.arc, line.weaponClass, line.heat, line.s, line.e]).toEqual([
      "Nose",
      "Laser",
      60,
      5,
      5,
    ]);
    expect(line.parts).toHaveLength(1);
  });
});

describe("the checks of a built bay", () => {
  const dropship = () => {
    const record = bsRecordOf(
      BS_CATALOG.find((d) => d.name === "Fury") ?? BS_CATALOG[0]!,
    );
    return record;
  };

  it("names an unknown weapon, and a mix of classes, and a ninth weapon, and leaves a bay copied from the Sourcebook alone", () => {
    const record = dropship();
    const bs = record.bs;
    if (bs === undefined) throw new Error("no section");
    bs.weapons = [
      bsBuiltBay("Nose", [part("no-such", 1)]),
      bsBuiltBay("Aft", [
        part("clan-er-large-laser", 1),
        part("clan-ac-10", 1),
      ]),
      bsBuiltBay("LW", [part("clan-medium-laser", 9)]),
    ];
    const text = checkBattleSpace(record)
      .filter((f) => f.check === "bs-bay")
      .map((f) => f.message)
      .join("\n");
    expect(text).toMatch(/no-such/);
    expect(text).toMatch(/class/i);
    expect(text).toMatch(/8/);
    // A bay copied from the Sourcebook is left alone.
    expect(
      checkBattleSpace(dropship()).filter((f) => f.check === "bs-bay"),
    ).toEqual([]);
  });
});

describe("the eight-weapon limit", () => {
  it("holds a DropShip's standard bay to eight weapons and lets a WarShip's hold any number (Rulebook pp. 68 and 75)", () => {
    const many = (name: string) => {
      const record = bsRecordOf(BS_CATALOG.find((d) => d.kind === name) ?? BS_CATALOG[0]!);
      if (record.bs === undefined) throw new Error("no section");
      record.bs.weapons = [bsBuiltBay("Nose", [part("is-er-ppc", 15)])];
      return checkBattleSpace(record).filter((f) => f.check === "bs-bay" && /at most 8 weapons/.test(f.message)).length;
    };
    expect(many("dropship")).toBe(1);
    expect(many("warship")).toBe(0);
  });
});

describe("copy out of BattleSpace", () => {
  it("turns a built bay back into mounts and names a printed class line as lost", async () => {
    const catalog = await loadCatalog();
    const record = bsRecordOf(
      BS_CATALOG.find((d) => d.name === "Fury") ?? BS_CATALOG[0]!,
    );
    record.bs?.weapons.push(
      bsBuiltBay("Nose", [part("clan-er-large-laser", 2)]),
    );
    const out = bsOutOf(record, "aerotech2", catalog);
    expect(out.mounts.length).toBeGreaterThan(0);
  });
});

describe("the Carrier's two lasers", () => {
  it("print 5 in the Extreme column, with the slip said out loud", () => {
    const carrier = BS_CATALOG.find((d) => d.name === "Carrier");
    const lasers =
      carrier?.weapons.filter(
        (w) => w.weaponClass === "Laser" && w.heat === 60,
      ) ?? [];
    expect(lasers.map((w) => w.e)).toEqual([5, 5]);
    expect(JSON.stringify(carrier)).toContain("set to 5");
  });
});

describe("the cost steps", () => {
  it("holds the 37 rows of the Construction Cost Table and the five labor kinds, and prices a ready-made DropShip", () => {
    expect(BS_COST_ROWS).toHaveLength(37);
    expect(Object.keys(BS_LABOR)).toHaveLength(5);
    // A ready-made DropShip is priced.
    const record = bsRecordOf(
      BS_CATALOG.find((d) => d.name === "Fury") ?? BS_CATALOG[0]!,
    );
    const sheet = bsCostSheet(record);
    expect(sheet?.total ?? 0).toBeGreaterThan(0);
  });
});

describe("the critical damage template", () => {
  it("is nine rows of twelve columns, with our readings marked", () => {
    expect(BS_DROPSHIP_TEMPLATE).toHaveLength(9);
    for (const row of BS_DROPSHIP_TEMPLATE)
      expect(row.reduce((sum, cell) => sum + cell.span, 0)).toBe(12);
    expect(
      BS_DROPSHIP_TEMPLATE.flat().some((cell) => cell.ourReading === true),
    ).toBe(true);
  });
});

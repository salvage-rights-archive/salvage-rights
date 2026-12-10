// A mapping test of the aerospace Alpha Strike conversion over made-up records of every unit type (ASC pp. 91-98, 100-103, 116-133, 142-144). Nothing here is a
// real unit: the records are invented, and each expectation follows from a page rule (size band p. 92, movement code p. 93, abilities pp. 116-133, arcs pp. 101-103).
// The construction tables the conversion reads exist only for the aerospace edition (tw-tm-so); the edition gate is checked for both current editions.
import { describe, expect, it } from "vitest";
import { convertAero } from "./as-convert-aero";
import { formatSpecials } from "./as-unit";
import { locationsOf, newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();
type Kind = "aerospace-fighter" | "conventional-fighter" | "small-craft" | "dropship" | "jumpship" | "warship" | "space-station";
interface Case {
  label: string;
  kind: Kind;
  shape?: "aerodyne" | "spheroid";
  tons: number;
  thrust: number;
  code: string;
  size: number;
  mode: string;
  arcNames: string[];
  has: string[];
  hasNot: string[];
}

const SIDES = ["Nose", "Left Side", "Right Side", "Aft"];
const WINGS = ["Nose", "Left Wing", "Right Wing", "Aft"];
const CASES: Case[] = [
  { label: "aerospace fighter", kind: "aerospace-fighter", tons: 50, thrust: 6, code: "AF", size: 2, mode: "a", arcNames: [], has: ["SPC"], hasNot: ["LG", "KF", "ATMO"] },
  { label: "conventional fighter", kind: "conventional-fighter", tons: 30, thrust: 5, code: "CF", size: 1, mode: "a", arcNames: [], has: ["ATMO"], hasNot: ["SPC", "LG", "KF"] },
  { label: "aerodyne Small Craft", kind: "small-craft", shape: "aerodyne", tons: 200, thrust: 5, code: "SC", size: 1, mode: "a", arcNames: WINGS, has: ["LG", "SPC"], hasNot: ["KF"] },
  { label: "spheroid Small Craft", kind: "small-craft", shape: "spheroid", tons: 200, thrust: 5, code: "SC", size: 1, mode: "p", arcNames: SIDES, has: ["LG", "SPC"], hasNot: ["KF"] },
  { label: "aerodyne DropShip", kind: "dropship", shape: "aerodyne", tons: 3000, thrust: 4, code: "DA", size: 2, mode: "a", arcNames: WINGS, has: ["SPC"], hasNot: ["KF"] },
  { label: "spheroid DropShip", kind: "dropship", shape: "spheroid", tons: 12000, thrust: 3, code: "DS", size: 3, mode: "p", arcNames: SIDES, has: ["SPC"], hasNot: ["KF"] },
  { label: "JumpShip", kind: "jumpship", tons: 200_000, thrust: 0, code: "JS", size: 2, mode: "k", arcNames: SIDES, has: ["KF", "SPC"], hasNot: ["ATMO"] },
  { label: "WarShip", kind: "warship", tons: 600_000, thrust: 3, code: "WS", size: 2, mode: "", arcNames: ["Front", "Left", "Right", "Rear"], has: ["KF"], hasNot: ["ATMO"] },
  { label: "space station", kind: "space-station", tons: 150_000, thrust: 0, code: "SS", size: 2, mode: "k", arcNames: ["Front", "Fore-Left", "Fore-Right", "Aft-Left", "Aft-Right", "Aft"], has: ["SPC"], hasNot: ["KF", "ATMO"] },
];

function build(c: Case, editionId: string): AeroRecord {
  const base = newAeroRecord({ id: "map", unitType: c.kind, tons: c.tons, safeThrust: c.thrust, year: 3067, techBase: "inner-sphere", use: "military", ...(c.shape === undefined ? {} : { shape: c.shape }) }, editionId);
  const points = Object.fromEntries(locationsOf(base).armor.map((l) => [l, 20]));
  const large = c.kind !== "aerospace-fighter" && c.kind !== "conventional-fighter";
  return {
    ...base,
    si: large ? 20 : base.si,
    crew: large ? 60 : base.crew,
    heatSinks: { type: "double", count: 20 },
    armor: { type: "standard", tons: 1, points },
    mounts: ["m0", "m1"].map((id) => ({ id, equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" })),
  };
}

describe("every aerospace unit type converts", () => {
  for (const c of CASES) {
    it(`${c.label}: type ${c.code}, size ${String(c.size)}, movement "${c.mode}", its own abilities`, () => {
      const r = convertAero(build(c, "tw-tm-so"), catalog);
      const card = r.unit.card;
      expect(r.complete).toBe(true);
      expect(card.type).toBe(c.code);
      expect(card.size).toBe(c.size);
      expect(card.pv).toBeGreaterThan(0);
      expect(card.armor).toBeGreaterThan(0);
      if (c.mode === "") expect(card.move ?? []).toEqual([]);
      else expect(card.move?.[0]?.mode).toBe(c.mode);
      const specials = formatSpecials(card.specials ?? []).split(", ");
      for (const s of c.has) expect(specials).toContain(s);
      for (const s of c.hasNot) expect(specials).not.toContain(s);
      // A fighter has no arcs; a large unit follows its recipe (pp. 101-103).
      expect((card.arcs ?? []).map((a) => a.name)).toEqual(c.arcNames);
    });
  }
});

describe("the edition gate", () => {
  it("neither current edition is refused, whatever the unit type", () => {
    for (const editionId of ["tw-tm-so", "total-warfare", "bcr-tm"]) {
      for (const c of CASES) expect(convertAero(build(c, editionId), catalog).findings.map((f) => f.code), `${c.label} ${editionId}`).not.toContain("edition");
    }
  });

  it("both current editions read the tw-tm-so construction figures: the same card, structure and Point Value", () => {
    for (const c of CASES) {
      const base = convertAero(build(c, "tw-tm-so"), catalog).unit.card;
      for (const editionId of ["total-warfare", "bcr-tm"]) {
        const r = convertAero({ ...build(c, "tw-tm-so"), editionId }, catalog);
        expect(r.complete, `${c.label} ${editionId}`).toBe(true);
        expect(r.unit.card.structure, `${c.label} ${editionId}`).toBe(base.structure);
        expect(r.unit.card.pv, `${c.label} ${editionId}`).toBe(base.pv);
        expect(r.unit.card, `${c.label} ${editionId}`).toEqual(base);
      }
    }
  });

  it("an older edition is refused with the edition finding and no card", () => {
    for (const c of CASES) {
      const r = convertAero(build(c, "aerotech2"), catalog);
      expect(r.findings.some((f) => f.code === "edition"), c.label).toBe(true);
      expect(r.complete).toBe(false);
    }
  });
});

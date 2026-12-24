// The names of a craft's sides when it goes from one edition to another: the two AeroTech 2 books and today's do not name a small craft's the same.
import { describe, expect, it } from "vitest";
import { locationsOf, newAeroRecord } from "./aero";
import type { AeroRecord } from "./aero";
import { copyAeroToEdition, sidesUnder } from "./aero-copy";
import { loadCatalog } from "./catalog";

const catalog = await loadCatalog();
const mount = (id: string, arc: string, aft?: true) => ({ id, equipmentId: "medium-laser-is", name: "Medium Laser", arc, ...(aft ? { aft } : {}) });
const craft = (): AeroRecord => ({
  ...newAeroRecord({ chassis: "Testball", unitType: "small-craft", shape: "spheroid", tons: 200, safeThrust: 4 }, "aerotech2-revised"),
  armor: { type: "standard", tons: 10, points: { NO: 40, LW: 31, RW: 30, AF: 20 } },
  mounts: [mount("a", "NO"), mount("b", "LW"), mount("c", "RW", true), mount("d", "FU")],
});

describe("a craft's sides under another edition", () => {
  it("move from wings to sides and back", () => {
    const { record } = copyAeroToEdition(craft(), "tw-tm-so", catalog);
    expect(record.armor.points).toEqual({ NO: 40, LS: 31, RS: 30, AF: 20 });
    expect(record.mounts.map((m) => [m.arc, m.aft])).toEqual([["NO", undefined], ["FL", undefined], ["AR", undefined], ["FU", undefined]]);
    expect(Object.keys(record.armor.points).every((place) => locationsOf(record).armor.includes(place))).toBe(true);
    const back = sidesUnder(record, "aerotech2-revised");
    expect(back).toEqual({ armor: craft().armor, mounts: craft().mounts });
  });

  it("stay where both editions name them the same", () => {
    const dropship = { ...craft(), unitType: "dropship" as const, armor: { type: "standard", tons: 10, points: { NO: 40, LS: 31, RS: 30, AF: 20 } }, mounts: [mount("a", "FL"), mount("b", "AR")] };
    expect(sidesUnder(dropship, "tw-tm-so")).toEqual({ armor: dropship.armor, mounts: dropship.mounts });
  });
});

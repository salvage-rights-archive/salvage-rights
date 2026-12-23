// Heavy Metal Lite's ProtoMech files (.hml), read from made-up files.
import { describe, expect, it } from "vitest";
import { builderKind, fromBuilderFile } from ".";
import { loadCatalog } from "../catalog";
import { hmlFile } from "./fixtures";
import { fromHmlFile, readHml } from "./hml";

const catalog = await loadCatalog();
const read = (data: Uint8Array) => fromHmlFile(data, catalog, "total-warfare", "2026-12-23T00:00:00.000Z", () => "x");
const opened = (data: Uint8Array) => {
  const result = read(data);
  if (!result.ok) throw new Error(result.message);
  return result;
};

describe("Heavy Metal Lite files", () => {
  it("reads a ProtoMech: its frame, armor, weapons and write-up", () => {
    expect(builderKind(hmlFile())).toBe("hml");
    expect(readHml(hmlFile())).toMatchObject({ tons: 5, chassis: "Test Proto", model: "TP-1", walk: 5, jump: 4, heatSinks: 2, armor: [2, 7, 1, 1, 4, 3] });
    const { record, notes } = opened(hmlFile());
    expect(record).toMatchObject({ name: { chassis: "Test Proto", model: "TP-1" }, tons: 5, heatSinks: 2, notes: { overview: "Fast and small.", source: "Imported from a Heavy Metal Lite ProtoMech file (.hml).\nMade up for a test." } });
    expect(record.mounts.filter((m) => m.equipmentId === null)).toEqual([]);
    expect(record.mounts.map((m) => m.name).join(", ")).toBe("LRM 3, SRM 2");
    expect(notes[0]).toContain("Heavy Metal Lite");
    expect(notes.join(" ")).not.toContain("equipment table");
  });

  it("keeps a weapon number it does not know, and says so", () => {
    const { notes } = opened(hmlFile({ weapons: [[0, 0], [990, 0], [0, 0], [0, 0], [0, 0]] }));
    expect(notes.join(" ")).toContain("an item we could not identify, number 990 in Heavy Metal Lite");
  });

  it("never throws on a cut file, and the 'Mech import says what it holds", () => {
    const whole = hmlFile();
    for (let n = 24; n < whole.length; n += 3) expect(read(whole.slice(0, n))).toMatchObject({ ok: false, message: expect.stringContaining("may be damaged") as string });
    expect(fromBuilderFile(whole, catalog, "total-warfare", "2026-12-23T00:00:00.000Z", () => "x")).toMatchObject({ ok: false, message: expect.stringContaining("It holds a ProtoMech, not a 'Mech") as string });
  });
});

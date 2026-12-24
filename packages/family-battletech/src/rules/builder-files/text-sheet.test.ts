// 'Mech sheets typed as text. The designs here are made up for the test, in the layouts the old programs and pages used.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { weights } from "../mech";
import { builderKind, fromBuilderFile } from "./index";
import { loadOf, sheetLines, sheetName, sheetNames, sheetsIn } from "./text-sheet";

const catalog = await loadCatalog();
let id = 0;
function opened(text: string) {
  const result = fromBuilderFile(new TextEncoder().encode(text), catalog, "total-warfare", "2026-12-24T00:00:00.000Z", () => `id-${String(++id)}`);
  if (!result?.ok) throw new Error(result ? result.message : "not read");
  const { record, notes } = result;
  return { record, said: notes.join(" "), mounts: record.mounts.map((m) => `${m.name} ${String(m.location)}${m.rear ? " rear" : ""}`), tons: weights(record, catalog.factsOf).total };
}

/** The readouts' own layout, as typed by hand. */
const BOOK = `TST-1A Testbed
Overview:
A machine that only lives in this test.

Type: Testbed TST-1A
Technology Base: Inner Sphere
Tonnage: 50 tons

Equipment                                Mass
Internal Structure:                      5
Engine:              200                 8.5
   Walking MP:       4
   Running MP:       6
   Jumping MP:       0
Heat Sinks:          12                  2
Gyro:                                    2
Cockpit:                                 3
Armor Factor:        128                 8
                  Internal    Armor
                  Structure   Value
Head              3           8
Center Torso      16          20
Center Torso (rear)           6
R/L Torso         12          16/15
R/L Torso (rear)              5
R/L Arm           8           12
R/L Leg           12          14/15

Weapons and Ammo     Location   Critical   Tonnage
PPC                  RA         3          7
LRM-10               LT         2          5
Ammo (LRM) 24        LT         2          2
Medium Laser         LA         1          1
Medium Laser (R)     CT         1          1
Medium Laser         HD         1          1
Machine Gun          RT         1          .5
Ammo (MG) 200        RT         1          1
CASE                 RT         1          .5
Heat Sink            RT         1          1

Designer: nobody
`;

/** Heavy Metal Pro's printout. */
const HMP = `Type/Model: Testbed TST-2B
Tech: Inner Sphere / 3055
Config: Biped BattleMech
Mass: 50 tons

Equipment:                              Crits    Mass
Int. Struct.: 83 pts Endo Steel          14      2.50
(Endo Steel Loc: 2 LA, 1 RA, 5 LT, 3 RT,
 2 LL, 1 RL)
Engine: 250 XL Fusion                    12      6.50
   Walking MP: 5
   Running MP: 8
   Jumping MP: 3
Heat Sinks: 12 Double [24]                6      2.00
(Heat Sink Loc: 1 LA, 1 RA)
Gyro:                                     4      3.00
Cockpit, Life Supt., Sensors:             5      3.00
Actuators: L: Sh+UA+LA   R: Sh+UA        12       .00
Armor Factor: 152 pts Standard            0      9.50
                       Internal   Armor
                       Structure  Value
Head:                      3        9
Center Torso:             16       22
Center Torso (Rear):                7
L/R Side Torso:           12     18/17
L/R Side Torso (Rear):             5/5
L/R Arm:                   8     14/14
L/R Leg:                  12     20/21

Weapons and Equipment      Loc  Heat  Ammo   Crits    Mass
--------------------------------------------------------
1 LRM 15                   RT     5    16      5      9.00
   (Ammo Locations: 1 LT, 1 RT)
2 Medium Lasers            LA     6            2      2.00
1 ER PPC                   RA    15            3      7.00
CASE Equipment:            RT                  1       .50
3 Standard Jump Jets:                          3      1.50
   (Jump Jet Loc: 1 CT, 1 LL, 1 RL)
--------------------------------------------------------
TOTALS:                          26           71     47.00
`;

describe("a 'Mech sheet typed as text", () => {
  it("reads the readouts' layout: name, armor by side, weapons, loads and sinks", () => {
    const { record, said, mounts } = opened(BOOK);
    expect(record.name).toMatchObject({ chassis: "Testbed", model: "TST-1A" });
    expect(record).toMatchObject({ tons: 50, techBase: "inner-sphere", chassis: { engine: { type: "standard", rating: 200 }, heatSinks: { type: "single", count: 12 } } });
    // "R/L" puts the right side first.
    expect(record.armor).toMatchObject({ HD: { front: 8 }, CT: { front: 20, rear: 6 }, RT: { front: 16, rear: 5 }, LT: { front: 15, rear: 5 }, RL: { front: 14 }, LL: { front: 15 } });
    expect(mounts).toEqual(expect.arrayContaining(["PPC RA", "LRM 10 LT", "Medium Laser LA", "Medium Laser CT rear", "Medium Laser HD", "Machine Gun RT", "Machine Gun Ammo RT", "CASE RT"]));
    expect(mounts.filter((m) => m === "LRM 10 Ammo LT")).toHaveLength(2);
    expect(JSON.stringify(record.notes)).toContain("only lives in this test");
    expect(said).toMatch(/sheet typed as text/);
    expect(said).not.toMatch(/could not read|do not know|does not fit|not in our equipment/);
  });

  it("reads Heavy Metal Pro's printout, with its lines of locations", () => {
    const { record, said, mounts } = opened(HMP);
    expect(record).toMatchObject({ tons: 50, year: 3055, chassis: { engine: { type: "xl", rating: 250 }, heatSinks: { type: "double", count: 12 }, structure: "endo-steel" } });
    expect(record.armor).toMatchObject({ LT: { front: 18, rear: 5 }, RT: { front: 17 }, LL: { front: 20 }, RL: { front: 21 } });
    expect(mounts).toEqual(expect.arrayContaining(["LRM 15 RT", "LRM 15 Ammo LT", "LRM 15 Ammo RT", "ER PPC RA", "Jump Jet CT", "Jump Jet LL", "Jump Jet RL", "CASE RT"]));
    expect(mounts.filter((m) => m === "Medium Laser LA")).toHaveLength(2);
    expect(said).not.toMatch(/does not say where|could not read|no free slot/);
  });

  it("reads a saved web page that gives every table cell a line of its own", () => {
    const page = `<html><head><title>x</title></head><body><table>${BOOK.split("\n")
      .map((line) => `<tr>${line.trim().split(/\s{2,}/).map((cell) => `<td>\n${cell}\n</td>`).join("\n")}</tr>`)
      .join("\n")}</table></body></html>`;
    const [typed, saved] = [opened(BOOK), opened(page)];
    expect(saved.record.armor).toEqual(typed.record.armor);
    expect(saved.mounts).toEqual(typed.mounts);
  });

  it("reads \"front/rear\" armor and heat points of a Clan design, and says what it had to choose", () => {
    const { record, said } = opened(`Type: Clan Tester
Tonnage: 50.00
Internal Structure: Endo Steel 2.50
Engine: 250XL 6.50
Walking MP's: 5
Running MP's: 8
Jumping MP's: 2 1.00
Heat Sinks: 12 2.00
Heat Points: 24
Armor Factor: 100 6.50
Head: 3 9
Center Torso: 16 20/6
Lt./Rt. Torso: 12 14/4
Lt./Rt. Arm: 8 10
Lt./Rt. Leg: 12 14
Weapons and Ammo:
Type Loc. Critical
ER PPC RA 2 6.00
Zorch Beam LA 2 3.00
`);
    expect(record).toMatchObject({ techBase: "clan", name: { chassis: "Tester" }, chassis: { heatSinks: { type: "double-clan" } } });
    expect(record.armor).toMatchObject({ LT: { front: 14, rear: 4 }, RT: { front: 14, rear: 4 }, CT: { front: 20, rear: 6 } });
    expect(said).toMatch(/does not say where the jump jets are/);
    expect(said).toMatch(/We do not know Zorch Beam/);
  });

  it("tells a sheet from other text, and says when a text holds more than one", () => {
    expect(builderKind(new TextEncoder().encode(BOOK))).toBe("sheet");
    expect(builderKind(new TextEncoder().encode("chassis:Atlas\nmodel:AS7-D\nmass:100\nWeapons:2\n"))).toBeUndefined();
    expect(sheetsIn("The internal structure of this story has weapons and ammo.")).toBe(0);
    expect(sheetsIn(`${BOOK}\n${HMP}`)).toBe(2);
    expect(opened(`${BOOK}\n${HMP}`).said).toMatch(/holds 2 designs/);
  });

  it.each([
    ["Atlas AS7-D", "Atlas", "AS7-D"],
    ["AS7-D Atlas", "Atlas", "AS7-D"],
    ["Archer - 2KM", "Archer", "2KM"],
    ["Fire Moth", "Fire Moth", ""],
  ])("splits the name %s", (text, chassis, model) => {
    expect(sheetName(text)).toEqual({ chassis, model });
  });

  it.each([
    ["@SRM-6 (30)", "SRM-6", 30],
    ["Ammo (LRM-15) 16", "LRM-15", 16],
    ["Ammo (LRM) 24", "LRM", 24],
    ["SRM 6 Ammo", "SRM 6", undefined],
    ["Ammo Ultra AC/20", "Ultra AC/20", undefined],
    ["Medium Laser", undefined, undefined],
  ])("knows what %s feeds", (text, feeds, shots) => {
    expect(loadOf(text)?.feeds).toBe(feeds);
    expect(loadOf(text)?.shots).toBe(shots);
  });

  it("spells the pages' names our way and joins a table's cells", () => {
    expect(sheetNames("Med. Lasers")).toContain("Medium Laser");
    expect(sheetNames("LB 10-X Autocannon")).toContain("LB 10-X AC");
    expect(sheetLines("Engine:\n|\n195\n|\n8.0\nMedium Laser\n|\nRA\n|\n1\n|\n1.0")).toEqual(["Engine: 195 8.0", "Medium Laser RA 1 1.0"]);
  });
});

// 'Mech sheets typed as text. The designs here are made up for the test, in the layouts the old programs and pages used.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { runChecks } from "../checks";
import { weights } from "../mech";
import { importOmniSet } from "../mordel";
import { resolveConfiguration } from "../omni";
import { builderKind, fromBuilderFile } from "./index";
import { loadOf, sheetLayouts, sheetLines, sheetName, sheetNames, sheetsIn } from "./text-sheet";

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

  it("reads a page of Word, whose source breaks its lines inside a row", () => {
    // Each line of the sheet as a paragraph, with every space after a word turned into a break of the source.
    const page = `<html><body>${BOOK.split("\n").map((line) => `<p class="MsoPlainText"><span>${line.trim().replace(/ +/g, "\n")}</span></p>`).join("\n")}</body></html>`;
    const { record, mounts, tons } = opened(page);
    const plain = opened(BOOK);
    expect([record.name, tons, mounts]).toEqual([plain.record.name, plain.tons, plain.mounts]);
  });

  const DESIGNER = (tech: string, rows: string) => `Type: AOS-1 Tester
Technology Base: ${tech}
Tonnage: 55
Equipment Mass
Internal Structure: ES 3.0
Engine: 275 XL 8.0
Walking MP: 5
Running MP: 8
Jumping MP: 0
Heat Sinks: 10 [20] 0.0
Gyro: 3.0
Cockpit: 3.0
Armor Factor: 173 FF 9.0
Internal Armor
Head: 3 9
Center Torso: 18 24
Center Torso (Rear): 8
R/L Torso: 13 18
R/L Torso (Rear): 6
R/L Arm: 9 18
R/L Leg: 13 24
Weapons and Ammo Location Critical Heat Mass
${rows}`;

  it("takes BattleMech Designer's star for an item of the other tech base", () => {
    const { record, mounts } = opened(DESIGNER("Clan Custom", "MRM-20 * LT 3 6 7.0\n@MRM-20 (24) * LT 2 0 2.0\nER Large Laser LA 1 12 4.0"));
    expect(record.techBase).toBe("mixed");
    expect(record.chassis.structure).toMatch(/clan/i);
    expect(JSON.stringify(mounts)).toContain("MRM 20 Ammo");
    expect(opened(DESIGNER("Clan Custom", "ER Large Laser LA 1 12 4.0")).record.techBase).toBe("clan");
  });

  it("knows a four-legged 'Mech by the codes of its legs", () => {
    const { record } = opened(DESIGNER("Clan Custom", "3 MASC LT 3 0 3.0\nER Large Laser LT 1 12 4.0\nJump Jet(s) RRL 1 0 0.5\nJump Jet(s) LRL 1 0 0.5\nJump Jet(s) LFL 1 0 0.5\nJump Jet(s) RFL 1 0 0.5"));
    expect(record.configuration).toMatch(/quad/i);
    expect(record.mounts.filter((mount) => mount.name === "Jump Jet")).toHaveLength(4);
    // The number before MASC is its size.
    expect(record.mounts.filter((mount) => mount.name === "MASC")).toHaveLength(1);
  });

  it("reads a page of BattleMech Designer: an empty overview, a name of one word, and its ES and FF marks", () => {
    const page = (type: string) => `<HTML><BODY><DL><DT><STRONG>Overview:</STRONG></DT>
<DIR><PRE>
</PRE></DIR>
<DT><STRONG>Type:</STRONG> ${type}</DT>
<DT><STRONG>Technology Base:</STRONG> Clan Custom</DT>
<DT><STRONG>Tonnage:</STRONG> 30</DT></DL>
<TABLE><TR><TD>Equipment</TD><TD>Mass</TD></TR>
<TR><TD>Internal Structure:</TD><TD>ES</TD><TD>1.5</TD></TR>
<TR><TD>Engine:</TD><TD>300 XL</TD><TD>9.5</TD></TR>
<TR><TD>Walking MP:</TD><TD>10</TD></TR><TR><TD>Running MP:</TD><TD>15</TD></TR><TR><TD>Jumping MP:</TD><TD>0</TD></TR>
<TR><TD>Heat Sinks:</TD><TD>10 [20]</TD><TD>0.0</TD></TR>
<TR><TD>Gyro:</TD><TD>3.0</TD></TR><TR><TD>Cockpit:</TD><TD>3.0</TD></TR>
<TR><TD>Armor Factor:</TD><TD>96 FF</TD><TD>5.0</TD></TR>
<TR><TD>Head:</TD><TD>3</TD><TD>9</TD></TR>
<TR><TD>Center Torso:</TD><TD>10</TD><TD>14</TD></TR><TR><TD>Center Torso (Rear):</TD><TD>5</TD></TR>
<TR><TD>R/L Torso:</TD><TD>7</TD><TD>9</TD></TR><TR><TD>R/L Torso (Rear):</TD><TD>3</TD></TR>
<TR><TD>R/L Arm:</TD><TD>5</TD><TD>9</TD></TR><TR><TD>R/L Leg:</TD><TD>7</TD><TD>13</TD></TR>
<TR><TD>Weapons and Ammo</TD><TD>Location</TD><TD>Critical</TD><TD>Heat</TD><TD>Mass</TD></TR>
<TR><TD>ER Medium Laser</TD><TD>CT</TD><TD>1</TD><TD>5</TD><TD>1.0</TD></TR>
</TABLE></BODY></HTML>`;
    const { record, tons } = opened(page("Tester10b"));
    expect([record.name, record.techBase, record.chassis.structure, record.chassis.armorType, tons]).toEqual([{ chassis: "Tester10b", model: "" }, "clan", "endo-steel-clan", "ferro-fibrous-clan", 23]);
    expect(opened(page("")).record.techBase).toBe("clan");
    expect(sheetName("K90-Mad Tester")).toEqual({ chassis: "K90-Mad Tester", model: "" });
  });

  it("reads an OmniMech's page with a table for the base and one for each layout", () => {
    const page = `Overview:
Type: Tester
Technology Base: Inner Sphere Level 2 Custom
Tonnage: 40
Equipment Mass
Internal Structure: ES 2.0
Engine: 280 XL 8.0
Walking MP: 7
Running MP: 11
Jumping MP: 7
Heat Sinks: 10 [20] 0.0
Gyro: 3.0
Cockpit: 3.0
Armor Factor: 104 6.5
Head: 3 8
Center Torso: 12 10
Center Torso (Rear): 6
R/L Torso: 10 10
R/L Torso (Rear): 6
R/L Arm: 6 10
R/L Leg: 10 14
Fixed Configuration
BV : 1 Cost : 2
Weapons and Ammo Location Critical Heat Mass
Jump Jet(s) CT 1 0 0.5
Jump Jet(s) LL 1 0 0.5
Jump Jet(s) LL 1 0 0.5
Jump Jet(s) RL 1 0 0.5
Jump Jet(s) RL 1 0 0.5
Jump Jet(s) LT 1 0 0.5
Jump Jet(s) RT 1 0 0.5
Primary Configuration
BV : 1 Cost : 2
Weapons and Ammo Location Critical Heat Mass
Large Pulse Laser LA 2 10 7.0
Large Pulse Laser RA 2 10 7.0
Alternate Configuration A
BV : 1 Cost : 2
Weapons and Ammo Location Critical Heat Mass
LRM-5 RT 1 2 2.0
@Semi-Guided LRM-5 (24) LT 1 0 1.0
Dbl Heat Sink(s) LA 3 0 1.0
Dbl Heat Sink(s) RA 3 0 1.0
Dbl Heat Sink(s) LT 3 0 1.0
Dbl Heat Sink(s) RT 3 0 1.0
Medium Laser RT 1 3 1.0
Medium Laser LT 1 3 1.0
Medium Laser RA 1 3 1.0
Medium Laser LA 1 3 1.0
Medium Laser RA 1 3 1.0
Medium Laser LA 1 3 1.0
Jump Jet(s) LT 1 0 0.5`;
    expect(sheetLayouts(page)).toEqual(["Prime", "A"]);
    const result = fromBuilderFile(new TextEncoder().encode(page), catalog, "total-warfare", "2026-01-01T00:00:00.000Z", () => "x");
    if (!result?.ok || !result.omni) throw new Error("no OmniMech");
    const { base, variants } = result.omni;
    const loads = (record: typeof base) => record.mounts.map((mount) => mount.name).filter((name) => !/Endo|Sink|Jump/.test(name)).sort();
    expect([base, ...variants].map((record) => [record.name.model, weights(record, catalog.factsOf).total])).toEqual([["", 26], ["Prime", 40], ["A", 39.5]]);
    expect(loads(base)).toEqual([]);
    expect(loads(variants[1] ?? base)).toEqual([...Array<string>(6).fill("Medium Laser"), "LRM 5", "Semi-Guided LRM Ammo"].sort());
    expect(variants[1]?.mounts.find((mount) => mount.name === "Semi-Guided LRM Ammo")?.loadedAs).toBe("ammo-lrm-5-is");
    expect(result.notes.join(" ")).toContain("The design fits only without hand");
    // The base sits in the same slots in every layout, and nothing shares one.
    const { chassis } = importOmniSet(base, variants, () => `pod-${String(++id)}`);
    for (const configuration of chassis.configurations) {
      const record = resolveConfiguration(chassis, configuration.id);
      if (!record) throw new Error("no layout");
      expect(runChecks(record, catalog).filter((finding) => finding.level === "error" && /slot/.test(finding.message)).map((finding) => finding.message)).toEqual([]);
    }
    // A sheet of one design has no layouts.
    expect(sheetLayouts(page.slice(0, page.indexOf("Primary")))).toEqual([]);
  });
});

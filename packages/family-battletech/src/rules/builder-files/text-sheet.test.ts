// 'Mech sheets typed as text. The designs here are made up for the test, in the layouts the old programs and pages used.
import { describe, expect, it } from "vitest";
import { loadCatalog } from "../catalog";
import { runChecks } from "../checks";
import { weights } from "../mech";
import { importOmniSet } from "../mordel";
import { resolveConfiguration } from "../omni";
import { builderKind, fromBuilderFile } from "./index";
import { loadOf, readSheet, sheetLayouts, sheetLines, sheetName, sheetNames, sheetsIn } from "./text-sheet";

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

  it("reads every layout of an OmniMech's web page from Heavy Metal Pro", () => {
    const row = (...cells: (string | number)[]) => `<tr>${cells.map((cell) => `<td>${String(cell)}</td>`).join("\n")}</tr>`;
    const titles = row("Weapons &amp; Equipment:", "Loc", "Heat", "Ammo", "Crits", "Mass");
    const page = `<html><body><table>${[
      row("<b>Type/Model:</b>", "Testbed TST-1O"),
      row("<b>Tech:</b>", "Inner Sphere / 3060"),
      row("<b>Config:</b>", "Biped OmniMech"),
      row("<b>Mass:</b>", "50 tons"),
      row("Equipment:", "", "Crits", "Mass"),
      row("Internal Structure:", "83 pts Standard", 0, "5.00"),
      row("Engine:", "200", 6, "8.50"),
      row("Walking MP:", 4),
      row("Running MP:", 6),
      row("Jumping MP:", 0),
      row("Heat Sinks:", "11 Double [22]", 9, "1.00"),
      row("(Heat Sink Loc: 1 LA, 1 LT, 1 RT)"),
      row("Gyro:", "", 4, "2.00"),
      row("Cockpit, Life Support, Sensors:", "", 5, "3.00"),
      row("Actuators:", "L: Sh+UA, R: Sh+UA", 12, ".00"),
      row("Armor Factor:", "160 pts Standard", 0, "10.00"),
      row("Head:", 3, 9),
      row("Center Torso:", 16, 24),
      row("Center Torso (Rear):", 7),
      row("L/R Side Torso:", 12, "18/18"),
      row("L/R Side Torso (Rear):", "6/6"),
      row("L/R Arm:", 8, "16/16"),
      row("L/R Leg:", 12, "20/20"),
      titles,
      row("<b>TOTALS:</b>", "", 0, "", 36, "29.50"),
    ].join("\n")}</table><br><b>Primary Configuration</b><br><table>${[
      row("Equipment:", "", "Crits", "Mass"),
      row("Heat Sinks:", "13 Double [26]", 15, "3.00"),
      row("(Heat Sink Loc: 2 LA, 1 RA, 1\nLT, 1 RT)"),
      row("Actuators:", "L: Sh+UA, R: Sh+UA", 12, ".00"),
      titles,
      row("2 ER Medium Lasers", "RA", 10, "", 2, "2.00"),
      row("1 LRM 10", "LT", 4, 24, 4, "7.00"),
      row("(Ammo Loc: 1 LT, 1 RT)"),
      row("1 Improved C&sup3; CPU", "RT", "", "", 2, "2.50"),
      row("CASE Equipment:", "LT RT", "", "", 2, "1.00"),
      row("<b>TOTALS:</b>", "", 14, "", 60, "44.00"),
    ].join("\n")}</table><br><b>Configuration A</b><br><table>${[
      row("Equipment:", "", "Crits", "Mass"),
      row("Heat Sinks:", "11 Double [22]", 9, "1.00"),
      row("(Heat Sink Loc: 1 LA, 1 LT, 1 RT)"),
      titles,
      row("1 PPC", "RA", 10, "", 3, "7.00"),
      row("3 Standard Jump Jets:", "", 3, "1.50"),
      row("(Jump Jet Loc: 1 CT, 1 LL, 1 RL)"),
      row("<b>TOTALS:</b>", "", 10, "", 42, "38.00"),
    ].join("\n")}</table></body></html>`;
    expect(sheetLayouts(page)).toEqual(["Prime", "A"]);
    const result = fromBuilderFile(new TextEncoder().encode(page), catalog, "total-warfare", "2026-01-01T00:00:00.000Z", () => "x");
    if (!result?.ok || !result.omni) throw new Error("no OmniMech");
    const { base, variants } = result.omni;
    const loads = (record: typeof base) => record.mounts.map((mount) => `${mount.name} ${String(mount.location)}`).filter((name) => !name.startsWith("Endo Steel")).sort();
    expect([base, ...variants].map((record) => record.name.model)).toEqual(["TST-1O", "TST-1O Prime", "TST-1O A"]);
    // Three of the base's heat sinks stand in every layout's own line too; only what is over is the layout's.
    expect(loads(base).filter((name) => /Heat Sink/.test(name))).toHaveLength(3);
    expect(loads(variants[0] ?? base).filter((name) => /Heat Sink/.test(name))).toHaveLength(5);
    expect(loads(variants[0] ?? base).filter((name) => !/Heat Sink/.test(name))).toEqual(["CASE LT", "CASE RT", "ER Medium Laser RA", "ER Medium Laser RA", "Improved C3 Computer RT", "LRM 10 Ammo LT", "LRM 10 Ammo RT", "LRM 10 LT"]);
    expect(loads(variants[1] ?? base).filter((name) => !/Heat Sink/.test(name))).toEqual(["Jump Jet CT", "Jump Jet LL", "Jump Jet RL", "PPC RA"]);
    const [own, prime, a] = [base, ...variants].map((record) => weights(record, catalog.factsOf).total ?? 0);
    expect((prime ?? 0) - (own ?? 0)).toBe(14.5);
    expect((a ?? 0) - (own ?? 0)).toBe(8.5);
    expect(result.notes.join(" ")).not.toMatch(/could not read|do not know|left out/);
  });

  it("reads layouts named Alpha and Bravo under one table heading, and the base's fixed equipment", () => {
    const page = `Testbed TST-2O
Mass: 35 tons
Technology Base: - Inner Sphere - Level 2
Equipment Mass
Internal Structure: - EndoSteel 2
Engine: 210 XL 4.5
Walking MP: 6
Running MP: 9
Jumping MP: 3
Heat Sinks: 10(20) - Double
Gyro: 3
Cockpit: 3
Armor Factor: 104 6.5
Internal Armor
Structure Value
Head 3 9
Center Torso 11 15
Center Torso(rear) 4
R/L Torso 8 10
R/L Torso(rear) 4
R/L Arm 6 10
R/L Leg 8 14
Fixed Equipment Spaces Remaining
Head 1
Center Torso Jump Jet 1
Left Torso 3 XL Engine
7 Endo Steel
Double Heat Sink 0
Right Torso 3 XL Engine
7 Endo Steel 2
Left Arm Double Heat Sink 7
Right Arm 10
Left Leg Jump Jet 1
Right Leg Jump Jet 1
Primary Configuration
Weapons and Ammo Location Critical Tonnage
Large Pulse Laser LA 2 7
M. Las. RA 1 1
Battle Value: 1008
Alpha Configuration
MRM 10 LA 2 3
MRM 10 Ammo (24) H 1 1
C(3) Slave CT 1 1
Battle Value: 900
Bravo Configuration
Ultra-5 RA 5 9
Ultra-5 Ammo (20) RA 1 1
Battle Value: 950`;
    expect(sheetLayouts(page)).toEqual(["Prime", "Alpha", "Bravo"]);
    const result = fromBuilderFile(new TextEncoder().encode(page), catalog, "total-warfare", "2026-01-01T00:00:00.000Z", () => "x");
    if (!result?.ok || !result.omni) throw new Error("no OmniMech");
    const { base, variants } = result.omni;
    const loads = (record: typeof base) => record.mounts.map((mount) => `${mount.name} ${String(mount.location)}`).filter((name) => !name.startsWith("Endo Steel")).sort();
    // The free slots of each location are not its armor.
    expect([base.armor.HD?.front, base.armor.RA?.front, base.armor.LA?.front]).toEqual([9, 10, 10]);
    expect(loads(base)).toEqual(["Double Heat Sink LA", "Double Heat Sink LT", "Jump Jet CT", "Jump Jet LL", "Jump Jet RL"]);
    const own = (record: typeof base) => loads(record).filter((name) => !loads(base).includes(name));
    expect(variants.map(own)).toEqual([["Large Pulse Laser LA", "Medium Laser RA"], ["C3 Computer (Slave) CT", "MRM 10 Ammo HD", "MRM 10 LA"], ["Ultra AC/5 Ammo RA", "Ultra AC/5 RA"]]);
  });

  it("puts in the MASC that only the walking speed tells of, and counts lasers written together", () => {
    const page = `TST-3 Testbed
Mass: 20 tons
Technology Base: Inner Sphere
Internal Structure: 1.0
Engine: 100 3
Walking MP: 5[10]
Running MP: 8
Jumping MP: 0
Heat Sinks: 10 10
Gyro: 1
Cockpit: 3
Armor Factor: 48 3
Head 3 8
Center Torso 6 8
Center Torso (rear) 2
R/L Torso 5 5
R/L Torso (rear) 2
R/L Arm 3 4
R/L Leg 4 4
Weapons, Ammo, and Equipment:
-----------------------------
Weapons and Ammo Location Critical Tonnage
---------------- -------- -------- -------
M. Las(3) LT 3 3
SRM-2 (2) RT 2 2
S. Las RA 1 .5
Battle Value: 300`;
    const result = fromBuilderFile(new TextEncoder().encode(page), catalog, "total-warfare", "2026-01-01T00:00:00.000Z", () => "x");
    if (!result?.ok || !("mounts" in result.record)) throw new Error("not a 'Mech");
    const names = (result.record.mounts as { name: string }[]).map((mount) => mount.name).filter((name) => !/Sink|Endo Steel/.test(name)).sort();
    expect(names).toEqual(["MASC", "Medium Laser", "Medium Laser", "Medium Laser", "SRM 2", "SRM 2", "Small Laser"]);
    expect(result.notes.join(" ")).toContain("walking speed doubles to 10");
    // Half of what a standard structure weighs.
    expect("chassis" in result.record ? result.record.chassis.structure : "").toBe("endo-steel");
    expect(result.notes.join(" ")).not.toMatch(/could not read|do not know/);
  });

  it("knows a four-legged 'Mech by its structure, half a ton of ammunition, and myomer without a place", () => {
    const page = `LSRM-4X Testbed
Mass: 80 tons
Technology Base: - Inner Sphere - Level 2
Internal Structure: 8
Engine: 320 22.5
Walking MP: 4
Running MP: 6
Jumping MP: 0
Heat Sinks: 10(20) - Double 0
Gyro: 4
Cockpit: 3
Armor Factor: 240 15
Head 3 9
Center Torso 25 35
Center Torso(rear) 8
R/L Torso 17 26
R/L Torso(rear) 8
R/L Arm 17 30
R/L Leg 17 30
Weapons and Ammo Location Critical Tonnage
Medium Laser CT 1 1
Machine Gun RT 1 0.5
Machine Gun Ammo (1/2 ton) (100) RT 1 0.5
Triple Strength Myomer 6
Battle Value: 1400`;
    const result = fromBuilderFile(new TextEncoder().encode(page), catalog, "total-warfare", "2026-01-01T00:00:00.000Z", () => "x");
    if (!result?.ok || !("mounts" in result.record)) throw new Error("not a 'Mech");
    const record = result.record as { name: { chassis: string; model?: string }; configuration?: string; mounts: { name: string }[] };
    // A code that ends in a launcher's letters is still a code.
    expect(record.name).toMatchObject({ chassis: "Testbed", model: "LSRM-4X" });
    expect(record.configuration).toBe("quad");
    expect(record.mounts.map((mount) => mount.name)).toContain("Machine Gun Ammo (Half Ton)");
    expect(record.mounts.some((mount) => /Triple-Strength Myomer/.test(mount.name))).toBe(true);
    expect(result.notes.join(" ")).not.toMatch(/could not read|do not know/);
  });

  it("takes an OmniMech's arm actuators from its free slots, and layouts with names of their own", () => {
    const page = `HRS-9 Testbed
Mass: 100 tons
Technology Base: - Clan - Level 2
Internal Structure: 10
Engine: 300 XL 9.5
Walking MP: 3
Running MP: 5
Jumping MP: 0
Heat Sinks: 12(24) - Double 2
Gyro: 3
Cockpit: 3
Armor Factor: 307 19.5
Head 3 9
Center Torso 31 52
Center Torso(rear) 10
R/L Torso 21 32
R/L Torso(rear) 10
R/L Arm 17 34
R/L Leg 21 42
Fixed Equipment Spaces Remaining
Head 1
Center Torso 2
Left Torso 2 XL Engine 10
Right Torso 2 XL Engine 10
Left Arm 10
Right Arm 9
Left Leg 2
Right Leg 2
Death Configuration
Weapons and Ammo Location Critical Tonnage
ER Medium Laser LA 1 1
Battle Value: 1000
Famine Configuration
Weapons and Ammo Location Critical Tonnage
ER Medium Laser RA 1 1
Battle Value: 1000`;
    expect(sheetLayouts(page)).toEqual(["Death", "Famine"]);
    const mech = readSheet(page, catalog, 0);
    const parts = (loc: "LA" | "RA") => mech.slots[loc].flatMap((cell) => (cell?.kind === "fixed" ? [cell.name] : []));
    expect([parts("LA").length, parts("RA").length]).toEqual([2, 3]);
  });
});

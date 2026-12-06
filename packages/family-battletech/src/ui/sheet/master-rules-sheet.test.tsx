// The record sheet of a 'Mech built under Master Rules, Revised (BattleTech Master Rules, Revised Edition, FanPro 35000): the weapon figures as the
// edition reads them, the artillery's range in mapsheets (printed pp. 122-123), the autocannon rounds' shots (p. 133), and no rules level.
import { cleanup, render, within } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { ammoLines, ammoSlotLabels, inventoryLines, loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";

const EDITION = "master-rules-revised";
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
afterEach(cleanup);

const under = (editionId: string, ids: string[], patch: Partial<MechRecord> = {}): MechRecord =>
  bipedRecord({ editionId, techBase: "inner-sphere", year: null, rulesLevel: "standard", mounts: ids.map((id, i) => mount(`m${String(i)}`, id, "RT", null)), ...patch });
const clanUnder = (editionId: string, ids: string[]) => under(editionId, ids, { techBase: "clan" });
const line = (record: MechRecord, name: string) => inventoryLines(record, catalog).find((l) => l.name === name);

describe("the weapon lines the edition prints", () => {
  it("print the artillery as the edition reads its rows: Thumper 5/2 and Sniper 10/5, and the current edition's figures unchanged", () => {
    const record = under(EDITION, ["thumper-artillery-is", "sniper-artillery-is"]);
    expect([line(record, "Thumper Artillery")?.damage, line(record, "Sniper Artillery")?.damage]).toEqual(["5/2", "10/5"]);
    const current = under("total-warfare", ["thumper-artillery-is", "sniper-artillery-is"], { year: 3070 });
    expect([line(current, "Thumper Artillery")?.damage, line(current, "Sniper Artillery")?.damage]).toEqual(["15A", "20A"]);
  });
  it("print the Arrow IV as the book does, 20/10, with its own range in mapsheets, 5 for the Inner Sphere and 6 for the Clan", () => {
    expect([line(under(EDITION, ["arrow-iv-is"]), "Arrow IV")?.damage, line(under(EDITION, ["arrow-iv-is"]), "Arrow IV")?.mapsheets]).toEqual(["20/10", 5]);
    expect([line(clanUnder(EDITION, ["arrow-iv-clan"]), "Arrow IV")?.damage, line(clanUnder(EDITION, ["arrow-iv-clan"]), "Arrow IV")?.mapsheets]).toEqual(["20/10", 6]);
  });
  it("print the maximum range in mapsheets, from the row, where the range bands would be: Thumper 14, Sniper 12, Long Tom 20", () => {
    const record = under(EDITION, ["thumper-artillery-is", "sniper-artillery-is", "long-tom-artillery-is"]);
    for (const [name, maps] of [["Thumper Artillery", 14], ["Sniper Artillery", 12], ["Long Tom Artillery", 20]] as const) {
      const printed = line(record, name);
      expect([name, printed?.mapsheets, printed?.min, printed?.short, printed?.medium, printed?.long]).toEqual([name, maps, "", "", "", ""]);
    }
    for (const id of ["thumper-artillery-clan", "sniper-artillery-clan", "long-tom-artillery-clan", "arrow-iv-clan"]) expect(catalog.rowFor(id, EDITION)?.mapsheets, id).toBeGreaterThan(0);
    expect(line(record, "Long Tom Artillery")).toMatchObject({ heat: "20", damage: "20/10" });
  });
  it("keep the figure on the row, so a row with none prints its bands, and a current edition prints the boards its own table gives (TO:AUE p. 216) for the same rows", () => {
    expect(catalog.rowFor("long-tom-artillery-is", EDITION)?.mapsheets).toBe(20);
    // The edition keeps its own 14, 12 and 5 (pp. 122-123); the current books' table prints 21, 18 and 8 boards.
    expect(catalog.rowFor("thumper-artillery-is", EDITION)?.mapsheets).toBe(14);
    for (const [id, boards] of [["thumper-artillery-is", 21], ["sniper-artillery-is", 18], ["arrow-iv-is", 8]] as const) expect([id, catalog.rowFor(id, "total-warfare")?.mapsheets]).toEqual([id, boards]);
    const current = under("total-warfare", ["thumper-artillery-is"], { year: 3070 });
    expect(line(current, "Thumper Artillery")).toMatchObject({ min: "", short: "", medium: "", long: "", mapsheets: 21 });
    expect(line(under(EDITION, ["medium-laser-is"]), "Medium Laser")).toMatchObject({ min: "—", short: "3", medium: "6", long: "9" });
  });
});

describe("the autocannon rounds' shots (p. 133)", () => {
  /** An AC/10 (10 shots a ton) or an AC/20 (5 a ton) with one ton of a round. */
  const shots = (editionId: string, gun: string, round: string) => ammoLines(under(editionId, [gun, round], { year: editionId === EDITION ? null : 3070 }), catalog).find((l) => l.name.includes("Autocannon"))?.shots;
  it("halve the weapon's shots for armor-piercing and precision rounds, rounding down", () => {
    expect([shots(EDITION, "ac-10-is", "ammo-armor-piercing-is"), shots(EDITION, "ac-10-is", "ammo-precision-is")]).toEqual([5, 5]);
    expect([shots(EDITION, "ac-20-is", "ammo-armor-piercing-is"), shots(EDITION, "ac-20-is", "ammo-precision-is")]).toEqual([2, 2]);
    expect(shots(EDITION, "ac-2-is", "ammo-armor-piercing-is")).toBe(22);
  });
  it("print the weapon's own shots for the flechette and incendiary rounds", () => {
    expect([shots(EDITION, "ac-10-is", "ammo-flechette-is"), shots(EDITION, "ac-10-is", "ammo-incendiary-ac-is"), shots(EDITION, "ac-20-is", "ammo-flechette-is")]).toEqual([10, 10, 5]);
  });
  it("name the weapon on the sheet, and print none for a unit with no standard autocannon (an Ultra takes none, p. 133)", () => {
    const record = under(EDITION, ["ac-10-is", "ammo-armor-piercing-is"]);
    expect(ammoLines(record, catalog)).toEqual([{ name: "Armor-Piercing Autocannon Ammo", shots: 5, choices: [{ launcher: "Autocannon/10", shots: 5 }], short: "Armor-Piercing" }]);
    expect(sheetFacts(record, catalog).ammo).toBe("(Autocannon/10 Armor-Piercing) 5");
    expect([...ammoSlotLabels(record, catalog).values()]).toEqual(["Ammo (Autocannon/10 Armor-Piercing) 5"]);
    const ultra = under(EDITION, ["ultra-ac-10-is", "ammo-armor-piercing-is"]);
    expect(sheetFacts(ultra, catalog).ammo).toBe("(Armor-Piercing Autocannon)");
  });
  it("leave the current editions as they were: no shots for these rounds", () => {
    for (const edition of ["total-warfare", "bcr-tm"]) {
      const record = under(edition, ["ac-10-is", "ammo-armor-piercing-is", "ammo-precision-is", "ammo-flechette-is"], { year: 3070 });
      expect([edition, sheetFacts(record, catalog).ammo]).toEqual([edition, "(Armor-Piercing Autocannon), (Precision Autocannon), (Flechette Autocannon)"]);
    }
  });
  it("sum the bins of a round and give each launcher its own figure when two autocannon could fire it", () => {
    const record = under(EDITION, ["ac-10-is", "ac-5-is", "ammo-armor-piercing-is"]);
    expect(sheetFacts(record, catalog).ammo).toBe("(Autocannon/10 Armor-Piercing) 5 or (Autocannon/5 Armor-Piercing) 10");
  });
});

describe("the sheet drawn under the edition", () => {
  const lines = (record: MechRecord) => {
    const { container } = render(<RecordSheet record={record} catalog={catalog} />);
    return [...(container.querySelector("svg.bt-sheet")?.querySelectorAll("text") ?? [])].map((t) => t.textContent.replace(/\s+/g, " ").trim());
  };
  const record = under(EDITION, ["thumper-artillery-is", "ac-10-is", "ammo-armor-piercing-is"]);

  it("names the edition and prints its own name for the level (Plan 9: the edition has Level Two and Level Three), and the current edition still prints its level", () => {
    expect(lines(record)).toContain("Rules edition: Master Rules, Revised (FanPro 35000)");
    expect(lines(record)).toContain("Rules level: Level Two");
    cleanup();
    expect(lines(under("total-warfare", ["ac-10-is"], { year: 3070 }))).toContain("Rules level: Standard");
  });
  it("lays the sheet out with the rules level line, as a current edition's sheet is (the edition had no level line before plan 9, and its rule and inventory sat 26 units higher)", () => {
    const below = (r: MechRecord) => {
      const { container } = render(<RecordSheet record={r} catalog={catalog} />);
      const y = (start: string) => Number([...container.querySelectorAll("svg.bt-sheet text")].find((t) => t.textContent.replace(/\s+/g, " ").trim().startsWith(start))?.getAttribute("y"));
      const edition = y("Rules edition:");
      const rule = [...container.querySelectorAll("svg.bt-sheet line")].map((l) => Number(l.getAttribute("y1"))).find((v) => v > edition && v < edition + 60);
      const result = { rule: (rule ?? NaN) - edition, heading: y("Weapons & Equipment Inventory") - edition };
      cleanup();
      return result;
    };
    // The edition prints a level line now, so its sheet is laid out as a current edition's.
    expect(below(record)).toEqual({ rule: 38, heading: 68 });
    expect(below(under("total-warfare", ["ac-10-is"], { year: 3070 }))).toEqual({ rule: 38, heading: 68 });
  });
  it("prints the mapsheets in the inventory where the range bands are, and the autocannon round's shots in the ammunition", () => {
    const { container } = render(<RecordSheet record={record} catalog={catalog} />);
    const rows = [...container.querySelectorAll("svg.bt-sheet [data-line]")].map((g) => [...g.querySelectorAll("text")].map((t) => t.textContent));
    expect(rows).toContainEqual(["1", "Thumper Artillery", "RT", "6", "5/2", "Max 14 mapsheets"]);
    expect(rows).toContainEqual(["1", "Autocannon/10", "RT", "3", "10", "—", "5", "10", "15"]);
    expect([...container.querySelectorAll("svg.bt-sheet text")].map((t) => t.textContent)).toContain("Ammo: (Autocannon/10 Armor-Piercing) 5");
  });
  it("says the same in its text version: the rules level, the mapsheets across the range cells, and the same ammunition", () => {
    const { container } = render(<RecordSheet record={record} catalog={catalog} />);
    const text = within(container.querySelector<HTMLElement>(".bt-sheet-text") as HTMLElement);
    expect(text.getByText("Rules edition")).toBeTruthy();
    expect(text.getByText("Rules level")).toBeTruthy();
    const row = text.getByText("Thumper Artillery").closest("tr") as HTMLTableRowElement;
    expect([...row.cells].map((c) => [c.textContent, c.colSpan])).toEqual([["1", 1], ["Thumper Artillery", 1], ["RT", 1], ["6", 1], ["5/2", 1], ["Max 14 mapsheets", 4]]);
    expect(text.getByText("Ammo: (Autocannon/10 Armor-Piercing) 5")).toBeTruthy();
  });
});

describe("the Battle Value of a Level Three 'Mech says what the book's unit tables print (p. 6, T17)", () => {
  const hardened = (rulesLevel: "standard" | "experimental"): MechRecord => {
    const record = under(EDITION, [], { rulesLevel });
    return { ...record, chassis: { ...record.chassis, armorType: "hardened" } };
  };
  it("prints a short line beside the figure and the whole note in the text version, at Level Three only", () => {
    const { container } = render(<RecordSheet record={hardened("experimental")} catalog={catalog} />);
    const short = container.querySelector("[data-testid=sheet-bv-note]")?.textContent ?? "";
    expect(short).toMatch(/^At Level Two [\d,]+ \(the book's tables\)$/);
    const text = within(container.querySelector<HTMLElement>(".bt-sheet-text") as HTMLElement);
    expect(text.getByText("Battle Value note").nextElementSibling?.textContent).toContain("Maximum Tech, Revised, p. 6");
    cleanup();
    const low = render(<RecordSheet record={hardened("standard")} catalog={catalog} />);
    expect(low.container.querySelector("[data-testid=sheet-bv-note]")).toBeNull();
  });
});

describe("the heat data box says how a hot engine runs (Maximum Tech p. 58, T33)", () => {
  const xxl = (editionId: string): MechRecord => {
    const record = under(editionId, [], { rulesLevel: editionId === EDITION ? "experimental" : "standard" });
    return { ...record, chassis: { ...record.chassis, engine: { type: "xxl", rating: 200 } } };
  };
  it("names the edition's own second book under Master Rules (1998): Maximum Tech p. 58, never the Revised companion", () => {
    const record = xxl("master-rules-1998");
    const large = { ...record, chassis: { ...record.chassis, engine: { type: "large-xxl", rating: 450 } } };
    const note = sheetFacts(large, catalog).engineHeatNote ?? "";
    expect([note.includes("Maximum Tech, p. 58"), note.includes("Revised")]).toEqual([true, false]);
    // The engine the second book does not own keeps its own row's cite.
    expect(sheetFacts(record, catalog).engineHeatNote).toContain("Tactical Operations: Advanced Units and Equipment, p. 121");
  });

  it("prints the engine's heat note under Master Rules, Revised, on the drawing and in the text version, and leaves a current edition's sheet as it was", () => {
    const { container } = render(<RecordSheet record={xxl(EDITION)} catalog={catalog} />);
    const drawn = [...container.querySelectorAll("svg.bt-sheet text")].map((t) => t.textContent ?? "").join(" ");
    expect(drawn).toContain("2 heat standing, 4 walking, 6 running");
    const text = within(container.querySelector<HTMLElement>(".bt-sheet-text") as HTMLElement);
    expect(text.getByText("Engine heat").nextElementSibling?.textContent).toContain("6 running");
    cleanup();
    const current = render(<RecordSheet record={xxl("total-warfare")} catalog={catalog} />);
    expect([...current.container.querySelectorAll("svg.bt-sheet text")].map((t) => t.textContent ?? "").join(" ")).not.toContain("6 running");
  });
});

describe("a jump pack's Jumping MP on the sheet (p. 81, unsettled point 4 of review 9)", () => {
  // The pack gives Jumping MP by its weight against the 'Mech's, never more than the Walking MP (p. 81: a 4-ton pack is 8 MP to a 10-55 ton 'Mech, so 4 t is 8 half-tons; a 50-ton 'Mech walking 4 gets 4).
  it("prints the pack's MP beside the jets', and the Level Two sheet prints none", () => {
    const withPack = (rulesLevel: "standard" | "experimental"): MechRecord => ({ ...under(EDITION, [], { rulesLevel }), mounts: [{ ...mount("p", "jump-pack-is", "CT", 5), amount: 4 }] });
    const facts = sheetFacts(withPack("experimental"), catalog);
    expect(facts.jump).toBe("0 (4 with the jump pack)");
    expect(sheetFacts(withPack("standard"), catalog).jump).not.toContain("jump pack");
  });
});

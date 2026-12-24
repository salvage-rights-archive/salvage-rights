import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { gothicBoxMechs } from "../../data/gothic-units";
import { battleValueOf } from "../../rules/battle-value";
import { battleValue } from "../../rules/bv";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord, makeClean, mordelBiped, mordelQuad, mordelWith, mount, tripodRecord } from "../../rules/fixtures";
import { markOfficial } from "../../rules/official";
import { quirkOf } from "../../rules/quirks";
import { fromMordel } from "../../rules/mordel";
import { editRecord } from "../../rules/mech";
import type { MechRecord } from "../../rules/mech";
import RecordSheet from "./RecordSheet";
import { sheetFacts } from "./facts";
import { inventoryStep } from "./MechData";
import { MAX_SINKS_DRAWN } from "./HeatData";

afterEach(cleanup);

async function recordOf(response: unknown): Promise<MechRecord> {
  const result = fromMordel(response, await loadCatalog(), "total-warfare", "2026-01-01T00:00:00Z", () => "sheet-1");
  if (!result.ok) throw new Error(result.message);
  return result.record;
}

/** The sheet drawn, and every line of type on it. */
async function drawn(record: MechRecord) {
  const { container } = render(<RecordSheet record={record} catalog={await loadCatalog()} />);
  const svg = container.querySelector<SVGSVGElement>("svg.bt-sheet");
  if (!svg) throw new Error("no sheet");
  const lines = [...svg.querySelectorAll("text")].map((t) => t.textContent.replace(/\s+/g, " ").trim());
  return { container, svg, lines };
}

describe("The record sheet", () => {
  it("takes hardened armor's and a large shield's movement off the printed movement and says why", async () => {
    const slowed = editRecord(await recordOf(mordelBiped()), (d) => {
      d.chassis.armorType = "hardened";
      d.mounts.push({ id: "sh", equipmentId: "shield-large-is", name: "Shield, Large", techBase: "inner-sphere", location: "LA", slot: null });
    });
    const { lines } = await drawn(slowed);
    expect(lines).toEqual(expect.arrayContaining(["Walking: 3", "Running: 4", "Jumping: 0", "Hardened: Run -1; Shield: MP -1; No jump"]));
  });

  it("prints the movement, an inventory line, the ammunition, an empty slot, the heat sinks and the credit", async () => {
    const { svg, lines } = await drawn(await recordOf(mordelBiped()));
    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe("Test Walker TW-1 record sheet");
    expect(lines).toContain("BattleMech record sheet");
    expect(lines).toContain("Walking: 4");
    expect(lines).toContain("Running: 6");
    expect(lines).toContain("Jumping: 3");
    expect(lines).toContain("Rules edition: Total Warfare / TechManual");
    expect(lines).toContain("Rules level: Introductory");
    // Two Medium Lasers in two arms are two lines of one; the AC/10 is in the right torso.
    const ac = [...svg.querySelectorAll("[data-line]")].map((g) => [...g.querySelectorAll("text")].map((t) => t.textContent));
    expect(ac).toContainEqual(["1", "Autocannon/10", "RT", "3", "10", "—", "5", "10", "15"]);
    expect(ac).toContainEqual(["1", "Medium Laser", "LA", "3", "5", "—", "3", "6", "9"]);
    expect(lines).toContain("Ammo: (Autocannon/10) 10");
    expect(lines).toContain("BV2: 1,000 (mordel.net)");
    expect(lines.filter((line) => line === "Roll Again").length).toBeGreaterThan(10);
    expect(lines).toContain("Single Heat Sinks: 10 (10)");
    expect(lines).toContain("Not an official record sheet. Made with Salvage Rights, an unofficial fan project. Designed by Nobody In Particular on mordel.net.");
    expect(svg.querySelectorAll("[data-diagram]")).toHaveLength(3);
  });

  it("prints (R) after a rear-firing weapon in the critical table", async () => {
    const rear = editRecord(await recordOf(mordelBiped()), (d) => {
      const gun = d.mounts.find((m) => m.location === "RT" && m.name === "AC/10");
      if (gun) gun.rear = true;
    });
    const { svg } = await drawn(rear);
    const cells = [...svg.querySelectorAll("[data-location='RT'] [data-slot='mount']")].map((g) => g.textContent);
    expect(cells.filter((t) => t?.includes("AC/10 (R)"))).toHaveLength(7);
  });

  it("has no credit and prints the calculated Battle Value for a Mech made here", async () => {
    const record = await recordOf(mordelBiped());
    delete record.source;
    const { lines } = await drawn(record);
    const catalog = await loadCatalog();
    expect(lines).toContain(`BV2: ${battleValue(record, catalog).total.toLocaleString("en-US")} (calculated, pilot 4/5)`);
    expect(lines.some((line) => line.includes("mordel.net"))).toBe(false);
  });

  it("prints the verified line only for a record that passes, and the OFFICIAL or NOT OFFICIAL mark", async () => {
    const clean = editRecord(await recordOf(mordelBiped()), makeClean);
    const verified = (lines: string[]) => lines.filter((line) => line.startsWith("Verified Standard Rules Compliant"));
    const passing = await drawn(clean);
    expect(verified(passing.lines)).toEqual([expect.stringMatching(/^Verified Standard Rules Compliant: Salvage Rights rules check, Total Warfare \/ TechManual, \d{4}-\d{2}-\d{2}\.$/)]);
    expect(passing.lines).toContain("NOT OFFICIAL");
    const failing = await drawn(editRecord(clean, (d) => void (d.chassis.armorType = "hardened")));
    expect(verified(failing.lines)).toEqual([]);
    const official = await drawn(editRecord(clean, (d) => void markOfficial(d, "TechManual", 7)));
    expect(official.lines).toContain("OFFICIAL: TechManual, p. 7");
  });

  it("draws the three diagrams for a quad", async () => {
    const { svg, lines } = await drawn(await recordOf(mordelQuad()));
    expect(svg.querySelectorAll("[data-diagram]")).toHaveLength(3);
    expect(svg.querySelectorAll("[data-testid='mech-doll'][data-layout='quad']")).toHaveLength(3);
    expect(svg.querySelectorAll("[data-diagram='text']")).toHaveLength(0);
    expect(lines).toContain("FLL");
  });

  it("prints a tripod's critical table with the center leg and draws its three diagrams", async () => {
    const { svg, lines } = await drawn(tripodRecord());
    expect(svg.querySelector("[data-location='CL']")).not.toBeNull();
    expect(lines).toContain("Center Leg");
    expect(svg.querySelectorAll("[data-diagram]")).toHaveLength(3);
    expect(svg.querySelectorAll("[data-testid='mech-doll'][data-layout='tripod']")).toHaveLength(3);
    expect(lines).not.toContain("This sheet has no critical table for a tripod yet.");
  });

  it("lists each location's points as text in place of the diagrams for a body type with no doll", async () => {
    const record = await recordOf(mordelQuad());
    record.configuration = "octopod";
    const { svg, lines } = await drawn(record);
    expect(svg.querySelectorAll("[data-testid='mech-doll']")).toHaveLength(0);
    expect(svg.querySelectorAll("[data-diagram='text']")).toHaveLength(2);
    expect(lines).toContain("Center Torso: 20 front, 8 rear");
    expect(lines).toContain("Front Left Leg: 20");
  });

  it("draws the player's picture before Mordel's, Mordel's before nothing, and ignores any other host", async () => {
    const own = { dataUrl: "data:image/png;base64,iVBORw0KGgo=" };
    const unit = mordelBiped();
    const withPicture = async (image: string | undefined, picture?: MechRecord["picture"]) => {
      const record = await recordOf(mordelWith(unit, { image_url: image ?? null }));
      if (picture) record.picture = picture;
      const { svg } = await drawn(record);
      cleanup();
      const frame = svg.querySelector("[data-picture]");
      return [frame?.getAttribute("data-picture"), svg.querySelector("[data-picture] image")?.getAttribute("href")];
    };
    expect(await withPicture("https://mordel.net/a.png", own)).toEqual(["image", own.dataUrl]);
    expect(await withPicture("https://mordel.net/a.png")).toEqual(["image", "https://mordel.net/a.png"]);
    expect(await withPicture("https://example.com/a.png")).toEqual(["empty", undefined]);
    expect(await withPicture(undefined)).toEqual(["empty", undefined]);
  });

  it("gives the picture a text alternative: the unit's name and 'unit picture', as a role and a label and as a title", async () => {
    const record = await recordOf(mordelWith(mordelBiped(), { image_url: "https://mordel.net/a.png" }));
    const { svg } = await drawn(record);
    const image = svg.querySelector("[data-picture] image");
    expect(image?.getAttribute("role")).toBe("img");
    expect(image?.getAttribute("aria-label")).toMatch(/, unit picture$/);
    expect(image?.querySelector("title")?.textContent).toBe(image?.getAttribute("aria-label"));
  });

  it("draws a bounded number of heat sink circles however many heat sinks the record says, and still prints the count", async () => {
    const circles = async (count: number) => {
      const record = editRecord(await recordOf(mordelBiped()), (d) => void (d.chassis.heatSinks.count = count));
      const { svg, lines } = await drawn(record);
      cleanup();
      return { drawn: svg.querySelectorAll("circle").length, lines };
    };
    const huge = await circles(4_000_000_000);
    // The sheet has other circles (armor and structure pips); the heat sinks are what a count adds to a sheet with none.
    expect(huge.drawn - (await circles(0)).drawn).toBe(MAX_SINKS_DRAWN);
    expect(huge.drawn).toBe((await circles(1_000_000)).drawn);
    expect(huge.lines).toContain("Single Heat Sinks: 4000000000 (4000000000)");
  });

  it("explains the asterisk on the heat table's heading: the levels starred on the heat scale are the ones with an effect", async () => {
    const { svg, lines } = await drawn(await recordOf(mordelBiped()));
    expect(lines).toContain("Heat Level*");
    expect(lines).toContain("* The levels starred on the Heat Scale have an effect.");
    // The scale stars exactly the levels the table lists.
    const starred = [...svg.querySelectorAll("[data-heat-scale] [data-level]")].filter((g) => g.textContent.endsWith("*")).map((g) => g.getAttribute("data-level"));
    const listed = [...svg.querySelectorAll("[data-heat]")].map((g) => g.getAttribute("data-heat"));
    expect(starred.sort()).toEqual(listed.sort());
  });

  it("steps the inventory type down to hold 14 lines at its default size and up to 19 at its smallest", () => {
    const room = 391;
    expect(inventoryStep(14, room).size).toBe(23);
    expect(inventoryStep(15, room).size).toBeLessThan(23);
    expect(inventoryStep(19, room).size).toBe(20);
    expect(inventoryStep(19, room).capacity).toBeGreaterThanOrEqual(19);
    expect(inventoryStep(30, room).capacity).toBeLessThan(30);
  });
});

describe("Multi-mode launchers and special munitions on the sheet", () => {
  const mounts = (...ids: string[]) => ids.map((id, i) => ({ id: `m${String(i)}`, equipmentId: id, name: id, techBase: "inner-sphere" as const, location: "LT" as const, slot: i }));
  const factsFor = async (...ids: string[]) => sheetFacts(editRecord(await recordOf(mordelBiped()), (d) => void (d.mounts = mounts(...ids))), await loadCatalog());

  it("prints an MML as its own line and one line each for LRM and SRM with that mode's damage and ranges", async () => {
    const { inventory } = await factsFor("mml-5-is");
    expect(inventory.map((l) => [l.name, l.heat, l.damage, l.min, l.short, l.medium, l.long])).toEqual([
      ["MML 5", "3", "", "", "", "", ""],
      ["LRM", "", "1/Msl", "6", "7", "14", "21"],
      ["SRM", "", "2/Msl", "—", "3", "6", "9"],
    ]);
  });

  it("prints an ATM as its own line and one each for standard, ER and HE, and gives ER and HE ammunition the ATM's shots", async () => {
    const { inventory, ammo } = await factsFor("atm-6-clan", "ammo-er-atm-clan", "ammo-he-atm-clan");
    expect(inventory.map((l) => [l.name, l.damage, l.min, l.short, l.medium, l.long])).toEqual([
      ["ATM 6", "", "", "", "", ""],
      ["ATM", "2/Msl", "4", "5", "10", "15"],
      ["ER", "1/Msl", "4", "9", "18", "27"],
      ["HE", "3/Msl", "—", "3", "6", "9"],
    ]);
    expect(ammo).toBe("(ATM 6 ER) 10, (ATM 6 HE) 10");
  });

  it("gives a special munition its launcher's shots, and each choice when two launchers could take it", async () => {
    expect((await factsFor("lrm-15-is", "ammo-artemis-capable-is")).ammo).toBe("(LRM 15 Artemis-capable) 8");
    expect((await factsFor("srm-4-is", "srm-6-is", "ammo-inferno-is")).ammo).toBe("(SRM 4 Inferno) 25 or (SRM 6 Inferno) 15");
    expect((await factsFor("ammo-inferno-is")).ammo).toBe("(Inferno SRM)");
  });
});

describe("Printed sheet conventions", () => {
  const plus = (d: MechRecord, id: string, equipmentId: string, location: "LT" | "RA" | "LA" | "CT", slot: number | null) =>
    void d.mounts.push({ id, equipmentId, name: id, techBase: "inner-sphere", location, slot });
  // A wrapped label is one tspan a line: read its lines back as one name.
  const labelOf = (g: Element): string => {
    const label = g.querySelectorAll("text")[1];
    const lines = label ? [...label.querySelectorAll("tspan")] : [];
    return lines.length > 0 ? lines.map((line) => line.textContent).join(" ") : (label?.textContent ?? "");
  };
  const slotsOf = (svg: SVGSVGElement, code: string) => [...svg.querySelectorAll(`[data-location='${code}'] [data-slot='mount']`)].map(labelOf);

  it("wraps a slot label too long for its column onto more lines and pushes the slots under it down", async () => {
    const record = editRecord(await recordOf(mordelBiped()), (d) => {
      plus(d, "art", "ammo-artemis-capable-is", "LT", 10);
    });
    const svg = (await drawn(record)).svg;
    const rows = [...svg.querySelectorAll("[data-location='LT'] [data-slot]")];
    const wrapped = rows.findIndex((g) => (g.querySelectorAll("text")[1]?.querySelectorAll("tspan").length ?? 0) > 1);
    expect(wrapped).toBeGreaterThanOrEqual(0);
    const yOf = (g: Element | undefined) => Number(g?.querySelectorAll("text")[1]?.getAttribute("y"));
    const next = rows[wrapped + 1];
    if (next && wrapped % 6 !== 5) expect(yOf(next) - yOf(rows[wrapped])).toBeGreaterThan(24);
  });

  it("prints an ammunition slot as Ammo (LRM 10) 12 from the bin's shots, and an Artemis-capable bin with its launcher", async () => {
    const record = editRecord(await recordOf(mordelBiped()), (d) => {
      plus(d, "bin", "ammo-lrm-10-is", "LT", 6);
      plus(d, "lrm", "lrm-10-is", "LT", 8);
      plus(d, "art", "ammo-artemis-capable-is", "LT", 10);
    });
    expect(slotsOf((await drawn(record)).svg, "LT")).toEqual(expect.arrayContaining(["Ammo (LRM 10) 12", "Ammo (LRM 10 Artemis-capable) 12"]));
  });

  it("prints a hatchet damage as a number from the tonnage of the unit", async () => {
    const record = editRecord(await recordOf(mordelBiped()), (d) => {
      d.tons = 60;
      plus(d, "axe", "hatchet-is", "RA", 2);
    });
    expect(sheetFacts(record, await loadCatalog()).inventory.find((l) => l.name === "Hatchet")).toMatchObject({ location: "RA", heat: "—", damage: "12" });
  });

  it("brackets the running MP for MASC and the walking and running MP for TSM", async () => {
    const catalog = await loadCatalog();
    const withMasc = editRecord(await recordOf(mordelBiped()), (d) => plus(d, "m", "masc-is", "LT", 6));
    const masc = sheetFacts(withMasc, catalog);
    expect([masc.walk, masc.walkBest, masc.run, masc.runBest]).toEqual(["4", undefined, "6", "8"]);
    // A Supercharger alone gives what MASC does, and the two together 2.5 times the Walking MP.
    const supercharged = editRecord(await recordOf(mordelBiped()), (d) => plus(d, "s", "supercharger-is", "LT", 7));
    expect(sheetFacts(supercharged, catalog).runBest).toBe("8");
    expect(sheetFacts(editRecord(withMasc, (d) => plus(d, "s", "supercharger-is", "LT", 7)), catalog).runBest).toBe("10");
    const tsm = sheetFacts(editRecord(await recordOf(mordelBiped()), (d) => void (d.chassis.myomer = "tsm")), catalog);
    expect([tsm.walk, tsm.walkBest, tsm.run, tsm.runBest]).toEqual(["4", "5", "6", "8"]);
    expect((await drawn(withMasc)).lines).toContain("Running: 6 [8]");
  });

  it("draws three gyro hit boxes for a heavy-duty gyro and two for a standard one", async () => {
    const boxes = async (gyro: string) => {
      const { svg } = await drawn(editRecord(await recordOf(mordelBiped()), (d) => void (d.chassis.gyro = gyro)));
      cleanup();
      return svg.querySelectorAll("[data-hits='Gyro Hits'] circle").length;
    };
    expect([await boxes("heavy-duty"), await boxes("standard")]).toEqual([3, 2]);
  });

  it("shades the fixed equipment of an OmniMech and nothing else", async () => {
    const record = editRecord(await recordOf(mordelBiped()), (d) => {
      const gun = d.mounts.find((m) => m.name === "AC/10");
      d.omni = { chassisId: "o", configurationId: "a", code: "A", baseHeatSinks: 10, baseMountIds: gun ? [gun.id] : [] };
    });
    const { svg } = await drawn(record);
    expect(svg.querySelectorAll("[data-location='RT'] [data-fixed]")).toHaveLength(7);
    expect(svg.querySelectorAll("[data-location='LA'] [data-fixed]")).toHaveLength(0);
  });
});


describe("The Battle Value on a sheet carrying an older edition's item (plan 1998, task 5)", () => {
  const lrm = (ammo: string): MechRecord => bipedRecord({
    editionId: "total-warfare",
    techBase: "clan",
    year: null,
    rulesLevel: "licensed-noncanon",
    mounts: [mount("lrm", "lrm-5-clan", "RT", 0), mount("ammo", ammo, "LT", 0)],
  });
  it("prints the BV2 with the items valued by the older rule, and the older edition's BV1 beside it", async () => {
    const catalog = await loadCatalog();
    const record = lrm("ammo-swarm-i-clan");
    const facts = sheetFacts(record, catalog);
    expect(facts.battleValueDerived).toBe("Swarm-I LRM Ammo");
    expect(facts.battleValueBeside).toMatch(/^BV1 [\d,]+ \(Master Rules, Revised\)$/);
    const { lines } = await drawn(record);
    expect(lines).toContain(`BV2: ${facts.battleValue} (derived: Swarm-I LRM Ammo) (${facts.battleValueFrom})`);
    expect(lines).toContain(facts.battleValueBeside);
  });
  it("prints the BV2 alone on a record with no older item", async () => {
    const catalog = await loadCatalog();
    const facts = sheetFacts(lrm("ammo-lrm-5-clan"), catalog);
    expect(facts.battleValueDerived).toBeUndefined();
    expect(facts.battleValueBeside).toBeUndefined();
  });
});

describe("The Battle Value on the sheet under Master Rules, Revised", () => {
  it("carries the BV1 figure and label for a 'Mech, and BV2's under the current edition", async () => {
    const catalog = await loadCatalog();
    const record = await recordOf(mordelBiped());
    delete record.source;
    const old = { ...record, editionId: "master-rules-revised" };
    const facts = sheetFacts(old, catalog);
    const figure = (bv: { complete: boolean; total: number }) => `${bv.complete ? "" : "at least "}${bv.total.toLocaleString("en-US")}`;
    expect(facts.bvLabel).toBe("BV1");
    expect(facts.battleValue).toBe(figure(battleValueOf(old, catalog)));
    expect(battleValueOf(old, catalog).total).not.toBe(battleValue(old, catalog).total);
    const current = sheetFacts(record, catalog);
    expect(current.bvLabel).toBe("BV2");
    expect(current.battleValue).toBe(figure(battleValue(record, catalog)));
  });
  it("keeps a mordel.net figure off a BV1 sheet: it is BV2, so the sheet prints our BV1 and says it is calculated", async () => {
    const catalog = await loadCatalog();
    const record = await recordOf(mordelBiped());
    expect(record.source?.values.battleValue).toBe(1000);
    const old = { ...record, editionId: "master-rules-revised" };
    const facts = sheetFacts(old, catalog);
    expect(facts.bvLabel).toBe("BV1");
    expect(facts.battleValue).toBe(battleValueOf(old, catalog).total.toLocaleString("en-US"));
    expect(facts.battleValueFrom).toBe("calculated, pilot 4/5");
    const { lines } = await drawn(old);
    expect(lines).toContain(`BV1: ${battleValueOf(old, catalog).total.toLocaleString("en-US")} (calculated, pilot 4/5)`);
    expect(lines.some((line) => line.includes("BV1: 1,000"))).toBe(false);
    // Under the current edition the source's figure is still the sheet's.
    expect(sheetFacts(record, catalog).battleValue).toBe("1,000");
  });
  it("prints no Battle Value for an OmniMech base, as under the current rules", async () => {
    const catalog = await loadCatalog();
    const record = await recordOf(mordelBiped());
    delete record.source;
    const base = { ...record, editionId: "master-rules-revised", omni: { chassisId: "o", configurationId: "a", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: [] } };
    expect(sheetFacts(base, catalog).battleValue).toBe("—");
  });
});

describe("The Gothic record sheet", () => {
  const box = async (model: string) => {
    const catalog = await loadCatalog();
    const record = gothicBoxMechs(catalog).find((r) => r.name.model === model);
    if (!record) throw new Error(model);
    return { record, catalog };
  };
  const draw = (record: MechRecord, catalog: Awaited<ReturnType<typeof loadCatalog>>, dazzle = false) => {
    const { container } = render(<RecordSheet record={record} catalog={catalog} dazzle={dazzle} />);
    const svg = container.querySelector<SVGSVGElement>("svg.bt-sheet");
    if (!svg) throw new Error("no sheet");
    return { svg, lines: [...svg.querySelectorAll("text")].map((t) => t.textContent.replace(/\s+/g, " ").trim()) };
  };

  it("names the game, prints Unofficial for the FS9-HB and has no cost line", async () => {
    const { record, catalog } = await box("FS9-HB");
    const { lines } = draw(record, catalog);
    expect(lines).toContain("GOTHIC");
    expect(lines).toContain("Rules level: Unofficial");
    expect(lines.some((line) => /^BV2: [\d,]+ \(as printed on the sheet\)$/.test(line))).toBe(true);
    expect(lines.some((line) => /cost|c-bill/i.test(line))).toBe(false);
    expect(lines).toContain("Frayed");
  });

  it("prints our calculated Battle Value once a box design is changed", async () => {
    const { record, catalog } = await box("FS9-HB");
    const changed = editRecord(record, (d) => {
      d.armor.LA = { front: (d.armor.LA?.front ?? 0) + 1 };
    });
    const { lines } = draw(changed, catalog);
    expect(lines.some((line) => /^BV2: [\d,]+ \(calculated, pilot 4\/5\)$/.test(line))).toBe(true);
  });

  it("prints a Handler line on a 45-ton 'Mech and none on a 35-ton one", async () => {
    const heavy = await box("PXH-1");
    expect(draw(heavy.record, heavy.catalog).svg.querySelector("[data-box='handler']")).not.toBeNull();
    cleanup();
    const light = await box("FS9-H");
    expect(draw(light.record, light.catalog).svg.querySelector("[data-box='handler']")).toBeNull();
  });

  it("prints a Searchlight box only when the record has one", async () => {
    const { record, catalog } = await box("FS9-H");
    expect(draw(record, catalog).svg.querySelector("[data-searchlight]")).toBeNull();
    cleanup();
    const lit = editRecord(record, (d) => {
      (d as { gothic?: { searchlight: boolean } }).gothic = { searchlight: true };
    });
    expect(draw(lit, catalog).svg.querySelector("[data-searchlight]")).not.toBeNull();
  });

  it("adds Dazzle lines under each laser only when switched on", async () => {
    const { record, catalog } = await box("FS9-HB");
    const withBlazer = editRecord(record, (d) => {
      d.mounts.push({ id: "bl", equipmentId: "binary-laser-is", name: "Blazer", techBase: "inner-sphere", location: "CT", slot: null });
      d.mounts.push({ id: "sl", equipmentId: "small-laser-is", name: "Small Laser", techBase: "inner-sphere", location: "HD", slot: null });
    });
    const rows = (dazzle: boolean) => {
      const { svg } = draw(withBlazer, catalog, dazzle);
      const out = [...svg.querySelectorAll("[data-line]")].map((g) => [...g.querySelectorAll("text")].map((t) => t.textContent.replace(/\s+/g, " ").trim()));
      cleanup();
      return out;
    };
    expect(rows(false).some((r) => r.includes("Dazzle"))).toBe(false);
    const on = rows(true);
    const after = (name: string) => on[on.findIndex((r) => r.includes(name)) + 1]?.slice(0, 3);
    expect(after("Binary Laser (Blazer) Cannon")).toEqual(["Dazzle", "8", "6"]);
    expect(after("Small Laser")).toEqual(["Dazzle", "0", "1"]);
  });
});
describe("Design quirks on the record sheet", () => {
  const quirked = async () =>
    editRecord(await recordOf(mordelBiped()), (d) => {
      d.quirks = [{ id: "easy_maintain" }];
      const laser = d.mounts.find((m) => m.equipmentId === "medium-laser-is" && m.location === "LA");
      if (!laser) throw new Error("no laser");
      laser.quirks = ["imp_cooling"];
    });
  const rowsOf = (svg: SVGSVGElement) => [...svg.querySelectorAll("[data-line]")].map((g) => [...g.querySelectorAll("text")].map((t) => t.textContent));
  const inPlay = async (record: MechRecord) => render(<RecordSheet record={record} catalog={await loadCatalog()} quirksInPlay />).container;

  it("names the quirks under the subtitle, a weapon's with the weapon and its location, and says so in the text copy", async () => {
    const { lines, container } = await drawn(await quirked());
    expect(lines).toContain("Quirks: Easy to Maintain; Improved Cooling Jacket (Medium Laser, LA)");
    const term = [...container.querySelectorAll(".bt-sheet-text dt")].find((dt) => dt.textContent === "Quirks");
    expect(term?.nextElementSibling?.textContent).toBe("Easy to Maintain; Improved Cooling Jacket (Medium Laser, LA)");
  });

  it("has no quirk line on a unit without quirks, switch on or off", async () => {
    const { lines } = await drawn(await recordOf(mordelBiped()));
    expect(lines.some((line) => line.startsWith("Quirks"))).toBe(false);
    const container = await inPlay(await recordOf(mordelBiped()));
    expect(container.querySelector(".bt-quirkpage")).toBeNull();
  });

  it("leaves the heat alone and adds no page while quirks in play is off", async () => {
    const { svg, container } = await drawn(await quirked());
    expect(rowsOf(svg)).toContainEqual(["1", "Medium Laser", "LA", "3", "5", "\u2014", "3", "6", "9"]);
    expect(container.querySelector(".bt-quirkpage")).toBeNull();
    expect(container.textContent).not.toContain("adjusted for a quirk");
  });

  it("shows the adjusted heat with its key, and each effect on a page of its own, while it is on", async () => {
    const container = await inPlay(await quirked());
    const svg = container.querySelector<SVGSVGElement>("svg.bt-sheet");
    if (!svg) throw new Error("no sheet");
    expect(rowsOf(svg)).toContainEqual(["1", "Medium Laser", "LA", "2*", "5", "\u2014", "3", "6", "9"]);
    expect(rowsOf(svg)).toContainEqual(["1", "Medium Laser", "RA", "3", "5", "\u2014", "3", "6", "9"]);
    expect([...svg.querySelectorAll("text")].map((t) => t.textContent)).toContain("* adjusted for a quirk");
    const page = container.querySelector(".bt-quirkpage");
    expect(page?.textContent).toContain("Easy to Maintain");
    expect(page?.textContent).toContain(quirkOf("easy_maintain", "unit", undefined)?.effect);
    expect(page?.textContent).toContain(quirkOf("imp_cooling", "weapon", undefined)?.effect);
    expect(page?.textContent).toContain("Medium Laser, LA");
    expect(page?.textContent).toContain("BattleMech Manual p. ");
  });

  it("splits like weapons whose heat a quirk makes differ, only while it is on", async () => {
    const twin = editRecord(await quirked(), (d) => {
      d.mounts.push({ id: "second", equipmentId: "medium-laser-is", name: "Medium Laser", techBase: "inner-sphere", location: "LA", slot: null });
    });
    const { svg } = await drawn(twin);
    expect(rowsOf(svg)).toContainEqual(["2", "Medium Laser", "LA", "3", "5", "\u2014", "3", "6", "9"]);
    cleanup();
    const on = (await inPlay(twin)).querySelector<SVGSVGElement>("svg.bt-sheet");
    if (!on) throw new Error("no sheet");
    expect(rowsOf(on)).toContainEqual(["1", "Medium Laser", "LA", "2*", "5", "\u2014", "3", "6", "9"]);
    expect(rowsOf(on)).toContainEqual(["1", "Medium Laser", "LA", "3", "5", "\u2014", "3", "6", "9"]);
  });

  it("names a custom quirk by its definition and an apocryphal one by its source", async () => {
    const record = editRecord(await recordOf(mordelBiped()), (d) => {
      d.customQuirks = [{ id: "custom_lucky", name: "Lucky Paint", kind: "positive", scope: "unit", effect: "Crews swear by it." }];
      d.quirks = [{ id: "custom_lucky" }, { id: "apo_tts_sloane_220" }, { id: "from_a_file" }];
    });
    const page = (await inPlay(record)).querySelector(".bt-quirkpage");
    expect(page?.textContent).toContain("Lucky Paint");
    expect(page?.textContent).toContain("Crews swear by it.");
    expect(page?.textContent).toContain("Custom");
    expect(page?.textContent).toMatch(/Apocryphal, .+ p\. \d+/);
    expect(page?.textContent).toContain("from_a_file");
  });

  // The 'MECH DATA frame's tab starts 193 units down: type of 20 units must have its baseline at 189 or higher up.
  it("keeps the quirk lines clear of the data frame's tab, raising the subtitle to make the room", async () => {
    const subtitle = (svg: SVGSVGElement) => [...svg.querySelectorAll("text")].find((t) => t.textContent === "BattleMech record sheet")?.getAttribute("y");
    const one = (await drawn(await quirked())).svg;
    expect(subtitle(one)).toBe("148");
    expect([...one.querySelectorAll("[data-quirks] text")].map((t) => t.getAttribute("y"))).toEqual(["189"]);
    cleanup();
    const many = editRecord(await quirked(), (d) => {
      d.quirks = ["easy_maintain", "easy_pilot", "imp_com", "stable", "imp_sensors"].map((id) => ({ id }));
    });
    expect([...(await drawn(many)).svg.querySelectorAll("[data-quirks] text")].map((t) => t.getAttribute("y"))).toEqual(["167", "189"]);
    cleanup();
    expect(subtitle((await drawn(await recordOf(mordelBiped()))).svg)).toBe("170");
  });

  it("keeps all of twelve quirks on the first page, on two lines squeezed to its width", async () => {
    const ids = ["easy_maintain", "easy_pilot", "imp_com", "stable", "imp_sensors", "battle_fists_la", "cramped_cockpit", "bad_rep_is", "difficult_maintain", "poor_life_support", "prototype", "rugged_1"];
    const record = editRecord(await recordOf(mordelBiped()), (d) => {
      d.quirks = ids.map((id) => ({ id }));
    });
    const { svg } = await drawn(record);
    const block = [...svg.querySelectorAll("[data-quirks] text")];
    expect(block).toHaveLength(2);
    const said = block.map((t) => t.textContent).join(" ");
    for (const id of ids) expect(said).toContain(quirkOf(id, "unit", undefined)?.name ?? id);
    for (const line of block) expect(line.getAttribute("lengthAdjust")).toBe("spacingAndGlyphs");
  });
});

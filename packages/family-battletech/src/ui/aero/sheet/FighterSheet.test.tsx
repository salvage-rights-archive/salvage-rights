import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SHEET_PROFILES, sheetProfileFor } from "../../../data/aero-sheet";
import type { SheetProfile } from "../../../data/aero-sheet";
import { DEFAULT_AERO_EDITION } from "../../../data/aero";
import { newAeroRecord } from "../../../rules/aero";
import type { AeroRecord } from "../../../rules/aero";
import { loadCatalog } from "../../../rules/catalog";
import { aeroBattleValue, aeroCost } from "../../../rules/aero-bv";
import { MAX_SINKS_DRAWN } from "../../sheet/HeatData";
import { MAX_BUBBLES_DRAWN, MAX_SI_DRAWN } from "./Diagram";
import FighterSheet from "./FighterSheet";
import { fighterFacts, linesFor, weaponLines } from "./facts";
import { fighterOmni } from "../../../rules/aero-omni";
import { sabutaiChassis } from "../../../rules/aero-omni-fixtures";
import { BASE } from "../../../rules/omni-core";

afterEach(cleanup);
const catalog = await loadCatalog();

const POINTS = [14, 22, 22, 18, 20, 12];

/** A small built fighter on the sheet's own edition and kind. */
function fighterFor(profile: SheetProfile, extra: Partial<AeroRecord> = {}): AeroRecord {
  const record = newAeroRecord({ id: "f", chassis: "Sabre", model: "SB-27", unitType: profile.kind === "aerospace" ? "aerospace-fighter" : "conventional-fighter", tons: 50, safeThrust: 6, year: 3050 }, profile.editionId);
  record.armor.points = Object.fromEntries(profile.armor.map((loc, i) => [loc, POINTS[i] ?? 10]));
  record.heatSinks.count = 4;
  record.fuelTons = 5;
  record.mounts = [
    { id: "m1", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" },
    { id: "m2", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" },
    { id: "m3", equipmentId: "ac-5-is", name: "Autocannon/5", arc: "LW" },
  ];
  return { ...record, ...extra };
}

function drawn(record: AeroRecord, profile?: SheetProfile) {
  const { container } = render(<FighterSheet record={record} catalog={catalog} {...(profile ? { profile } : {})} />);
  const svg = container.querySelector<SVGSVGElement>("svg.bt-sheet");
  if (!svg) throw new Error("no sheet");
  const lines = [...svg.querySelectorAll("text")].map((t) => t.textContent.replace(/\s+/g, " ").trim());
  return { container, svg, lines };
}

describe("The fighter record sheets", () => {
  it("prints the unit's name, figures, armor, threshold, weapons and the mark on the sheet of each edition", () => {
    for (const profile of SHEET_PROFILES) {
      const { svg, lines } = drawn(fighterFor(profile), profile);
      expect(svg.getAttribute("aria-label"), profile.id).toBe(`Sabre SB-27 ${profile.title.toLowerCase()}`);
      expect(lines, profile.id).toEqual(expect.arrayContaining(["Sabre SB-27", "50", "6", "NOT OFFICIAL", "Autocannon/5", "Not an official record sheet. Made with Salvage Rights, an unofficial fan project."]));
      // Two Medium Lasers in the nose are one line (with a quantity, or "2 x" where the sheet has no quantity column).
      expect(lines.some((line) => line.endsWith("Medium Laser")), profile.id).toBe(true);
      // The first armor area (the nose; AeroTech (1986) starts at the cockpit): its points, and on the later sheets its threshold (a tenth, rounded up) with the points in brackets.
      const nose = svg.querySelector(`[data-area="${profile.armor[0] ?? ""}"]`);
      expect([...(nose?.querySelectorAll("text") ?? [])].map((t) => t.textContent), profile.id).toContain(profile.thresholds ? "2 (14)" : "14");
      expect(svg.querySelectorAll("[data-line]").length, profile.id).toBeGreaterThanOrEqual(2);
      // A browser refuses (and reports as an error) a text length that is not positive.
      expect([...svg.querySelectorAll("[textLength]")].every((t) => Number(t.getAttribute("textLength")) > 0), profile.id).toBe(true);
      cleanup();
    }
  });

  it("ticks VSTOL for a conventional fighter built with it, also where the edition asks no weight for the gear", () => {
    for (const profile of SHEET_PROFILES) {
      const ticked = (extra: Partial<AeroRecord>) => fighterFacts(fighterFor(profile, extra), catalog, profile).vstol === true;
      expect([profile.id, ticked({ vstol: true }), ticked({})]).toEqual([profile.id, profile.kind === "conventional", false]);
    }
  });

  it("draws eight inventory lines on an AeroTech 2 sheet, and says where the ninth is: in the text copy, never dropped silently", () => {
    const ids = ["medium-laser-is", "small-laser-is", "large-laser-is", "ac-5-is", "ac-10-is", "srm-4-is", "lrm-10-is", "machine-gun-is", "ppc-is"];
    expect(linesFor({ layout: "at2" })).toBe(8);
    expect(linesFor({ layout: "current" })).toBe(14);
    for (const profile of SHEET_PROFILES.filter((p) => p.layout === "at2" && p.kind === "aerospace")) {
      const record = fighterFor(profile, { mounts: ids.map((id, i) => ({ id: `w${String(i)}`, equipmentId: id, name: catalog.byId(id)?.name ?? id, arc: "NO" })) });
      expect(weaponLines(record, catalog), profile.id).toHaveLength(9);
      const { svg, container } = drawn(record, profile);
      const inventory = svg.querySelector("[data-inventory]");
      expect(inventory?.querySelectorAll("[data-line]").length, profile.id).toBe(8);
      expect(inventory?.textContent, profile.id).toContain("1 more line is in the text version of this sheet.");
      // The ninth line (the last in the sheet's order) is in the text copy of the sheet.
      const ninth = weaponLines(record, catalog)[8];
      expect(container.textContent, profile.id).toContain(ninth?.name ?? "no ninth line");
      cleanup();
    }
  });

  it("fills the BV and Cost fields of the AeroTech 2 Revised blank with the edition's figures", () => {
    const profile = SHEET_PROFILES.find((p) => p.id === "at2r-aerospace");
    if (!profile) throw new Error("no AeroTech 2 Revised sheet");
    const record = fighterFor(profile);
    const { svg } = drawn(record, profile);
    expect(svg.querySelector("[data-testid=sheet-bv]")?.textContent).toBe(aeroBattleValue(record, catalog)?.total.toLocaleString("en-US"));
    expect(svg.querySelector("[data-testid=sheet-cost]")?.textContent).toBe(aeroCost(record, catalog)?.total.toLocaleString("en-US"));
  });

  it("splits an attack value that changes with range across the brackets, one figure each", () => {
    const profile = SHEET_PROFILES.find((p) => p.editionId === DEFAULT_AERO_EDITION && p.kind === "aerospace");
    if (!profile) throw new Error("no current profile");
    const record = fighterFor(profile, { mounts: [{ id: "p", equipmentId: "snub-nose-ppc-is", name: "Snub-Nose PPC", arc: "NO" }, { id: "h", equipmentId: "hyper-assault-gauss-20-clan", name: "HAG/20", arc: "NO" }] });
    expect(weaponLines(record, catalog).map((l) => l.av)).toEqual([["10", "8", "", ""], ["16", "12", "12", ""]]);
  });

  it("draws one bubble for each armor point of each area", () => {
    const profile = sheetProfileFor("aerotech-1986", "aerospace-fighter");
    if (!profile) throw new Error("no AeroTech sheet");
    const { svg } = drawn(fighterFor(profile), profile);
    const counts = Object.fromEntries(profile.armor.map((loc) => [loc, svg.querySelectorAll(`[data-area-bubbles="${loc}"] circle`).length]));
    expect(counts).toEqual({ CP: 14, NO: 22, LW: 22, RW: 18, FU: 20, EN: 12 });
  });

  it("names the armor type of each area on the current sheet when armor is patchwork, and no type when it is not", () => {
    const profile = sheetProfileFor(DEFAULT_AERO_EDITION, "aerospace-fighter");
    if (!profile) throw new Error("no current sheet");
    const patched = fighterFor(profile);
    patched.armor.patchwork = { AF: "anti-penetrative-ablation" };
    const typed = (record: AeroRecord) => [...drawn(record, profile).svg.querySelectorAll('[data-area="AF"] text')].map((t) => t.textContent.trim());
    expect(typed(patched)).toContain("Anti-Penetrative Ablation");
    expect(typed(fighterFor(profile))).not.toContain("Standard");
  });

  it("carries the flagged heat scale only on the flagged sheets and our own words on AeroTech (1986)", () => {
    const sources = SHEET_PROFILES.map((profile) => {
      const { svg, container } = drawn(fighterFor(profile), profile);
      const flagged = [...svg.querySelectorAll('[data-heat-source="flagged"] [data-effect]')].map((t) => t.textContent);
      const own = [...svg.querySelectorAll('[data-heat-source="own"] [data-effect]')].map((t) => t.textContent);
      cleanup();
      void container;
      return [profile.id, flagged.includes("Ammo Explosion, avoid on 8+"), own.includes("Ammo explodes, avoid 8+")] as const;
    });
    // A conventional fighter of the current rules has no heat at all, so its sheet has neither table.
    expect(sources).toEqual([
      ["manual-1987-fighter", false, true],
      ["compendium-1990-fighter", false, true],
      ["at1-fighter", false, true],
      ["at2-fighter", true, false],
      ["at2r-aerospace", true, false],
      ["at2r-conventional", true, false],
      ["current-aerospace", true, false],
      ["current-conventional", false, false],
    ]);
  });

  it("explains the asterisk on the current blank's heat table heading, and the note sits clear of the sink circles", () => {
    const profile = SHEET_PROFILES.find((p) => p.id === "current-aerospace")!;
    const { svg, lines } = drawn(fighterFor(profile), profile);
    expect(lines).toContain("Heat Level*");
    expect(lines).toContain("* The levels starred on the Heat Scale have an effect.");
    // The scale stars exactly the levels the table lists.
    const starred = [...svg.querySelectorAll("[data-heat-scale] [data-level]")].filter((g) => g.textContent.endsWith("*")).map((g) => g.getAttribute("data-level"));
    const listed = [...svg.querySelectorAll("[data-heat]")].map((g) => g.getAttribute("data-heat"));
    expect(starred.sort()).toEqual(listed.sort());
    const note = [...svg.querySelectorAll("text")].find((t) => t.textContent.startsWith("* The levels starred"));
    const lastRow = Math.max(...[...svg.querySelectorAll("[data-heat] text")].map((t) => Number(t.getAttribute("y"))));
    const circleTop = Math.min(...[...svg.querySelectorAll("[data-sinks] circle")].map((c) => Number(c.getAttribute("cy")) - Number(c.getAttribute("r"))));
    expect(Number(note?.getAttribute("y"))).toBeGreaterThan(lastRow);
    expect(Number(note?.getAttribute("y")) + 5).toBeLessThan(circleTop);
  });

  it("shows no publisher's logo, picture or name on any sheet: our labels and the trademark line only", () => {
    for (const profile of SHEET_PROFILES) {
      const { svg, lines } = drawn(fighterFor(profile), profile);
      expect(svg.querySelectorAll("image, use").length, profile.id).toBe(0);
      const outside = lines.filter((line) => /FASA|FanPro|WizKids|WK ?Games|Catalyst|Topps|Copyright|©|permission to photocopy/i.test(line));
      // Only the trademark and non-affiliation line, which is ours and names the owners as the trademark notice requires.
      expect(outside, profile.id).toHaveLength(1);
      expect(outside[0]).toMatch(/^BattleTech, 'Mech, BattleMech, and MechWarrior are registered trademarks/);
      cleanup();
    }
  });

  it("stays quick and bounded with absurd counts of points, sinks, Structural Integrity and weapons", () => {
    const profile = sheetProfileFor("tw-tm-so", "aerospace-fighter");
    if (!profile) throw new Error("no current sheet");
    const huge = fighterFor(profile, { thrust: { safe: 5_000_000 } });
    huge.armor.points = { NO: 1e9, LW: 1e9, RW: 1e9, AF: 1e9 };
    huge.heatSinks.count = 1e9;
    huge.mounts = Array.from({ length: 5000 }, (_, i) => ({ id: `m${String(i)}`, equipmentId: "medium-laser-is", name: `Laser ${String(i)}`, arc: "NO" }));
    const started = performance.now();
    const { svg } = drawn(huge, profile);
    expect(performance.now() - started).toBeLessThan(15_000);
    for (const loc of profile.armor) expect(svg.querySelectorAll(`[data-area-bubbles="${loc}"] circle`).length).toBeLessThanOrEqual(MAX_BUBBLES_DRAWN);
    expect(svg.querySelectorAll("[data-sinks] circle").length).toBe(MAX_SINKS_DRAWN);
    expect(svg.querySelectorAll("[data-si] circle").length).toBeLessThanOrEqual(MAX_SI_DRAWN);
    expect(svg.querySelectorAll("[data-inventory] [data-line]").length).toBeLessThanOrEqual(14);
    // The printed figure keeps the true count.
    expect([...svg.querySelectorAll('[data-area="NO"] text')].map((t) => t.textContent)).toContain("100000000 (1000000000)");
  }, 30_000);

  it("puts an OmniFighter base's pod space inside the data block, below the tech base line and above the inventory, and nothing under the SALVAGE RIGHTS mark", () => {
    for (const edition of ["tw-tm-so", "aerotech2", "aerotech2-revised"]) {
      const base = fighterOmni.resolve(sabutaiChassis(catalog, () => "prime", edition), BASE);
      if (!base) throw new Error("no base");
      const { svg } = drawn(base);
      // Nothing is printed at the head beside the edition line any more: lines under the mark read as part of it.
      expect(svg.querySelectorAll("[data-omni]"), edition).toHaveLength(0);
      const lines = [...svg.querySelectorAll<SVGTextElement>("[data-podspace] text")];
      expect(lines.map((t) => t.textContent), edition).toEqual(["Pod space: 44.5 tons", "Open weapon slots: Nose 5, Left Wing 4, Right Wing 4, Aft 5"]);
      const frame = [...svg.querySelectorAll("rect")].find((rect) => rect.getAttribute("rx") === "20" && /FIGHTER DATA|VESSEL DATA/.test(rect.nextElementSibling?.textContent ?? ""));
      if (!frame) throw new Error("no data block");
      const top = Number(frame.getAttribute("y"));
      const bottom = top + Number(frame.getAttribute("height"));
      const tech = [...svg.querySelectorAll<SVGTextElement>("text")].find((t) => t.textContent === "Tech base:");
      const inventory = svg.querySelector<SVGTextElement>("[data-inventory] > text");
      if (!tech || !inventory) throw new Error("no tech base line or inventory");
      let last = Number(tech.getAttribute("y")) + 6; // ink below the tech base baseline
      for (const line of lines) {
        const y = Number(line.getAttribute("y"));
        // A 20-unit line's ink runs about 16 above its baseline and 5 below: it sits under the tech base line and clear of the line before it.
        expect(y - 16, `${edition} ${line.textContent ?? ""}`).toBeGreaterThanOrEqual(last);
        last = y + 5;
        expect(last, edition).toBeLessThan(bottom);
      }
      // The inventory title (24 units, ink about 19 above its baseline) starts below the last pod space line, inside the same block.
      expect(Number(inventory.getAttribute("y")) - 19, edition).toBeGreaterThanOrEqual(last);
      expect(Number(inventory.getAttribute("y")), edition).toBeLessThan(bottom);
      cleanup();
    }
  });

  it("keeps the shaded-lines legend of a configuration at the head, clear of SALVAGE RIGHTS above and the frames below", () => {
    const prime = fighterOmni.resolve(sabutaiChassis(catalog, () => "prime", "tw-tm-so"), "prime");
    if (!prime) throw new Error("no Prime");
    const withFixed = fighterOmni.resolve({ ...sabutaiChassis(catalog, () => "prime", "tw-tm-so"), base: { ...sabutaiChassis(catalog, () => "prime", "tw-tm-so").base, mounts: [{ id: "fx", equipmentId: "er-small-laser-clan", name: "ER Small Laser", arc: "NO" }] } }, "prime");
    if (!withFixed) throw new Error("no Prime with a fixed item");
    const { svg } = drawn(withFixed);
    const legends = [...svg.querySelectorAll<SVGTextElement>("[data-omni]")];
    expect(legends.length).toBeGreaterThan(0);
    // SALVAGE RIGHTS sits on the baseline 170 and the blocks begin at 220 (a frame's title tab a little above): a 19-unit line's ink runs about 15 above its baseline and 4 below.
    for (const line of legends) {
      const y = Number(line.getAttribute("y"));
      expect(y - 15, line.textContent ?? "").toBeGreaterThanOrEqual(177);
      expect(y + 4, line.textContent ?? "").toBeLessThanOrEqual(216);
    }
  });

  it("keeps the ammunition line of the AeroTech 2 sheets above the heat sink line that follows the inventory", () => {
    for (const edition of ["aerotech2", "aerotech2-revised"]) {
      const prime = fighterOmni.resolve(sabutaiChassis(catalog, () => "prime", edition), "prime");
      if (!prime) throw new Error("no Prime");
      const { svg } = drawn(prime);
      const inventory = [...svg.querySelectorAll<SVGTextElement>("[data-inventory] > text")];
      const ammoLabel = inventory.find((t) => t.textContent.trim() === "Ammo:");
      const sinks = svg.querySelector<SVGTextElement>("[data-sinks-strip] text");
      if (!ammoLabel || !sinks) throw new Error("no ammunition or heat sink line");
      // The heat sink line is 23 units high: its ink starts about 23 above its baseline; the ammunition line's ink ends about 5 below its own.
      expect(Number(ammoLabel.getAttribute("y")) + 5, edition).toBeLessThan(Number(sinks.getAttribute("y")) - 23);
      cleanup();
    }
  });
  it("prints the unit's note (its designer and source) in a NOTES box on every sheet, inside the box and clear of every other block", () => {
    const note = "Designed by Lonely Coyote. From the Solaris7 armory. Built under AeroTech 2, Revised. Source: https://web.archive.org/web/20040101000000/http://www.solaris7.com/TRO/Fighters/ShowFighter.asp?ID=12345";
    for (const profile of SHEET_PROFILES.filter((one) => one.layout !== "vessel")) {
      const record = fighterFor(profile);
      const { svg } = drawn({ ...record, notes: { notes: note } }, profile);
      const text = svg.querySelector<SVGTextElement>("[data-testid='sheet-note']");
      if (!text) throw new Error(`no note on ${profile.id}`);
      expect(text.textContent, profile.id).toContain("Designed by Lonely Coyote.");
      expect(text.textContent.replace(/\s+/g, ""), profile.id).toContain("ShowFighter.asp?ID=12345");
      const frame = text.parentElement?.querySelector("rect");
      if (!frame) throw new Error("no frame");
      const box = { x: Number(frame.getAttribute("x")), y: Number(frame.getAttribute("y")), w: Number(frame.getAttribute("width")), h: Number(frame.getAttribute("height")) };
      const size = Number(text.getAttribute("font-size"));
      const lines = [...text.querySelectorAll("tspan")];
      // Every line inside the box, by the sheet's own width estimate, the web address broken rather than running out of it.
      for (const line of lines) expect(line.textContent.length * size * 0.55, `${profile.id}: ${line.textContent}`).toBeLessThanOrEqual(box.w - 60);
      expect(Number(text.getAttribute("y")) + (lines.length - 1) * size * 1.2, profile.id).toBeLessThanOrEqual(box.y + box.h - 20);
      // No other frame (tab included) reaches into it, beyond the width of a frame line (4).
      for (const other of svg.querySelectorAll("rect[rx='20']")) {
        if (other === frame) continue;
        const o = { x: Number(other.getAttribute("x")), y: Number(other.getAttribute("y")) - 22, w: Number(other.getAttribute("width")), h: Number(other.getAttribute("height")) + 22 };
        const apart = o.x + o.w <= box.x || box.x + box.w <= o.x || o.y + o.h <= box.y + 4 || box.y + box.h <= o.y + 4;
        expect(apart, `${profile.id}: ${JSON.stringify(o)}`).toBe(true);
      }
      cleanup();
    }
  });

  it("prints no note where the unit has none, and keeps the current sheet's empty NOTES box", () => {
    for (const profile of SHEET_PROFILES.filter((one) => one.layout !== "vessel")) {
      const { svg, lines } = drawn(fighterFor(profile), profile);
      expect(svg.querySelector("[data-testid='sheet-note']"), profile.id).toBeNull();
      expect(lines.includes("NOTES"), profile.id).toBe(profile.layout === "current");
      cleanup();
    }
  });
});

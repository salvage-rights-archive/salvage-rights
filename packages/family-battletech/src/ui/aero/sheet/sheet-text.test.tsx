// The hidden text of the Aero sheets (SheetText.tsx for fighters, VesselText.tsx for small craft, DropShips and capital ships) must state the armor and structure figures the
// sheet draws, area by area, so that a screen reader has the same numbers as the eye. Each test draws the sheet and compares what its drawing prints with what its text says.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SHEET_PROFILES, VESSEL_SHEET_PROFILES } from "../../../data/aero-sheet";
import type { SheetProfile } from "../../../data/aero-sheet";
import { newAeroRecord } from "../../../rules/aero";
import type { AeroRecord } from "../../../rules/aero";
import { loadCatalog } from "../../../rules/catalog";
import FighterSheet from "./FighterSheet";

afterEach(cleanup);
const catalog = await loadCatalog();

function sheetOf(record: AeroRecord, profile: SheetProfile) {
  const { container } = render(<FighterSheet record={record} catalog={catalog} profile={profile} />);
  const svg = container.querySelector<SVGSVGElement>("svg.bt-sheet");
  const hidden = container.querySelector<HTMLElement>(".bt-sheet-text");
  if (!svg || !hidden) throw new Error("no sheet or no text");
  return { svg, hidden };
}

/** The armor figure a drawn area prints: the last number of its text ("2 (14)" on the sheets with a damage threshold, "14" on the others). */
const drawnPoints = (area: Element): string[] => [...area.querySelectorAll("text")].map((t) => /(\d+)\)?\s*$/.exec(t.textContent.trim())?.[1] ?? "").filter((n) => n !== "");

function check(record: AeroRecord, profile: SheetProfile, siLabel: RegExp) {
  const { svg, hidden } = sheetOf(record, profile);
  const lists = [...hidden.querySelectorAll("li")].map((li) => li.textContent);
  const areas = [...svg.querySelectorAll("[data-area]")];
  expect(areas.length, profile.id).toBeGreaterThan(0);
  for (const area of areas) {
    const code = area.getAttribute("data-area") ?? "";
    const points = record.armor.points[code];
    expect(drawnPoints(area), `${profile.id} ${code} drawn`).toContain(String(points));
    expect(lists.some((line) => line.includes(`${String(points)} points`)), `${profile.id} ${code} in the text`).toBe(true);
  }
  // Structural Integrity: drawn in the middle of the diagram on the later sheets, and stated in the text on every sheet.
  // Fighters draw the figure as the one numeric text of the box; the vessel sheets draw several integrities (drive, sail) there, so only the statement is checked for them.
  const drawnSi = [...svg.querySelectorAll("[data-si] text")].map((t) => t.textContent.trim()).find((t) => /^\d+$/.test(t) && record.unitType.includes("fighter"));
  const term = [...hidden.querySelectorAll("dt")].find((dt) => siLabel.test(dt.textContent));
  expect(term, `${profile.id} Structural Integrity term`).toBeDefined();
  const stated = term?.nextElementSibling?.textContent ?? "";
  expect(stated, `${profile.id} Structural Integrity value`).not.toBe("");
  if (drawnSi !== undefined && drawnSi !== "") expect(stated, profile.id).toContain(drawnSi);
}

describe("the Aero sheets state their armor and structure in the hidden text", () => {
  it("fighters: every drawn area's points, and the Structural Integrity", () => {
    for (const profile of SHEET_PROFILES) {
      const record = newAeroRecord({ id: "f", chassis: "Sabre", model: "SB-27", unitType: profile.kind === "aerospace" ? "aerospace-fighter" : "conventional-fighter", tons: 50, safeThrust: 6, year: 3050 }, profile.editionId);
      record.armor.points = Object.fromEntries(profile.armor.map((loc, i) => [loc, 14 + i]));
      check(record, profile, /Structural Integrity/);
      cleanup();
    }
  });
  it("small craft, DropShips and capital ships: every drawn facing's points, and the Structural Integrity", () => {
    for (const profile of VESSEL_SHEET_PROFILES) {
      const tons = profile.kind === "small-craft" ? 200 : profile.kind === "dropship" ? 3000 : 100000;
      const record = newAeroRecord({ id: "v", chassis: "Leopard", model: "CV", unitType: profile.kind as "dropship", tons, safeThrust: 4, year: 3070, shape: "spheroid" }, profile.editionId);
      record.armor.points = Object.fromEntries(Object.keys(record.armor.points).map((loc, i) => [loc, 20 + i]));
      check(record, profile, /Structural Integrity/);
      cleanup();
    }
  });
});

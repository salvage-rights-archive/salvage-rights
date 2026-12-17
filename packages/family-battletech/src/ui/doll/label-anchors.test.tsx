// Salvage Rights paper doll engine. GPL-3.0-or-later.
// Labels that must clear a drawing however small the figure is drawn. A label's place is in the layout's units, but its type keeps its size on the
// sheet, so a label set by its baseline reaches further over the figure the smaller the figure is: the internal structure diagram, drawn at
// under half the armor diagram's size, is where a count ran under a rotor blade, a code over a pelvis or a count onto a pauldron. These labels are
// set by the edge that has to stay clear: hung from their top (`shortHangsFrom`), stood on their foot (`shortStandsOn`), centred between two lines
// (`shortCentersOn`) or kept from reaching further than a line over the part under them (`shortReach`). Also here: the wings a shuttle Land-Air
// 'Mech folds into its back, which stand between two codes, and the track units of a 'Mech that drives on its tracks.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CURRENT_EDITIONS } from "../../data/editions";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord, mount, quadRecord, tripodRecord } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import { teamSampleRecordOf } from "../../rules/team-samples";
import { fitDoll } from "./box";
import { placePoint, placeShape, toSheet, type IDollFrame } from "./geometry";
import { dollUnitFromRecord, layoutOf, type DollLayoutId, type DollUse, type IDollLayout, type IDollUnit, type IDollVariant } from "./layouts";
import MechDoll, { placedPlates } from "./mech-doll";
import { TRUNK_BARE } from "./parts-front";
import { insideShape, type BubblePoint, type Shape } from "./shape-bubbles";

const catalog = await loadCatalog();
const EDITION = CURRENT_EDITIONS[0] ?? "";

/** The record sheet's label size, the room its ARMOR DIAGRAM and INTERNAL STRUCTURE DIAGRAM boxes leave the doll (ui/sheet/RecordSheet.tsx,
 * Diagrams.tsx), and scales about those the sheet draws its small diagram at. */
const SHEET_LABEL = 20;
const SHEET_ROOM = { width: 544, height: 834 };
const STRUCTURE_ROOM = { width: 449, height: 490 };
const SMALL_SCALES = [0.6, 0.45, 0.42];

const unitWith = (layoutId: DollLayoutId, variant: Partial<IDollVariant> = {}): IDollUnit => ({
  layoutId,
  variant: { armless: false, superheavy: false, ...variant },
  armor: (loc) => (loc === "hd" ? 9 : /r$/.test(loc) && loc.length === 3 ? 8 : 30),
  structure: (loc) => (loc === "hd" ? 3 : 15),
  armorDamaged: () => false,
  structureDamaged: () => false,
});

const layoutFor = (unit: IDollUnit): IDollLayout => {
  const layout = layoutOf(unit);
  if (!layout) throw new Error("no layout");
  return layout;
};

/** One of the team's 'Mech builds as the sheet's doll takes it. */
const teamUnit = (id: string): IDollUnit => {
  const unit = dollUnitFromRecord(teamSampleRecordOf(id, EDITION, catalog) as MechRecord);
  if (!unit) throw new Error(`${id} has no doll`);
  return unit;
};

/** The doll as the sheet draws it: codes for names, at the sheet's label size. */
const drawn = (unit: IDollUnit, use: DollUse, frame: IDollFrame): HTMLElement => {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<svg><MechDoll unit={unit} use={use} frame={frame} suffix="t" labelSize={SHEET_LABEL} shortLabels /></svg>);
  return host;
};

type Span = { top: number; bottom: number; left: number; right: number; first: number };

/** How wide a line of a label is, a little generously: of its type size, a bold capital is some 0.74 wide, a figure 0.58 and a bracket 0.36. */
const lineWidth = (line: string, size: number): number =>
  [...line].reduce((sum, glyph) => sum + (glyph === "[" || glyph === "]" ? 0.36 : glyph === " " ? 0.3 : /\d/.test(glyph) ? 0.58 : 0.74), 0) * size;

/** Where a location's label is on the sheet: the top of its first line's capitals, the foot of its last line's brackets, its first baseline, and
 * its sides. */
const labelSpan = (host: HTMLElement, loc: string): Span | undefined => {
  const lines = [...host.querySelectorAll(`text[data-label=${loc}]`)];
  const first = lines[0], last = lines[lines.length - 1];
  if (!first || !last) return undefined;
  const size = Number(first.getAttribute("font-size")), x = Number(first.getAttribute("x")), anchor = first.getAttribute("text-anchor");
  const width = Math.max(...lines.map((line) => lineWidth(line.textContent ?? "", size)));
  const left = anchor === "start" ? x : anchor === "end" ? x - width : x - width / 2;
  return { top: Number(first.getAttribute("y")) - size * 0.72, bottom: Number(last.getAttribute("y")) + size * 0.22, left, right: left + width, first: Number(first.getAttribute("y")) };
};

const fittedFrame = (unit: IDollUnit, use: DollUse, room: { width: number; height: number }): IDollFrame => {
  const fit = fitDoll(unit, use, room.width, room.height, SHEET_LABEL, true);
  if (!fit) throw new Error("the doll fits no sheet");
  return { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale };
};

/** The frames the sheet draws a unit in: the armor diagram and the internal structure diagram, each fitted to its box, and the structure
 * diagram at a few small scales besides. */
const sheetFrames = (unit: IDollUnit): [string, DollUse, IDollFrame][] => [
  ["armor, fitted", "armor", fittedFrame(unit, "armor", SHEET_ROOM)],
  ["structure, fitted", "structure", fittedFrame(unit, "structure", STRUCTURE_ROOM)],
  ...SMALL_SCALES.map((scale): [string, DollUse, IDollFrame] => [`structure at ${String(scale)}`, "structure", { centerX: 0, top: 0, scale }]),
];

describe("the labels of a 'Mech with a rotor across its shoulders", () => {
  it.each<[string, Partial<IDollVariant>, string[]]>([
    ["a VTOLAM", { vtolam: true }, ["la", "ra", "lt", "rt"]],
    ["a VTOL Land-Air 'Mech", { lam: "vtol" }, ["la", "ra", "lt", "rt"]],
    ["a VTOLAM with a shield on each arm", { vtolam: true, shields: { left: true, right: true } }, ["la", "ra", "lt", "rt", "lsh", "rsh"]],
  ])("stand over the blades of %s at every size the sheet draws: no blade crosses a count", (_name, variant, locs) => {
    const unit = unitWith("biped", variant), layout = layoutFor(unit);
    const rotor = layout.extras?.find((extra) => extra.id === "rotor");
    if (!rotor) throw new Error("no rotor");
    for (const [where, use, frame] of sheetFrames(unit)) {
      const host = drawn(unit, use, frame);
      const bladesTop = frame.top + Math.min(...placeShape(rotor.decor.bounds, rotor.at).map(([, y]) => y)) * frame.scale;
      for (const loc of use === "armor" ? locs : locs.filter((each) => !each.endsWith("sh"))) {
        const span = labelSpan(host, loc);
        expect(span, `${where}: ${loc}`).toBeDefined();
        expect(span?.bottom ?? Infinity, `${where}: the ${loc} label's foot`).toBeLessThanOrEqual(bladesTop - 1);
      }
    }
  });
});

describe("the codes over the shoulders", () => {
  /** Where the outline of a pauldron and of a side torso begins, in the layout's units (the parts' own drawings, parts-front.tsx). */
  const PART_TOP: Record<string, number> = { la: 166, ra: 166, lt: 176, rt: 176 };
  const SHOULDERS = Object.keys(PART_TOP);

  it.each<[string, DollLayoutId, Partial<IDollVariant>]>([
    ["a biped", "biped", {}],
    ["a superheavy biped", "biped", { superheavy: true }],
    ["a superheavy biped with wings folded into its back", "biped", { superheavy: true, backWings: true }],
    ["a tripod", "tripod", {}],
    ["a tripod on tracks", "tripod", { pods: "tracks" }],
    ["a monoped", "monoped", {}],
  ])("end over the pauldrons and the side torsos of %s at every size the sheet draws", (_name, layoutId, variant) => {
    const unit = unitWith(layoutId, variant), layout = layoutFor(unit);
    for (const [where, use, frame] of sheetFrames(unit)) {
      const host = drawn(unit, use, frame);
      for (const loc of SHOULDERS) {
        const location = layout.front.find((each) => each.loc === loc);
        if (!location) throw new Error(`no ${loc}`);
        const partTop = frame.top + (PART_TOP[loc] ?? 0) * (location.at.scale ?? 1) * frame.scale;
        expect(labelSpan(host, loc)?.bottom ?? Infinity, `${where}: the ${loc} count's foot`).toBeLessThanOrEqual(partTop - 4);
      }
    }
  });

  it("start where the names do on a figure large enough for that, and the four stand on one line on a smaller one", () => {
    const unit = unitWith("biped"), layout = layoutFor(unit);
    const large: IDollFrame = { centerX: 0, top: 0, scale: 0.7 }, small: IDollFrame = { centerX: 0, top: 0, scale: 0.4 };
    for (const loc of SHOULDERS) {
      const location = layout.front.find((each) => each.loc === loc);
      if (!location) throw new Error(`no ${loc}`);
      expect(labelSpan(drawn(unit, "armor", large), loc)?.first, loc).toBeCloseTo(toSheet(location.labelAt, large)[1], 1);
      expect(labelSpan(drawn(unit, "structure", small), loc)?.first ?? Infinity, loc).toBeLessThan(toSheet(location.labelAt, small)[1]);
    }
    const feet = SHOULDERS.map((loc) => labelSpan(drawn(unit, "structure", small), loc)?.bottom);
    expect(new Set(feet).size).toBe(1);
  });
});

describe("the center torso's code", () => {
  it.each<[string, DollLayoutId, Partial<IDollVariant>]>([
    ["a biped", "biped", {}],
    ["a superheavy biped", "biped", { superheavy: true }],
    ["a VTOLAM", "biped", { vtolam: true }],
  ])("hangs under the pelvis of %s at every size the sheet draws", (_name, layoutId, variant) => {
    const unit = unitWith(layoutId, variant), layout = layoutFor(unit);
    const torso = layout.front.find((location) => location.loc === "ct");
    if (!torso) throw new Error("no center torso");
    for (const [where, use, frame] of sheetFrames(unit)) {
      // The shell is drawn some 14 units outside the plate it holds.
      const shellFoot = Math.max(...placedPlates(torso, frame).flat().map(([, y]) => y)) + 14 * frame.scale * (torso.at.scale ?? 1);
      expect(labelSpan(drawn(unit, use, frame), "ct")?.top ?? -Infinity, where).toBeGreaterThanOrEqual(shellFoot - 0.5);
    }
  });

  it.each<[string, DollLayoutId, Partial<IDollVariant>]>([
    ["a tripod", "tripod", {}],
    ["a tripod on tracks", "tripod", { pods: "tracks" }],
    ["a superheavy tripod", "tripod", { superheavy: true }],
    ["a quad", "quad", {}],
    ["a monoped", "monoped", {}],
  ])("stands in the middle of the trunk of %s, with room between it and the plate over it and the waist under it, at every size the sheet draws", (_name, layoutId, variant) => {
    const unit = unitWith(layoutId, variant), layout = layoutFor(unit);
    const trunk = layout.front.find((location) => location.loc === "ct");
    if (!trunk?.shortCentersOn) throw new Error("the trunk's code is centred on nothing");
    // A superheavy is the same drawing, larger.
    const k = trunk.at.scale ?? 1, from = TRUNK_BARE.from * k, to = TRUNK_BARE.to * k;
    expect(trunk.shortCentersOn[1]).toBeCloseTo((from + to) / 2, 6);
    for (const [where, use, frame] of sheetFrames(unit)) {
      const span = labelSpan(drawn(unit, use, frame), "ct");
      const plateFoot = Math.max(...placedPlates(trunk, frame).flat().map(([, y]) => y));
      // The line drawn under the plate and its rivets, and the top of the waist ring.
      const over = (span?.top ?? -Infinity) - (frame.top + from * frame.scale), under = frame.top + to * frame.scale - (span?.bottom ?? Infinity);
      expect(frame.top + from * frame.scale, `${where}: the line is under the plate`).toBeGreaterThan(plateFoot);
      // At the smallest of these sizes the two lines of type leave some 4 units either side: three times what the code had standing on the waist.
      expect(over, `${where}: room over the code`).toBeGreaterThanOrEqual(3.5);
      expect(under, `${where}: room under the count`).toBeGreaterThanOrEqual(3.5);
      expect(Math.abs(over - under), `${where}: as much over as under`).toBeLessThanOrEqual(1);
    }
  });
});

describe("the wings a shuttle Land-Air 'Mech folds into its back", () => {
  const WINGS = ["wing-back-left", "wing-back-right"];
  const wingsOf = (unit: IDollUnit) => (layoutFor(unit).extras ?? []).filter((extra) => WINGS.includes(extra.id));

  it("are drawn behind the shoulders of the Redoubt's 'Mech build, at its superheavy size, and of no 'Mech that has no shuttle mode", () => {
    const redoubt = teamUnit("team-redoubt-rdt-1-mech");
    expect(redoubt.variant).toMatchObject({ superheavy: true, backWings: true });
    const wings = wingsOf(redoubt), torso = layoutFor(redoubt).front.find((location) => location.loc === "lt");
    expect(wings.map((wing) => wing.id)).toEqual(WINGS);
    expect(wings.every((wing) => wing.behind)).toBe(true);
    expect(wings.map((wing) => wing.at.scale)).toEqual([torso?.at.scale, torso?.at.scale]);
    expect(wings.map((wing) => wing.at.mirror ?? false)).toEqual([false, true]);
    for (const use of ["armor", "structure", "transfer"] as const) expect(wings.every((wing) => wing.uses.includes(use)), use).toBe(true);
    // The team's other 'Mech builds, a VTOLAM and a tripod that drives on tracks among them, and a 'Mech that is nobody's sample.
    for (const id of ["team-ravelin-rvl-1-mech", "team-glacis-glc-1-mech", "team-buttress-bts-1-mech"]) {
      expect(teamUnit(id).variant.backWings, id).toBeUndefined();
      expect(wingsOf(teamUnit(id)), id).toEqual([]);
    }
    expect(dollUnitFromRecord(bipedRecord())?.variant.backWings).toBeUndefined();
    // Only the biped has shoulders drawn for them.
    expect(wingsOf(unitWith("quad", { backWings: true }))).toEqual([]);
  });

  /** The outlines a decoration draws, as the sheet has them: the corners of each of its closed straight-edged paths. */
  const outlinesOf = (host: HTMLElement, layout: IDollLayout, id: string, frame: IDollFrame): Shape[] => {
    const extra = layout.extras?.find((each) => each.id === id);
    if (!extra) throw new Error(`no ${id}`);
    return [...host.querySelectorAll(`[data-decor=${id}] path`)]
      .map((path) => path.getAttribute("d") ?? "")
      .filter((d) => /^M[-\d., L]+Z$/.test(d.trim()))
      .map((d) => [...d.matchAll(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/g)].map((m): BubblePoint => toSheet(placePoint([Number(m[1]), Number(m[2])], extra.at), frame)));
  };

  /** Points along a shape's edges, one about every unit. */
  const alongEdges = (shape: Shape): BubblePoint[] => shape.flatMap(([ax, ay], i) => {
    const [bx, by] = shape[(i + 1) % shape.length] ?? [ax, ay], steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay)));
    return Array.from({ length: steps }, (_, step): BubblePoint => [ax + (bx - ax) * step / steps, ay + (by - ay) * step / steps]);
  });

  it("stand between the arm's code and the side torso's, clear of both by 3 units, at every size the sheet draws the Redoubt", () => {
    const redoubt = teamUnit("team-redoubt-rdt-1-mech"), layout = layoutFor(redoubt), CLEAR = 3;
    for (const [where, use, frame] of sheetFrames(redoubt)) {
      const host = drawn(redoubt, use, frame);
      for (const [wing, codes] of [["wing-back-left", ["la", "lt"]], ["wing-back-right", ["ra", "rt"]]] as const) {
        const outlines = outlinesOf(host, layout, wing, frame);
        expect(outlines.length, `${where}: ${wing} is two panels`).toBeGreaterThanOrEqual(2);
        for (const code of codes) {
          const span = labelSpan(host, code);
          if (!span) throw new Error(`no ${code} label`);
          const corners: BubblePoint[] = [[span.left, span.top], [span.right, span.top], [span.right, span.bottom], [span.left, span.bottom]];
          for (const outline of outlines) {
            expect(corners.some((corner) => insideShape(outline, corner)), `${where}: the ${code} code is over ${wing}`).toBe(false);
            const crossing = alongEdges(outline).filter(([x, y]) => x > span.left - CLEAR && x < span.right + CLEAR && y > span.top - CLEAR && y < span.bottom + CLEAR);
            expect(crossing, `${where}: ${wing} runs within ${String(CLEAR)} of the ${code} code`).toEqual([]);
          }
        }
      }
    }
  });
});

describe("the track units of a 'Mech that drives on its tracks", () => {
  const tracked = (record: MechRecord, locations: Exclude<MechRecord["mounts"][number]["location"], null>[]): MechRecord => ({
    ...record,
    mounts: [...record.mounts, ...locations.map((location, i) => ({ ...mount(`tracks-${String(i)}`, "tracks-is", location, 5), name: "Tracks" }))],
  });
  const geared = (record: MechRecord): MechRecord => ({ ...record, mounts: [...record.mounts, { ...mount("gear", "conversion-gear-is", "CT", 9), name: "Conversion Gear" }] });

  // Tracks alone change nothing in the figure: the published sheets and MegaMekLab's print a 'Mech with Tracks on its stock diagram (the Diomede
  // D-M3D-M, Record Sheets: 3145 New Tech, New Upgrades), and only the QuadVee has a diagram of its own.
  it("are drawn under the feet of a QuadVee and of a 'Mech that has both tracks and the gear to change to a vehicle on them, and of no other", () => {
    expect(dollUnitFromRecord(bipedRecord())?.variant.pods).toBeUndefined();
    expect(dollUnitFromRecord(tripodRecord())?.variant.pods).toBeUndefined();
    expect(dollUnitFromRecord(tracked(bipedRecord(), ["LL", "RL"]))?.variant.pods).toBeUndefined();
    expect(dollUnitFromRecord(tracked(tripodRecord(), ["LL", "RL", "CL"]))?.variant.pods).toBeUndefined();
    expect(dollUnitFromRecord(geared(tripodRecord()))?.variant.pods).toBeUndefined();
    expect(dollUnitFromRecord(geared(tracked(tripodRecord(), ["LL", "RL", "CL"])))?.variant.pods).toBe("tracks");
    expect(dollUnitFromRecord(quadRecord({ configuration: "quadvee" }))?.variant.pods).toBe("tracks");
    // The team's Buttress: a tripod that folds down onto its three track units.
    const buttress = teamUnit("team-buttress-bts-1-mech");
    expect(buttress.variant.pods).toBe("tracks");
    expect((layoutFor(buttress).extras ?? []).map((extra) => extra.id).sort()).toEqual(["pod-cl", "pod-ll", "pod-rl"]);
  });

  it("show every road wheel whole where a tripod's close-set feet lay one unit over the ends of another", () => {
    const unit = unitWith("tripod", { pods: "tracks" }), layout = layoutFor(unit);
    const host = drawn(unit, "armor", { centerX: 0, top: 0, scale: 1 });
    const pods = (layout.extras ?? []).filter((extra) => extra.id.startsWith("pod-"));
    expect(pods).toHaveLength(3);
    pods.forEach((pod, index) => {
      const wheels = [...host.querySelectorAll(`[data-decor=${pod.id}] circle`)].map((circle) => ({
        x: placePoint([Number(circle.getAttribute("cx")), Number(circle.getAttribute("cy"))], pod.at)[0],
        r: Number(circle.getAttribute("r")) * (pod.at.scale ?? 1),
      }));
      expect(wheels, pod.id).toHaveLength(3);
      // A unit drawn later lies over this one: none of this one's wheels reaches under it.
      for (const later of pods.slice(index + 1)) {
        const xs = placeShape(later.decor.bounds, later.at).map(([x]) => x), left = Math.min(...xs), right = Math.max(...xs);
        for (const wheel of wheels) expect(wheel.x + wheel.r < left || wheel.x - wheel.r > right, `${pod.id} under ${later.id}`).toBe(true);
      }
    });
  });
});

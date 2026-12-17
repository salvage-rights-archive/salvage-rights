// Salvage Rights paper doll engine. GPL-3.0-or-later.
// Labels that must clear a drawing however small the figure is drawn. A label's place is in the layout's units, but its type keeps its size on the
// sheet, so a label set by its baseline reaches further over the figure the smaller the figure is: the internal structure diagram, drawn at
// under half the armor diagram's size, is where a count ran under a rotor blade or a code over a pelvis. These labels are set by the edge that
// has to stay clear: hung from their top (`shortHangsFrom`) or stood on their foot (`shortStandsOn`). Also here: the track units of a 'Mech
// that mounts tracks, which a tripod's close-set feet make overlap.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { bipedRecord, quadRecord, tripodRecord } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import { fitDoll } from "./box";
import { placePoint, placeShape, type IDollFrame } from "./geometry";
import { dollUnitFromRecord, layoutOf, type DollLayoutId, type DollUse, type IDollLayout, type IDollUnit, type IDollVariant } from "./layouts";
import MechDoll, { placedPlates } from "./mech-doll";

/** The record sheet's label size, the room its ARMOR DIAGRAM box leaves the doll, and scales about those the sheet draws its small diagram at. */
const SHEET_LABEL = 20;
const SHEET_ROOM = { width: 544, height: 834 };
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

/** The doll as the sheet draws it: codes for names, at the sheet's label size. */
const drawn = (unit: IDollUnit, use: DollUse, frame: IDollFrame): HTMLElement => {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<svg><MechDoll unit={unit} use={use} frame={frame} suffix="t" labelSize={SHEET_LABEL} shortLabels /></svg>);
  return host;
};

/** Where a location's label is on the sheet: the top of its first line's capitals and the foot of its last line's brackets. */
const labelSpan = (host: HTMLElement, loc: string): { top: number; bottom: number } | undefined => {
  const lines = [...host.querySelectorAll(`text[data-label=${loc}]`)];
  const first = lines[0], last = lines[lines.length - 1];
  if (!first || !last) return undefined;
  const size = Number(first.getAttribute("font-size"));
  return { top: Number(first.getAttribute("y")) - size * 0.72, bottom: Number(last.getAttribute("y")) + size * 0.22 };
};

/** The frames the sheet draws a unit in: the armor diagram fitted to its box, and the internal structure diagram at a few small scales. */
const sheetFrames = (unit: IDollUnit): [string, DollUse, IDollFrame][] => {
  const fit = fitDoll(unit, "armor", SHEET_ROOM.width, SHEET_ROOM.height, SHEET_LABEL, true);
  if (!fit) throw new Error("the doll fits no sheet");
  return [
    ["armor, fitted", "armor", { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale }],
    ...SMALL_SCALES.map((scale): [string, DollUse, IDollFrame] => [`structure at ${String(scale)}`, "structure", { centerX: 0, top: 0, scale }]),
  ];
};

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
    ["a quad", "quad", {}],
    ["a monoped", "monoped", {}],
  ])("stands inside the trunk of %s, between its plate and its waist, at every size the sheet draws", (_name, layoutId, variant) => {
    const unit = unitWith(layoutId, variant), layout = layoutFor(unit);
    const trunk = layout.front.find((location) => location.loc === "ct");
    if (!trunk?.shortStandsOn) throw new Error("the trunk's code stands on nothing");
    for (const [where, use, frame] of sheetFrames(unit)) {
      const span = labelSpan(drawn(unit, use, frame), "ct");
      const plateFoot = Math.max(...placedPlates(trunk, frame).flat().map(([, y]) => y));
      expect(span?.top ?? -Infinity, `${where}: under the plate`).toBeGreaterThanOrEqual(plateFoot);
      expect(span?.bottom ?? Infinity, `${where}: over the waist`).toBeLessThanOrEqual(frame.top + trunk.shortStandsOn[1] * frame.scale + 0.5);
    }
  });
});

describe("the track units of a 'Mech that mounts tracks", () => {
  const tracked = (record: MechRecord, locations: string[]): MechRecord => ({
    ...record,
    mounts: [...record.mounts, ...locations.map((location, i) => ({ id: `tracks-${String(i)}`, equipmentId: "tracks-is", name: "Tracks", techBase: "inner-sphere" as const, location: location as MechRecord["mounts"][number]["location"], slot: 5 }))],
  });

  it("are drawn under the feet of a biped or a tripod that mounts them, as a QuadVee's are, and not otherwise", () => {
    expect(dollUnitFromRecord(bipedRecord())?.variant.pods).toBeUndefined();
    expect(dollUnitFromRecord(tripodRecord())?.variant.pods).toBeUndefined();
    expect(dollUnitFromRecord(tracked(bipedRecord(), ["LL", "RL"]))?.variant.pods).toBe("tracks");
    expect(dollUnitFromRecord(tracked(tripodRecord(), ["LL", "RL", "CL"]))?.variant.pods).toBe("tracks");
    expect(dollUnitFromRecord(quadRecord({ configuration: "quadvee" }))?.variant.pods).toBe("tracks");
    const unit = dollUnitFromRecord(tracked(tripodRecord(), ["LL", "RL", "CL"]));
    if (!unit) throw new Error("no doll");
    expect((layoutFor(unit).extras ?? []).map((extra) => extra.id).sort()).toEqual(["pod-cl", "pod-ll", "pod-rl"]);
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

// Salvage Rights paper doll engine. GPL-3.0-or-later.
// The rear torsos of a design whose rear armor has a maximum of its own (rules/mech.ts `rearArmorOwnMaximum`: the book of Battledroids, the Second
// Edition and the 1987 Manual, or the alternative rule elsewhere). Those books' sheets draw the back of the torso as large as the front, and so
// does the doll: each rear torso is its front torso's own plates under a back's drawing, the three set out as the front's are, so that a rear as
// full as the front is the same circles at the same spacing. A design without the rule is drawn as it always was: the checksums at the foot
// of this file were taken before the large rear torsos were written.
import { createHash } from "node:crypto";
import React from "react";
import { cleanup, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { REAR_ARMOR_OWN_MAXIMUM } from "../../data/alternative-rules";
import { loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { bipedRecord, lamRecord, quadRecord, tripodRecord } from "../../rules/fixtures";
import { editRecord, maxArmor, rearArmorOwnMaximum, type MechRecord } from "../../rules/mech";
import RecordSheet from "../sheet/RecordSheet";
import { dollBox, fitDoll } from "./box";
import { placePoint, placeShape } from "./geometry";
import { ARMOR_PITCH, DOLL_LAYOUTS, dollUnitFromRecord, labelBaseline, labelLines, labelPoint, layoutOf, locationsOf, STRUCTURE_SCALE, TRANSFER_SCALE, type DollLayoutId, type DollUse, type IDollLayout, type IDollLocation, type IDollUnit, type IDollVariant } from "./layouts";
import MechDoll, { filledLike, fillPlates, grown, placedPlates } from "./mech-doll";
import { clipShape, edgeDistance, insideShape, type BubblePoint, type Shape } from "./shape-bubbles";

afterEach(cleanup);

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const UNIT_FRAME = { centerX: 0, top: 0, scale: 1 };
/** The room the record sheet's ARMOR DIAGRAM box leaves its doll (sheet/RecordSheet.tsx RECTS.armor, sheet/Diagrams.tsx), with one line of note under it, and the sheet's label size. */
const SHEET_ROOM = { width: 544, height: 834 };
const SHEET_LABEL = 20;

/** The record under an edition that offers the alternative rule, at the level that reaches it, with the rule switched on or not. */
const underRule = (record: MechRecord, on: boolean): MechRecord =>
  ({ ...record, editionId: "total-warfare", rulesLevel: "licensed-noncanon", ...(on ? { alternativeRules: [REAR_ARMOR_OWN_MAXIMUM] } : {}) });

/** Every location at its maximum: with the rule each torso's rear as full as its front; without it a sixth of each torso behind. */
const fullArmor = (record: MechRecord): MechRecord => editRecord(record, (draft) => {
  const own = rearArmorOwnMaximum(draft);
  for (const [loc, max] of Object.entries(maxArmor(draft))) {
    const torso = loc === "CT" || loc === "LT" || loc === "RT";
    const rear = own ? max : Math.floor(max / 6);
    draft.armor[loc as keyof typeof draft.armor] = torso ? { front: own ? max : max - rear, rear } : { front: max };
  }
});

const unitOf = (record: MechRecord): IDollUnit => {
  const unit = dollUnitFromRecord(record);
  if (!unit) throw new Error("no doll for this record");
  return unit;
};

/** A 100-ton 'Mech's points on any layout: 62 on the center torso, 42 on a side torso and a leg, 34 on an arm, 9 on the head; a rear torso as full as
 * its front where the rear is drawn large, a sixth of it otherwise. */
const fullUnit = (layoutId: DollLayoutId, variant: Partial<IDollVariant> = {}): IDollUnit => {
  const front = (loc: string): number => (loc === "hd" ? 9 : loc === "ct" ? 62 : /^[lr]a2?$/.test(loc) ? 34 : 42);
  const rearOf: Record<string, string> = { ctr: "ct", ltr: "lt", rtr: "rt" };
  return {
    layoutId,
    variant: { armless: false, superheavy: false, ...variant },
    armor: (loc) => (Object.hasOwn(rearOf, loc) ? (variant.fullRear ? front(rearOf[loc] ?? "") : Math.floor(front(rearOf[loc] ?? "") / 6)) : front(loc)),
    structure: (loc) => (Object.hasOwn(rearOf, loc) ? 0 : Math.ceil(front(loc) / 2)),
    armorDamaged: () => false,
    structureDamaged: () => false,
  };
};

const markup = (unit: IDollUnit, use: DollUse, frame = UNIT_FRAME, sheet = false): string =>
  renderToStaticMarkup(<svg><MechDoll unit={unit} use={use} frame={frame} suffix="t" {...(sheet ? { labelSize: SHEET_LABEL, shortLabels: true } : {})} /></svg>);

type Ring = { x: number; y: number; outer: number };

const ringsByLocation = (html: string): Record<string, Ring[]> => {
  const host = document.createElement("div");
  host.innerHTML = html;
  const found: Record<string, Ring[]> = {};
  for (const group of host.querySelectorAll("g[data-bubbles]")) {
    found[group.getAttribute("data-bubbles") ?? ""] = [...group.querySelectorAll("circle")].map((circle) => ({
      x: Number(circle.getAttribute("cx")),
      y: Number(circle.getAttribute("cy")),
      outer: Number(circle.getAttribute("r")) + Number(circle.getAttribute("stroke-width")) / 2,
    }));
  }
  return found;
};

const REAR_OF_FRONT: [string, string][] = [["ltr", "lt"], ["rtr", "rt"], ["ctr", "ct"]];

/** Every layout with rear torsos, plain and with each variant that moves, swaps or scales something on it. */
const WITH_REAR: [string, DollLayoutId, Partial<IDollVariant>][] = [
  ...(Object.keys(DOLL_LAYOUTS) as DollLayoutId[]).filter((id) => (DOLL_LAYOUTS[id]?.rear.length ?? 0) > 0).map((id): [string, DollLayoutId, Partial<IDollVariant>] => [id, id, {}]),
  ["superheavy biped", "biped", { superheavy: true }],
  ["superheavy tripod", "tripod", { superheavy: true }],
  ["Land-Air 'Mech", "biped", { lam: "lam" }],
  ["bimodal Land-Air 'Mech", "biped", { lam: "bimodal" }],
  ["Land-Air 'Mech with a shield on each arm", "biped", { lam: "lam", shields: { left: true, right: true } }],
  ["QuadVee on tracks", "quad", { pods: "tracks" }],
  ["QuadVee on wheels", "quad", { pods: "wheels" }],
  ["armless biped", "biped", { armless: true }],
  ["four-armed biped", "biped", { arms: 4 }],
  ["four-armed quad", "quad", { arms: 4 }],
  ["tracked octopod", "octopod", { pods: "tracks" }],
];
/** Those with the three rear torsos: the armless tripod has mountings for side torsos, and only its body has a rear, which keeps its small drawing. */
const WITH_THREE_REAR = WITH_REAR.filter(([, id]) => id !== "armless-tripod");

const layoutFor = (layoutId: DollLayoutId, variant: Partial<IDollVariant>): IDollLayout => {
  const layout = layoutOf(fullUnit(layoutId, variant));
  if (!layout) throw new Error(`no layout ${layoutId}`);
  return layout;
};

const locationOf = (layout: IDollLayout, loc: string): IDollLocation => {
  const found = [...layout.front, ...layout.rear].find((location) => location.loc === loc);
  if (!found) throw new Error(`no ${loc}`);
  return found;
};

const topOf = (plates: Shape[]): number => Math.min(...plates.flat().map(([, y]) => y));

/** The box a label's lines take up on the sheet, a little generous: a bold capital is about 0.64 of its size wide. */
const labelBox = (unit: IDollUnit, location: IDollLocation, frame: { centerX: number; top: number; scale: number }, size: number, short: boolean, layout: IDollLayout): Shape => {
  const type = size * (layout.labelScale ?? 1);
  const lines = labelLines(location, short).map((line, i, all) => (i === all.length - 1 ? `${line} [${String(unit.armor(location.loc))}]`.trim() : line));
  const width = Math.max(...lines.map((line) => line.length)) * type * 0.64;
  const [px, py] = labelPoint(location, short);
  const x = frame.centerX + px * frame.scale, top = frame.top + py * frame.scale;
  // The first baseline, as mech-doll.tsx sets it: a short label that hangs from a point has its top there, one that stands on a point its foot.
  const baseline = labelBaseline(location, short, top, type, lines.length, frame.scale);
  const left = location.labelAnchor === "start" ? x : location.labelAnchor === "end" ? x - width : x - width / 2;
  const y0 = baseline - type * 0.8, y1 = baseline + (lines.length - 1) * (type + 2) + type * 0.15;
  return [[left, y0], [left + width, y0], [left + width, y1], [left, y1]];
};

const area = (shape: Shape): number => Math.abs(shape.reduce((sum, [x1, y1], i) => {
  const [x2, y2] = shape[(i + 1) % shape.length] ?? [0, 0];
  return sum + x1 * y2 - x2 * y1;
}, 0) / 2);

/** Whether two convex shapes share more than a sliver. */
const overlap = (a: Shape, b: Shape): boolean => area(clipShape(a, b)) > 1;

describe("the rear torsos of a design whose rear armor has its own maximum", () => {
  it("are asked for by a record under the rule, and by no other", () => {
    const plain = unitOf(underRule(bipedRecord(), false)), ruled = unitOf(underRule(bipedRecord(), true));
    expect(Object.keys(plain.variant)).not.toContain("fullRear");
    expect(plain.variant).toEqual(unitOf(bipedRecord()).variant);
    expect(ruled.variant).toEqual({ ...plain.variant, fullRear: true });
    // The alternative rule at a level that does not reach it is not in force: the small rear torsos stay.
    expect(Object.keys(unitOf({ ...underRule(bipedRecord(), true), rulesLevel: "standard" }).variant)).not.toContain("fullRear");
    for (const record of [quadRecord(), tripodRecord(), lamRecord(), quadRecord({ configuration: "quadvee" })]) {
      expect(unitOf(underRule(record, true)).variant.fullRear, record.configuration).toBe(true);
    }
  });

  it.each(WITH_THREE_REAR)("are each the front torso's own plates on a %s, the three set out as the front's are, where the small ones stood", (_name, layoutId, variant) => {
    const plain = layoutFor(layoutId, variant), large = layoutFor(layoutId, { ...variant, fullRear: true });
    // Nothing of the front view moves.
    expect(large.front).toEqual(plain.front);
    expect(large.extras?.map((extra) => [extra.id, extra.at, extra.behind, extra.uses, extra.decor.bounds])).toEqual(plain.extras?.map((extra) => [extra.id, extra.at, extra.behind, extra.uses, extra.decor.bounds]));
    expect(large.rear.map((location) => location.loc).sort()).toEqual(["ctr", "ltr", "rtr"]);
    const drops = REAR_OF_FRONT.map(([rear, front]) => {
      const behind = placedPlates(locationOf(large, rear), UNIT_FRAME), before = placedPlates(locationOf(large, front), UNIT_FRAME);
      expect(behind.length, rear).toBe(before.length);
      const drop = (behind[0]?.[0]?.[1] ?? 0) - (before[0]?.[0]?.[1] ?? 0);
      behind.forEach((plate, i) => plate.forEach(([x, y], j) => {
        expect(x, `${rear} plate ${String(i)} corner ${String(j)}`).toBeCloseTo(before[i]?.[j]?.[0] ?? NaN, 6);
        expect(y - drop, `${rear} plate ${String(i)} corner ${String(j)}`).toBeCloseTo(before[i]?.[j]?.[1] ?? NaN, 6);
      }));
      return drop;
    });
    expect(drops[0]).toBeGreaterThan(0);
    expect(drops[1]).toBeCloseTo(drops[0] ?? NaN, 6);
    expect(drops[2]).toBeCloseTo(drops[0] ?? NaN, 6);
    // The group starts where the small rear torsos did, so what stands above them is as clear of it as it was; a little lower on a body seen from
    // the front, whose shoulders rise further out than the small plates' corners did, under the label of a leg.
    const lower = large.view === "front" ? 24 * (locationOf(large, "lt").at.scale ?? 1) : 0;
    expect(topOf(large.rear.flatMap((location) => placedPlates(location, UNIT_FRAME)))).toBeCloseTo(topOf(plain.rear.flatMap((location) => placedPlates(location, UNIT_FRAME))) + lower, 6);
    // And is a drawing of its own: no rear torso is drawn with a front torso's part, nor with a small rear one.
    const frontParts = new Set(large.front.map((location) => location.part)), smallParts = new Set(plain.rear.map((location) => location.part));
    for (const location of large.rear) {
      expect(frontParts.has(location.part), location.part).toBe(false);
      expect(smallParts.has(location.part), location.part).toBe(false);
    }
  });

  it.each(WITH_THREE_REAR)("hold a rear as full as the front in the front's own circles on a %s: the same count, size, spacing and order", (_name, layoutId, variant) => {
    const unit = fullUnit(layoutId, { ...variant, fullRear: true });
    const rings = ringsByLocation(markup(unit, "armor"));
    for (const [rear, front] of REAR_OF_FRONT) {
      const behind = rings[rear] ?? [], before = rings[front] ?? [];
      expect(behind.length, rear).toBe(unit.armor(front));
      expect(behind.length, rear).toBe(before.length);
      const drop = (behind[0]?.y ?? 0) - (before[0]?.y ?? 0);
      behind.forEach((ring, i) => {
        expect(ring.x, `${rear} ${String(i)}`).toBeCloseTo(before[i]?.x ?? NaN, 1);
        expect(ring.y - drop, `${rear} ${String(i)}`).toBeCloseTo(before[i]?.y ?? NaN, 0);
        expect(ring.outer, `${rear} ${String(i)}`).toBeCloseTo(before[i]?.outer ?? NaN, 6);
      });
    }
  });

  it("hold a rear less full than the front as the front would hold that many: wider apart, from the middle of each plate", () => {
    const layout = layoutFor("biped", { fullRear: true });
    const frame = { centerX: 300, top: 20, scale: 0.6 };
    for (const [rear, front] of REAR_OF_FRONT) {
      const behind = locationOf(layout, rear), before = locationOf(layout, front);
      const locations = [...layout.front, ...layout.rear];
      for (const count of [1, 7, 20, 41]) {
        const own = filledLike(behind, locations, frame, count, ARMOR_PITCH * frame.scale), like = fillPlates(placedPlates(before, frame), count, ARMOR_PITCH * frame.scale);
        expect(own.pitch).toBe(like.pitch);
        expect(own.points).toHaveLength(count);
        const drop = (behind.at.y - before.at.y) * frame.scale;
        own.points.forEach(([x, y], i) => {
          expect(x).toBeCloseTo(like.points[i]?.[0] ?? NaN, 9);
          expect(y - drop).toBeCloseTo(like.points[i]?.[1] ?? NaN, 9);
        });
        // Every one of them inside a plate of the rear torso itself.
        const plates = placedPlates(behind, frame);
        for (const point of own.points) expect(plates.some((plate) => insideShape(plate, point) && edgeDistance(plate, point) >= own.pitch / 2 - 1e-6)).toBe(true);
      }
    }
    // A location that fills like no other fills on its own plates, as it always did.
    const head = locationOf(layout, "hd");
    expect(filledLike(head, layout.front, frame, 9, ARMOR_PITCH)).toEqual(fillPlates(placedPlates(head, frame), 9, ARMOR_PITCH));
  });

  it.each([["biped", 100], ["biped", 20], ["quad", 100], ["tripod", 100], ["lam", 55], ["quadvee", 100]] as const)("keep every bubble of a full %s of %i tons inside its plate and clear of the others", (configuration, tons) => {
    const base = configuration === "quad" || configuration === "quadvee" ? quadRecord({ tons, configuration }) : configuration === "tripod" ? tripodRecord({ tons }) : configuration === "lam" ? lamRecord({ tons }) : bipedRecord({ tons });
    const record = fullArmor(underRule(base, true));
    const unit = unitOf(record);
    const max = maxArmor(record);
    expect([unit.armor("ct"), unit.armor("ctr"), unit.armor("lt"), unit.armor("ltr"), unit.armor("rtr")]).toEqual([max.CT, max.CT, max.LT, max.LT, max.RT]);
    const layout = layoutOf(unit);
    const locations = layout ? locationsOf(layout, "armor") : [];
    const rings = ringsByLocation(markup(unit, "armor"));
    const problems: string[] = [];
    const all: (Ring & { loc: string })[] = [];
    for (const location of locations) {
      const plates = placedPlates(location, UNIT_FRAME);
      expect(rings[location.loc]?.length ?? 0, location.loc).toBe(unit.armor(location.loc));
      for (const ring of rings[location.loc] ?? []) {
        all.push({ ...ring, loc: location.loc });
        if (!plates.some((plate) => insideShape(plate, [ring.x, ring.y]) && edgeDistance(plate, [ring.x, ring.y]) >= ring.outer - 0.5)) problems.push(`${location.loc} bubble outside its plate`);
        for (const other of locations) {
          if (other.loc !== location.loc && placedPlates(other, UNIT_FRAME).some((plate) => insideShape(plate, [ring.x, ring.y]))) problems.push(`${location.loc} bubble lies in a plate of ${other.loc}`);
        }
      }
    }
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) {
        const a = all[i], b = all[j];
        if (a && b && Math.hypot(a.x - b.x, a.y - b.y) < a.outer + b.outer - 0.5) problems.push(`${a.loc} overlaps ${b.loc}`);
      }
    }
    expect(problems.slice(0, 5)).toEqual([]);
  });

  it.each(WITH_REAR)("stand clear of every other location on a %s, their labels clear of every plate, every picture and one another, in the editor and at the sheet's size", (_name, layoutId, variant) => {
    const unit = fullUnit(layoutId, { ...variant, fullRear: true });
    const layout = layoutFor(layoutId, { ...variant, fullRear: true });
    const fit = fitDoll(unit, "armor", SHEET_ROOM.width, SHEET_ROOM.height, SHEET_LABEL, true);
    if (!fit) throw new Error("the doll does not fit the sheet");
    const sheetFrame = { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale };
    const problems: string[] = [];
    for (const [where, frame, size, short] of [["editor", UNIT_FRAME, SHEET_LABEL, false], ["sheet", sheetFrame, SHEET_LABEL, true]] as const) {
      const locations = locationsOf(layout, "armor");
      // A plate grown by the shell that is drawn around it, less a little: a label may stand beside a shell, never on it.
      const shells = locations.flatMap((location) => placedPlates(location, frame).map((plate) => ({ loc: location.loc, shape: grown(plate, 14 * frame.scale * (location.at.scale ?? 1)) })));
      const pictures = (layout.extras ?? []).filter((extra) => extra.uses.includes("armor")).map((extra) => placeShape(extra.decor.bounds, extra.at).map(([x, y]): BubblePoint => [frame.centerX + x * frame.scale, frame.top + y * frame.scale]));
      const boxes = locations.map((location) => ({ loc: location.loc, box: labelBox(unit, location, frame, size, short, layout) }));
      for (const rear of layout.rear) {
        const own = boxes.find((each) => each.loc === rear.loc)?.box ?? [];
        for (const shell of shells) if (overlap(own, shell.shape)) problems.push(`${where}: the ${rear.loc} label is on a plate of ${shell.loc}`);
        for (const other of boxes) if (other.loc !== rear.loc && overlap(own, other.box)) problems.push(`${where}: the ${rear.loc} label is on the ${other.loc} label`);
        for (const picture of pictures) if (overlap(own, picture)) problems.push(`${where}: the ${rear.loc} label is on a picture`);
        // No label of the front view (a leg's, under its foot) reaches down onto a rear torso's shell, which stands some 20 outside its plate at the
        // shoulder; but for one that reached the small rear torso too (a figure with four arms, which the sheet's width draws very small).
        const shellOf = (location: IDollLocation) => placedPlates(location, frame).map((plate) => grown(plate, 24 * frame.scale * (location.at.scale ?? 1)));
        const shell = shellOf(rear), small = shellOf(locationOf(layoutFor(layoutId, variant), rear.loc));
        for (const other of boxes) {
          if (layout.rear.some((each) => each.loc === other.loc) || !shell.some((shape) => overlap(other.box, shape))) continue;
          if (!small.some((shape) => overlap(other.box, shape))) problems.push(`${where}: the ${other.loc} label is on ${rear.loc}`);
        }
        // The three rear torsos stand against one another as the front torsos do; nothing of the front view reaches them.
        const others = shells.filter((shell) => !layout.rear.some((each) => each.loc === shell.loc));
        for (const plate of placedPlates(rear, frame)) {
          for (const shell of others) if (overlap(grown(plate, 14 * frame.scale * (rear.at.scale ?? 1)), shell.shape)) problems.push(`${where}: ${rear.loc} is on ${shell.loc}`);
          for (const picture of pictures) if (overlap(plate, picture)) problems.push(`${where}: ${rear.loc} is on a picture`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it.each(WITH_THREE_REAR)("fit the sheet's armor box on a %s, the doll's box taking them in, at a size a circle can be read", (_name, layoutId, variant) => {
    const unit = fullUnit(layoutId, { ...variant, fullRear: true });
    const layout = layoutFor(layoutId, { ...variant, fullRear: true });
    const fit = fitDoll(unit, "armor", SHEET_ROOM.width, SHEET_ROOM.height, SHEET_LABEL, true);
    expect(fit).toBeDefined();
    if (!fit) return;
    expect(fit.box.width).toBeLessThanOrEqual(SHEET_ROOM.width);
    expect(fit.box.height).toBeLessThanOrEqual(SHEET_ROOM.height);
    const frame = { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale };
    for (const location of layout.rear) {
      // Every plate inside the box, and by the room a shell takes around its plate.
      for (const [x, y] of placedPlates(location, frame).flat()) {
        expect(x, location.loc).toBeGreaterThanOrEqual(10);
        expect(x, location.loc).toBeLessThanOrEqual(fit.box.width - 10);
        expect(y, location.loc).toBeLessThanOrEqual(fit.box.height - 10);
      }
      // A full rear torso's circles are no closer than the doll's least readable spacing (mech-doll.test.tsx, MIN_PITCH).
      const scale = location.at.scale ?? 1;
      expect(fillPlates(placedPlates(location, UNIT_FRAME), unit.armor(location.loc), ARMOR_PITCH * scale).pitch / scale, location.loc).toBeGreaterThanOrEqual(12);
    }
    // The large rear torsos cost the whole doll a quarter of its size on the sheet at the most (the legless body, whose skirt is drawn twice), a
    // fifth for a biped; a body the sheet's width holds back loses nothing.
    const before = fitDoll(fullUnit(layoutId, variant), "armor", SHEET_ROOM.width, SHEET_ROOM.height, SHEET_LABEL, true);
    expect(fit.scale / (before?.scale ?? NaN)).toBeGreaterThanOrEqual(layoutId === "legless" ? 0.75 : 0.8);
    expect(fit.scale).toBeLessThanOrEqual((before?.scale ?? NaN) + 1e-9);
    // In the editor the figure is drawn as large as it was, to within a twenty-fifth: the box grows downward and hardly sideways.
    const editor = dollBox(unit, "armor", 1), editorBefore = dollBox(fullUnit(layoutId, variant), "armor", 1);
    expect(editor.width).toBeGreaterThanOrEqual(editorBefore.width - 1e-6);
    expect(editor.width / editorBefore.width).toBeLessThanOrEqual(1.04);
    expect(editor.top).toBeCloseTo(editorBefore.top, 6);
    expect(editor.height).toBeGreaterThan(editorBefore.height);
  });

  it("leave the internal structure and damage transfer diagrams as they are", () => {
    for (const base of [bipedRecord({ tons: 100 }), quadRecord({ tons: 100 }), tripodRecord({ tons: 100 }), lamRecord()]) {
      const plain = unitOf(underRule(base, false)), ruled = unitOf(underRule(base, true));
      for (const use of ["structure", "transfer"] as const) {
        expect(markup(ruled, use), `${base.configuration} ${use}`).toBe(markup(plain, use));
        expect(dollBox(ruled, use, 1)).toEqual(dollBox(plain, use, 1));
      }
      expect(markup(ruled, "armor")).not.toBe(markup(plain, "armor"));
    }
  });

  it("name each rear torso on the armor diagram, and are buttons like the small ones", () => {
    const picked: string[] = [];
    const unit = unitOf(fullArmor(underRule(bipedRecord({ tons: 100 }), true)));
    const { container } = render(<svg><MechDoll unit={unit} use="armor" frame={UNIT_FRAME} suffix="t" onSelect={(loc) => picked.push(loc)} /></svg>);
    const group = (loc: string) => container.querySelector(`g[data-loc=${loc}]`);
    expect(group("ctr")?.getAttribute("aria-label")).toBe("Center Torso (Rear), 62 armor");
    expect(group("ltr")?.getAttribute("aria-label")).toBe("Left Torso (Rear), 42 armor");
    expect(group("ctr")?.getAttribute("role")).toBe("button");
    const text = (loc: string) => [...container.querySelectorAll(`text[data-label=${loc}]`)].map((line) => line.textContent).join(" ");
    expect(text("ctr")).toBe("CENTER TORSO (REAR) [62]");
    expect(text("ltr")).toBe("LEFT TORSO (REAR) [42]");
    expect(text("rtr")).toBe("RIGHT TORSO (REAR) [42]");
  });

  it("are drawn in the record sheet's ARMOR DIAGRAM, every circle and label of it inside the box", () => {
    const record = fullArmor(underRule(bipedRecord({ tons: 100 }), true));
    const { container } = render(<RecordSheet record={record} catalog={catalog} />);
    const diagram = container.querySelector<SVGGElement>("g[data-diagram=armor]");
    if (!diagram) throw new Error("no armor diagram");
    expect([...diagram.querySelectorAll("g[data-loc]")].filter((group) => /^(ctr|ltr|rtr)$/.test(group.getAttribute("data-loc") ?? "")).map((group) => group.getAttribute("data-part")).sort())
      .toEqual(["torso-center-back", "torso-side-back", "torso-side-back"]);
    expect(diagram.querySelectorAll("g[data-bubbles=ctr] circle")).toHaveLength(62);
    expect(diagram.querySelectorAll("g[data-bubbles=ltr] circle")).toHaveLength(42);
    const [dx, dy] = (/translate\(([-\d.]+) ([-\d.]+)\)/.exec(diagram.getAttribute("transform") ?? "") ?? []).slice(1).map(Number);
    // RECTS.armor in sheet/RecordSheet.tsx: x 1110, y 40, 560 wide, 900 high.
    const inside = (x: number, y: number) => x >= 1110 && x <= 1670 && y >= 40 && y <= 940;
    for (const circle of diagram.querySelectorAll("g[data-bubbles] circle")) {
      expect(inside((dx ?? NaN) + Number(circle.getAttribute("cx")), (dy ?? NaN) + Number(circle.getAttribute("cy")))).toBe(true);
    }
    for (const label of diagram.querySelectorAll("text[data-label]")) {
      expect(inside((dx ?? NaN) + Number(label.getAttribute("x")), (dy ?? NaN) + Number(label.getAttribute("y"))), label.textContent).toBe(true);
    }
    // The other two diagrams draw no rear torso.
    expect(container.querySelectorAll("g[data-diagram=structure] g[data-loc=ctr]")).toHaveLength(0);
  });
});

// ---- A design without the rule: every diagram as it was drawn before the large rear torsos were written.
// The checksums were taken again when the short center torso labels were hung from the shell (CT, CTR) or stood on the waist (a trunk's CT), the
// superheavy's center torso label moved under its broader pelvis and the shoulder labels of a rotor 'Mech rose over the blades. Compared drawing by
// drawing with the ones before: at the editor's sizes only those labels of the superheavy and the rotor 'Mechs moved; at the sheet's size only
// labels moved and the figure is fitted a little larger (the center torso rear label needs less room under it). In one and the same frame no plate, part or circle changed.
// Taken once more when a trunk's waist ring was made slimmer and its center torso code centred between the plate and the ring, and the codes over
// the shoulders were kept from reaching down onto them on a small figure. Compared drawing by drawing again, the fourteen that changed: on every
// figure with a trunk (the quads, tripods, the monoped, the QuadVees) the ring's one outline, in all four drawings, and the center torso code at
// the sheet's size; on the Land-Air 'Mechs, the 'Mech with wings and shields and the four-armed quad, which the sheet draws small, the four codes
// over the shoulders, a few units higher. No fit, plate, circle or other part changed, and the other thirteen are as they were.

const hash = (text: string): string => createHash("sha256").update(text).digest("hex").slice(0, 16);

/** Everything the doll draws of a unit: the three diagrams at the editor's sizes, the armor diagram as the sheet fits and labels it, and the boxes. */
const drawnOf = (unit: IDollUnit): string => {
  const fit = fitDoll(unit, "armor", SHEET_ROOM.width, SHEET_ROOM.height, SHEET_LABEL, true);
  return [
    markup(unit, "armor"),
    markup(unit, "structure", { centerX: 0, top: 0, scale: STRUCTURE_SCALE }),
    markup(unit, "transfer", { centerX: 0, top: 0, scale: TRANSFER_SCALE }),
    fit ? markup(unit, "armor", { centerX: -fit.box.left, top: -fit.box.top, scale: fit.scale }, true) : "no fit",
    JSON.stringify([dollBox(unit, "armor", 1), dollBox(unit, "structure", STRUCTURE_SCALE), dollBox(unit, "transfer", TRANSFER_SCALE), fit]),
  ].join("\n");
};

const shared = (record: MechRecord): IDollUnit => unitOf(fullArmor(underRule(record, false)));

/** Every layout at a 100-ton 'Mech's points, a sixth of each torso behind. */
const LAYOUTS_AS_BEFORE: Record<DollLayoutId, string> = {
  biped: "0890b1adf29b7cce", quad: "09d41445761f80c1", tripod: "45497bad8d74c0b6", monoped: "9c24e8b9eb7514dd", legless: "a6c60b1d4e416f8a", pentapod: "0144d80a82bf1dea",
  // The hexapod's legs became the record's front, middle and rear legs (data/hexapod.ts, 2026-12-17), so its doll reads their armor now.
  hexapod: "ac91281e419ef656", octopod: "cf072a895514dbe0", "micro-biped": "c375fcdadf407421", "micro-quad": "a5c1b3d8d5b67072",
  "armless-tripod": "520302332dfafce1",
};

const AS_BEFORE: [string, () => IDollUnit, string][] = [
  ["a 20-ton biped", () => shared(bipedRecord({ tons: 20 })), "232a08323fa9c2f0"],
  ["the 50-ton biped fixture", () => unitOf(bipedRecord()), "6bf2eac28ebfc7ec"],
  ["a 100-ton biped", () => shared(bipedRecord({ tons: 100 })), "262b9b3dd162dd1f"],
  ["the 60-ton quad fixture", () => unitOf(quadRecord()), "761e180785c13fd6"],
  ["a 100-ton quad", () => shared(quadRecord({ tons: 100 })), "c13dc2496a27f9a4"],
  ["a 100-ton tripod", () => shared(tripodRecord({ tons: 100 })), "63ea9212940f2b48"],
  ["a Land-Air 'Mech", () => shared(lamRecord()), "3368c753b7abc5ef"],
  ["a bimodal Land-Air 'Mech", () => shared(lamRecord({ configuration: "bimodal-lam" })), "3368c753b7abc5ef"],
  ["a QuadVee", () => shared(quadRecord({ configuration: "quadvee" })), "13eed6e08a6cd1f7"],
  ["an armless biped", () => unitOf(bipedRecord({ levelThree: { armless: true } })), "ef4f0b36c12a21fb"],
  ...(Object.keys(DOLL_LAYOUTS) as DollLayoutId[]).map((id): [string, () => IDollUnit, string] => [`the ${id} layout`, () => fullUnit(id), LAYOUTS_AS_BEFORE[id]]),
  ["a superheavy biped", () => fullUnit("biped", { superheavy: true }), "58fa0224e6c1b5dc"],
  ["a superheavy tripod", () => fullUnit("tripod", { superheavy: true }), "7df0c18ab7ff9464"],
  ["a VTOL Land-Air 'Mech", () => fullUnit("biped", { lam: "vtol" }), "452514e9f31f812e"],
  ["a partial-wing 'Mech with shields", () => fullUnit("biped", { lam: "partial-wing", shields: { left: true, right: true } }), "4e877eebede4903e"],
  ["a QuadVee on wheels", () => fullUnit("quad", { pods: "wheels" }), "5be342187a5e2f01"],
  ["a four-armed quad", () => fullUnit("quad", { arms: 4 }), "b2e884471fa01aa0"],
  ["a four-armed octopod on tracks", () => fullUnit("octopod", { arms: 4, pods: "tracks" }), "c36c68d29450b70f"],
];

describe("a design whose rear armor shares its front's maximum", () => {
  it("is drawn exactly as it was before the large rear torsos, in every diagram, at the editor's size and the sheet's", () => {
    expect(Object.fromEntries(AS_BEFORE.map(([name, unit]) => [name, hash(drawnOf(unit()))]))).toEqual(Object.fromEntries(AS_BEFORE.map(([name, , pinned]) => [name, pinned])));
  });

  it("keeps the small rear torsos' parts and places", () => {
    for (const id of ["biped", "quad", "tripod"] as const) {
      const rear = layoutFor(id, {}).rear;
      expect(rear.map((location) => [location.loc, location.part])).toEqual([["ltr", "torso-side-rear"], ["rtr", "torso-side-rear"], ["ctr", "torso-center-rear"]]);
      expect(rear).toBe(DOLL_LAYOUTS[id]?.rear);
    }
    // A sheet of the shared maximum is drawn by a record that sets nothing, under any edition.
    expect(markup(unitOf(bipedRecord()), "armor")).toBe(markup(unitOf(underRule(bipedRecord(), false)), "armor"));
    expect(placePoint([0, 0], locationOf(layoutFor("biped", {}), "ctr").at)).toEqual([0, 972]);
  });
});

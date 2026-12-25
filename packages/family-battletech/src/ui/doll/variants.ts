// Salvage Rights paper doll engine. GPL-3.0-or-later.
import { mapPath, outline, polygonPath, round, slab, type IDecor } from "./parts-kit";
import { BACK_WING, frontPod, frontPodWidth, FIGHTER_INSET, FIGHTER_INSET_QUAD, FIGHTER_INSET_SPACE, FIXED_WING, FOLDED_WING, ROTOR, SHIELD } from "./parts-variants";
import { HULL_TOP, STAR_AT, STAR_FACE, topPod } from "./parts-top";
import { PART_PIVOTS, PARTS, type PartId } from "./parts";
import { placePoint, type IPlacement } from "./geometry";
import type { BubblePoint } from "./shape-bubbles";
import type { IDollExtra, IDollGuide, IDollLayout, IDollLocation, IDollVariant } from "./layouts";

/** The center line and cross lines of the front view, in the biped's units. */
export const FRONT_GUIDE: IDollGuide = { armor: "M 0,40 L 0,950 M 0,962 L 0,1170", other: "M 0,40 L 0,950", cross: "M -360,230 L 360,230 M -360,520 L 360,520" };

/*
 * Variants: part swaps and additions on a layout, never new layouts. A variant leaves the layout's locations as they are;
 * it swaps the part that draws a location, moves a label out of the way, or adds a drawing that is no location (a wing, a
 * pod) and so has no plates, no bubbles and no button.
 */

export const flipAnchor = (anchor: IDollLocation["labelAnchor"]): IDollLocation["labelAnchor"] =>
    anchor === "start" ? "end" : anchor === "end" ? "start" : "middle";

/** The right-side twin of a left-side location: the same part turned over, its label on the other side. */
export const mirrored = (left: IDollLocation, loc: string, label: string[], transfersTo?: string): IDollLocation => ({
    loc,
    part: left.part,
    at: { ...left.at, x: -left.at.x, mirror: !left.at.mirror, rotate: left.at.rotate ? -left.at.rotate : undefined },
    label,
    labelAt: [-left.labelAt[0], left.labelAt[1]],
    labelAnchor: flipAnchor(left.labelAnchor),
    shortHangsFrom: left.shortHangsFrom && [-left.shortHangsFrom[0], left.shortHangsFrom[1]],
    shortStandsOn: left.shortStandsOn && [-left.shortStandsOn[0], left.shortStandsOn[1]],
    shortCentersOn: left.shortCentersOn && [-left.shortCentersOn[0], left.shortCentersOn[1]],
    shortReach: left.shortReach,
    leader: left.leader && [[-left.leader[0][0], left.leader[0][1]], [-left.leader[1][0], left.leader[1][1]]],
    transfersTo,
});

/** A location with its drawing, position and label moved to `k` times the distance from the center line and the top. */
export const scaleLocation = (location: IDollLocation, k: number): IDollLocation => ({
    ...location,
    at: { ...location.at, x: location.at.x * k, y: location.at.y * k, scale: (location.at.scale ?? 1) * k },
    labelAt: [location.labelAt[0] * k, location.labelAt[1] * k],
    shortHangsFrom: location.shortHangsFrom && [location.shortHangsFrom[0] * k, location.shortHangsFrom[1] * k],
    shortStandsOn: location.shortStandsOn && [location.shortStandsOn[0] * k, location.shortStandsOn[1] * k],
    shortCentersOn: location.shortCentersOn && [location.shortCentersOn[0] * k, location.shortCentersOn[1] * k],
    shortReach: location.shortReach === undefined ? undefined : location.shortReach * k,
    leader: location.leader && [[location.leader[0][0] * k, location.leader[0][1] * k], [location.leader[1][0] * k, location.leader[1][1] * k]],
});

/** A superheavy is drawn this much larger than a 'Mech of 100 tons, so that its larger counts still fit at a size a bubble
 * can be read. */
const SUPERHEAVY_SCALE = 1.45;
/** A superheavy's second shell reaches this much lower under the pelvis than the first (in the biped's own units), and the center torso's label,
 * which stands under the pelvis, moves down with it. */
const SUPERHEAVY_PELVIS_DROP = 14;

const SUPERHEAVY_PARTS: Partial<Record<PartId, PartId>> = { head: "head-super", "torso-center": "torso-center-super", "torso-center-trunk": "torso-center-trunk-super", "torso-side": "torso-side-super" };

const withParts = (layout: IDollLayout, swap: (location: IDollLocation) => IDollLocation): IDollLayout =>
    ({ ...layout, front: layout.front.map(swap), rear: layout.rear.map(swap) });

const swapped = (to: Partial<Record<PartId, PartId>>) => (location: IDollLocation): IDollLocation =>
    ({ ...location, part: to[location.part] ?? location.part });

const scaledMap = (d: string, k: number): string => mapPath(d, ([x, y]) => [x * k, y * k]);

/** The superheavy's head and broader shells, the whole figure larger. Applies to the biped and the tripod. */
const superheavy = (layout: IDollLayout): IDollLayout => {
    const swapParts = swapped(SUPERHEAVY_PARTS);
    const underPelvis = (location: IDollLocation): IDollLocation => location.part !== "torso-center" ? location : {
        ...location,
        labelAt: [location.labelAt[0], location.labelAt[1] + SUPERHEAVY_PELVIS_DROP],
        shortHangsFrom: location.shortHangsFrom && [location.shortHangsFrom[0], location.shortHangsFrom[1] + SUPERHEAVY_PELVIS_DROP],
    };
    const scaled = withParts(layout, (location) => scaleLocation(swapParts(underPelvis(location)), SUPERHEAVY_SCALE));
    const guide = layout.guide ?? FRONT_GUIDE;
    return { ...scaled, guide: { armor: scaledMap(guide.armor, SUPERHEAVY_SCALE), other: scaledMap(guide.other, SUPERHEAVY_SCALE), cross: scaledMap(guide.cross, SUPERHEAVY_SCALE) } };
};

const ALL_USES = ["armor", "structure", "transfer"] as const;

/** On a Land-Air 'Mech: how much further out a shield's short label hangs, how much further out a shield stands beyond a
 * fixed wing, and how much lower the fighter-mode picture stands, under the shield on the right arm. */
const SHIELD_LABEL_OUT_LAM = 40;
const SHIELD_OUT_WING = 90;
const INSET_UNDER_SHIELD = 620;

/** A decoration and its twin turned over on the other side. */
const pair = (id: string, decor: IDecor, behind: boolean): IDollExtra[] => [
    { id: `${id}-left`, decor, at: { x: 0, y: 0 }, behind, uses: [...ALL_USES] },
    { id: `${id}-right`, decor, at: { x: 0, y: 0, mirror: true }, behind, uses: [...ALL_USES] },
];

/** The rotor blades, edge on, across the back behind the head. */
const rotorBehind = (): IDollExtra => ({ id: "rotor", decor: ROTOR, at: { x: 0, y: 0 }, behind: true, uses: [...ALL_USES] });

/** Under a rotor the names over the shoulders stand this much higher, and their codes (and a shield's, which reads as one row with its arm's)
 * stand on a line just over the mast head, so that no blade crosses a count however small the figure is drawn. */
const ROTOR_CLEAR = { raise: 14, stand: 130 } as const;
const OVER_THE_SHOULDERS = new Set(["la", "ra", "lt", "rt"]);

const clearOfRotor = (location: IDollLocation): IDollLocation => {
    const [x, y] = location.labelAt;
    if (OVER_THE_SHOULDERS.has(location.loc) && (location.part === "arm" || location.part === "arm-cap" || location.part === "torso-side")) {
        return { ...location, labelAt: [x, y - ROTOR_CLEAR.raise], shortStandsOn: [(location.shortHangsFrom ?? location.labelAt)[0], ROTOR_CLEAR.stand] };
    }
    return location.part === "shield" && location.shortHangsFrom ? { ...location, shortStandsOn: [location.shortHangsFrom[0], ROTOR_CLEAR.stand] } : location;
};

/** A VTOLAM: the biped with the folded rotor across its back, keeping the standard head. */
const vtolam = (layout: IDollLayout): IDollLayout => ({ ...withParts(layout, clearOfRotor), extras: [...(layout.extras ?? []), rotorBehind()] });

/** A shuttle LAM: the biped with its wings folded into its back, their tops showing over the shoulders, keeping its own head. The wings are drawn
 * at the figure's own size (a superheavy's are as much larger as it is) and stand between the names over the shoulders, so no label moves. */
const backWinged = (layout: IDollLayout): IDollLayout => {
    const scale = layout.front.find((location) => location.loc === "lt")?.at.scale ?? 1;
    const wing = (id: string, mirror: boolean): IDollExtra => ({ id, decor: BACK_WING, at: { x: 0, y: 0, scale, ...(mirror ? { mirror } : {}) }, behind: true, uses: [...ALL_USES] });
    return { ...layout, extras: [...(layout.extras ?? []), wing("wing-back-left", false), wing("wing-back-right", true)] };
};

const QUAD_WING = { inward: 46, down: 22 } as const;
const QUAD_REAR_DOWN = 34;

/** A location `down` further down, its labels with it. */
const lowered = (location: IDollLocation, down: number): IDollLocation => {
    const lower = (point: BubblePoint | undefined): BubblePoint | undefined => point && [point[0], point[1] + down];
    return {
        ...location,
        at: { ...location.at, y: location.at.y + down },
        labelAt: [location.labelAt[0], location.labelAt[1] + down],
        shortHangsFrom: lower(location.shortHangsFrom),
        shortStandsOn: lower(location.shortStandsOn),
        shortCentersOn: lower(location.shortCentersOn),
    };
};

/** The Land-Air 'Mech family, on the biped (the winged kind on the quad too): a canopy head, and wings, a rotor or a fighter-mode picture beside the figure.
 * The wings and the rotor stand out above the arms' labels, which move out to leave them room. */
const landAir = (layout: IDollLayout, kind: NonNullable<IDollVariant["lam"]>): IDollLayout => {
    const moveArmLabels = (location: IDollLocation): IDollLocation =>
        location.loc === "la" || location.loc === "ra" ? { ...location, labelAt: [location.labelAt[0] + (location.loc === "la" ? -28 : 28), location.labelAt[1]] } : location;
    // Under folded wings the arm labels stand further out, so a shield's short label, which hangs in the same row at the sheet's
    // size, hangs further out too. A fixed wing reaches out past the arm, so there the whole shield stands beyond its tip.
    const moveShield = (location: IDollLocation): IDollLocation => {
        if (location.part !== "shield" && location.part !== "shield-absorb") return location;
        const side = location.at.x < 0 ? -1 : 1;
        const hang = location.shortHangsFrom;
        if (kind !== "partial-wing") return location.part === "shield" && hang ? { ...location, shortHangsFrom: [hang[0] + side * SHIELD_LABEL_OUT_LAM, hang[1]] } : location;
        const dx = side * SHIELD_OUT_WING;
        return { ...location, at: { ...location.at, x: location.at.x + dx }, labelAt: [location.labelAt[0] + dx, location.labelAt[1]], shortHangsFrom: hang && [hang[0] + dx, hang[1]] };
    };
    const canopy = swapped({ head: "head-canopy" });
    const landed = withParts(layout, (location) => canopy(kind === "vtol" ? clearOfRotor(location) : moveShield(moveArmLabels(location))));
    // The fighter-mode picture stands right of the figure: beside the leg, under the shield, when the right arm carries one.
    const insetDown = layout.front.some((location) => location.loc === "rsh") ? INSET_UNDER_SHIELD : 0;
    // The four-legged body has wide side torsos and no arms: its wings stand further in, their roots behind the shoulders, and its rear torsos stand
    // lower, clear of the names under the feet of a figure drawn small to leave the picture room.
    const quad = layout.id === "quad";
    const wings = pair("wing-folded", FOLDED_WING, true).map((extra) => (quad ? { ...extra, at: { ...extra.at, x: extra.at.mirror ? -QUAD_WING.inward : QUAD_WING.inward, y: QUAD_WING.down } } : extra));
    const rear = quad ? landed.rear.map((location) => lowered(location, QUAD_REAR_DOWN)) : landed.rear;
    const extras: IDollExtra[] =
        kind === "vtol" ? [rotorBehind()]
        : kind === "partial-wing" ? pair("wing-fixed", FIXED_WING, true)
        : [...wings, { id: "fighter-inset", decor: quad ? FIGHTER_INSET_QUAD : kind === "space" ? FIGHTER_INSET_SPACE : FIGHTER_INSET, at: { x: 0, y: insetDown }, behind: false, uses: ["armor"] }];
    return { ...landed, rear, extras: [...(layout.extras ?? []), ...extras] };
};

/** A pod under the foot of every leg of the figure: tracks on any layout, wheels (QuadVee) on the front-view ones. */
const withPods = (layout: IDollLayout, kind: "tracks" | "wheels"): IDollLayout => {
    // A pod hangs below the foot and, from above, reaches past it: the label that sits under a foot moves down and a side
    // label out, clear of it.
    const clear = (location: IDollLocation): IDollLocation => {
        if (!PARTS[location.part].foot) return location;
        const [x, y] = location.labelAt;
        const hang = location.shortHangsFrom;
        if (layout.view === "top") {
            const out = location.labelAnchor === "end" ? -POD_CLEARANCE_TOP : POD_CLEARANCE_TOP;
            return { ...location, labelAt: [x + out, y], shortHangsFrom: hang && [hang[0] + out, hang[1]] };
        }
        return location.labelAnchor === "middle" ? { ...location, labelAt: [x, y + POD_CLEARANCE_FRONT], shortHangsFrom: hang && [hang[0], hang[1] + POD_CLEARANCE_FRONT] } : location;
    };
    // Feet that stand closer together than a pod is wide (a tripod has them): the pod drawn later lies over the end of the one drawn before it,
    // whose road wheels keep to the part of it that still shows.
    const stands = layout.front.flatMap((location) => {
        const part = PARTS[location.part];
        if (!part.foot) return [];
        const scale = location.at.scale ?? 1;
        return [{ x: placePoint(part.foot, location.at)[0], half: frontPodWidth(part.footWidth ?? 150) * scale / 2, scale }];
    });
    const shows = (index: number): number => {
        const own = stands[index];
        if (!own) return Infinity;
        return Math.min(own.half, ...stands.slice(index + 1).map((later) => Math.abs(later.x - own.x) - later.half)) / own.scale;
    };
    let feet = 0;
    const extras = layout.front.flatMap((location): IDollExtra[] => {
        const part = PARTS[location.part];
        if (!part.foot) return [];
        const decor = layout.view === "top"
            ? topPod(part.foot, part.footDir ?? [0, 1])
            : frontPod(kind, part.foot, part.footWidth ?? 150, shows(feet));
        feet += 1;
        return [{ id: `pod-${location.loc}`, decor, at: location.at, behind: false, uses: [...ALL_USES] }];
    });
    // Labels moved down make the rear torsos below them move down too.
    const rear = layout.view === "front" ? layout.rear.map((location) => lowered(location, POD_CLEARANCE_FRONT)) : layout.rear;
    return { ...layout, front: layout.front.map(clear), rear, extras: [...(layout.extras ?? []), ...extras] };
};

const POD_CLEARANCE_FRONT = 30;
const POD_CLEARANCE_TOP = 40;

// ---- Arms: two or four, on any layout. The layouts with arms already (biped, tripod, monoped, legless) keep their pair for
// two; the others (quad, pentapod, hexapod, octopod) gain one. Four arms are an upper pair and a lower pair. The arms are
// doll locations only (la ra, and la2 ra2 for the lower pair): no record configuration has them yet. Their points are the
// biped's arm figures; the rules do not cover them, so each arm's damage going to the torso on its side is provisional.

type ArmCount = NonNullable<IDollVariant["arms"]>;

const leftArm = (loc: string, part: PartId, at: IPlacement, label: string[], labelAt: BubblePoint, labelAnchor: IDollLocation["labelAnchor"], hang?: BubblePoint): IDollLocation =>
    ({ loc, part, at, label, labelAt, labelAnchor, shortHangsFrom: hang, transfersTo: "lt" });

const armNames = (count: ArmCount, row: "upper" | "lower"): [string[], string[]] =>
    count === 2 ? [["LEFT", "ARM"], ["RIGHT", "ARM"]] : row === "upper" ? [["UPPER", "LEFT", "ARM"], ["UPPER", "RIGHT", "ARM"]] : [["LOWER", "LEFT", "ARM"], ["LOWER", "RIGHT", "ARM"]];

/** The pair of arms whose left one is `left`, the right the same turned over. */
const armPair = (left: IDollLocation, row: "upper" | "lower", count: ArmCount): IDollLocation[] => {
    const [leftLabel, rightLabel] = armNames(count, row);
    const suffix = row === "lower" ? "2" : "";
    return [{ ...left, label: leftLabel, loc: `la${suffix}` }, mirrored({ ...left, label: leftLabel, loc: `la${suffix}` }, `ra${suffix}`, rightLabel, "rt")];
};

/** Where an arm seen from the front hangs: the shoulder (where the arm drawing's pivot lands) and its size. */
interface IArmSpot {
    x: number;
    y: number;
    s: number;
}

/** The arm positions per body: the biped-like bodies (which already have a pair for two arms) take a lower pair outside the
 * upper one for four; a quad's arms stand outside its front legs, so for both counts a strut drawn behind the arm joins each
 * shoulder to the torso. Each lower pair sits outside the upper pair's forearm, since the two cannot both hang beside the same
 * flank. */
const FRONT_ARMS: Record<"body" | "quad", Partial<Record<ArmCount, { upper: IArmSpot; lower?: IArmSpot }>>> = {
    body: { 4: { upper: { x: -256, y: 230, s: 0.8 }, lower: { x: -342, y: 380, s: 0.68 } } },
    quad: {
        2: { upper: { x: -336, y: 195, s: 0.9 } },
        4: { upper: { x: -336, y: 195, s: 0.9 }, lower: { x: -422, y: 330, s: 0.8 } },
    },
};

/** A shoulder strut from under the torso flank out to an arm's pauldron, drawn behind both. */
const strut = (arm: IArmSpot): IDecor => {
    const reach = arm.x + 38 * arm.s + 4, mid = arm.y + 5;
    const plate = slab(-200, mid - 12, reach, mid + 12, 5);
    return { bounds: plate, draw: (pen) => outline(polygonPath(plate), pen) };
};

const frontArms = (layout: IDollLayout, count: ArmCount): IDollLayout => {
    const set = FRONT_ARMS[layout.id === "quad" ? "quad" : "body"][count];
    if (!set) return layout;
    // The upper label stands left of the pauldron (hanging above it at the sheet's size); the lower one under the hand.
    const upperAt = set.upper;
    const upperEdge = upperAt.x - 66 * upperAt.s - 16;
    const upperLines = count === 4 ? 3 : 2;
    const upper = leftArm("la", "arm", { x: upperAt.x, y: upperAt.y, scale: upperAt.s }, [], [upperEdge, upperAt.y - 8 - (upperLines - 1) * 0], "end", [upperEdge, upperAt.y - 40 * upperAt.s - 112]);
    const arms = [...armPair(upper, "upper", count)];
    const extras: IDollExtra[] = layout.id === "quad" ? [...pair("strut-upper", strut(upperAt), true)] : [];
    if (count === 4 && set.lower) {
        const l = set.lower;
        const underHand = l.y + 470 * l.s;
        arms.push(...armPair(leftArm("la2", "arm", { x: l.x, y: l.y, scale: l.s }, [], [l.x - 20, underHand + 16], "middle", [l.x - 20, underHand + 8]), "lower", count));
        extras.push(...pair("strut-lower", strut(l), true));
    }
    const rest = layout.front.filter((location) => location.loc !== "la" && location.loc !== "ra");
    const at = rest.findIndex((location) => location.loc === "ct");
    const cut = at < 0 ? rest.length : at;
    return { ...layout, front: [...rest.slice(0, cut), ...arms, ...rest.slice(cut)], extras: [...(layout.extras ?? []), ...extras] };
};

/** Arms seen from above reach forward from the front of the hull, either side of the head: the upper pair from the inner front
 * corners of the flanks, a lower pair from the outer corners, fanned out so that neither meets the other, the head or the
 * first pair of legs. */
const topArms = (layout: IDollLayout, count: ArmCount): IDollLayout => {
    const tip = (at: IPlacement): BubblePoint => placePoint(PARTS["top-arm"].tip ?? [0, 0], at);
    const upperAt: IPlacement = { x: -110, y: HULL_TOP, rotate: -4, scale: 0.7 };
    const [ux, uy] = tip(upperAt);
    const lines = count === 4 ? 3 : 2;
    const upper = leftArm("la", "top-arm", upperAt, [], [ux, uy - 12 - (lines - 1) * 22], "middle", [ux - 70, uy - 170]);
    const arms: IDollLocation[] = [...armPair(upper, "upper", count)];
    if (count === 4) {
        const lowerAt: IPlacement = { x: -165, y: HULL_TOP + 2, rotate: -38, scale: 0.72 };
        const [lx, ly] = tip(lowerAt);
        arms.unshift(...armPair(leftArm("la2", "top-arm", lowerAt, [], [lx - 34, ly - 30], "end", [lx - 34, ly - 110]), "lower", count));
    }
    // With four arms the first pair of legs steps back, so that the lower arms do not cross its thighs.
    const back = (location: IDollLocation): IDollLocation => location.loc === "l1" || location.loc === "r1" || location.loc === "fll" || location.loc === "frl" ? {
        ...location,
        at: { ...location.at, y: location.at.y + 55 },
        labelAt: [location.labelAt[0], location.labelAt[1] + 55],
        shortHangsFrom: location.shortHangsFrom && [location.shortHangsFrom[0], location.shortHangsFrom[1] + 55],
    } : location;
    return { ...layout, front: [...arms, ...(count === 4 ? layout.front.map(back) : layout.front)] };
};

/** The five-legged body's two arms reach forward from the front-left and front-right face torsos, either side of the
 * forward point. Four arms do not fit there without meeting the torso labels, so the pentapod takes two at most. */
const pentapodArms = (layout: IDollLayout): IDollLayout => {
    const a = -126 * Math.PI / 180;
    const along = 40;
    const shoulder: BubblePoint = [
        STAR_AT[0] + Math.cos(a) * STAR_FACE[1] - Math.sin(a) * along,
        STAR_AT[1] + Math.sin(a) * STAR_FACE[1] + Math.cos(a) * along,
    ];
    const at: IPlacement = { x: shoulder[0], y: shoulder[1], rotate: -4, scale: 0.7 };
    const [tx, ty] = placePoint(PARTS["top-arm"].tip ?? [0, 0], at);
    const arm = leftArm("la", "top-arm", at, [], [tx - 14, ty - 52], "middle", [tx - 150, ty - 175]);
    return { ...layout, front: [...armPair(arm, "upper", 2), ...layout.front] };
};

const withArms = (layout: IDollLayout, count: ArmCount): IDollLayout => {
    if (layout.id === "pentapod") return pentapodArms(layout);
    if (layout.id === "hexapod" || layout.id === "octopod") return topArms(layout, count);
    if (layout.view !== "front" || layout.id.startsWith("micro")) return layout;
    // A biped-like body that already has its pair keeps it for two arms.
    if (count === 2 && layout.front.some((location) => location.loc === "la")) return layout;
    return frontArms(layout, count);
};

// ---- Shields: a shield location beside the arm that carries it, outside it, on every layout that has arms. Of four arms the
// outer one of the side (the lower pair) carries it, since nothing can stand beside the inner one; no record has four arms
// yet, so which arm holds the shield is the doll's own choice until the rules say. A shield is two doll locations, both on
// the armor diagram only and neither a button: the Damage Capacity boxes (lsh, rsh: circles) and the Damage Absorbance boxes
// (lsha, rsha: diamonds). The published sheets were read for the arrangement: the shield outside the arm, DC above DA,
// nothing on the internal structure or damage transfer diagrams.

/** How far the arm seen from the front reaches from its pivot, in its own units: its outer edge and the top of its pauldron. */
const ARM_REACH = { out: 80, up: 64 } as const;
/** The arm seen from above: how long it is to its tip and half its width. */
const TOP_ARM = { length: 284, half: 40 } as const;
/** A shield beside an arm seen from above is this share of the arm's own scale, so that a full large shield is still read. */
const TOP_SHIELD_SCALE = 0.74;
/** How far past the hand a shield seen from above reaches, so that its near end clears the first leg: little beside the one
 * pair of arms of a six- or eight-legged body, more beside the lower pair of four, most on the five-legged body, whose
 * front legs stand right beside its arms. */
const TOP_SHIELD_PAST = { hull2: 50, hull4: 90, star: 166 } as const;

interface IShieldSpot {
    at: IPlacement;
    anchor: IDollLocation["labelAnchor"];
    label: BubblePoint;
    hang: BubblePoint;
    absorbLabel: BubblePoint;
    absorbHang: BubblePoint;
    /** Where the carrying arm's own label moves to, out of the shield's way. */
    arm?: { labelAt?: BubblePoint; shortHangsFrom?: BubblePoint };
}

/** The shield beside a left arm seen from the front: upright, its top a little below the pauldron's, its name over it and
 * the absorbance count under it. `u` is the labels' scale. */
const frontShield = (arm: IDollLocation, u: number): IShieldSpot => {
    const s = arm.at.scale ?? 1, k = Math.max(s, 0.85 * u);
    const top = arm.at.y - ARM_REACH.up * s + 40 * u;
    const cx = arm.at.x - ARM_REACH.out * s - (16 + SHIELD.half) * k;
    const bottom = top + SHIELD.length * k;
    // An arm whose label stands left of its pauldron (a quad's) gives that place to the shield: the label moves over the pauldron.
    const over = arm.at.x + 40 * s;
    // At the sheet's size the shield's code hangs level with its arm's, where that is above the shield, so the two read as one row.
    const level = arm.labelAnchor === "end" && arm.shortHangsFrom ? arm.shortHangsFrom[1] : arm.labelAt[1] - 32 * u;
    return {
        at: { x: cx, y: top, scale: k },
        anchor: "middle",
        label: [cx, top - 56 * u],
        hang: [cx - 14 * u, level < top - 90 * u ? level : top - 100 * u],
        absorbLabel: [cx, bottom + 26 * u],
        absorbHang: [cx, bottom + 8 * u],
        arm: arm.labelAnchor === "end" ? {
            labelAt: [over, top - 40 * u - 14 - (arm.label.length - 1) * 22],
            shortHangsFrom: arm.shortHangsFrom && [over, arm.shortHangsFrom[1]],
        } : undefined,
    };
};

/** The shield beside a left arm seen from above: lying along the arm on its outer side, reaching past the hand, its labels
 * left of its outer edge. */
const topShield = (arm: IDollLocation, kind: keyof typeof TOP_SHIELD_PAST): IShieldSpot => {
    const s = arm.at.scale ?? 1, k = s * TOP_SHIELD_SCALE;
    const out = TOP_ARM.half * s + 16 + SHIELD.half * k;
    const [x, y] = placePoint([-out, -TOP_ARM.length * s - TOP_SHIELD_PAST[kind]], { x: arm.at.x, y: arm.at.y, rotate: arm.at.rotate });
    const at: IPlacement = { x, y, rotate: arm.at.rotate, scale: k };
    const edge = (along: number): BubblePoint => placePoint([-SHIELD.half, along], at);
    const [tx, ty] = placePoint(PARTS["top-arm"].tip ?? [0, 0], arm.at);
    const [nameX, nameY] = edge(0), [countX, countY] = edge(330), [innerX, innerY] = placePoint([SHIELD.half, 0], at);
    return {
        at,
        anchor: "end",
        label: [nameX - 8, nameY + 12],
        // At the sheet's size the code stands over the far end and the absorbance count left of it, under one another.
        hang: [innerX, Math.min(nameY, innerY) - 105],
        absorbLabel: [countX - 8, countY + 6],
        absorbHang: [nameX - 8, nameY + 10],
        arm: kind === "hull2" ? { labelAt: [tx + 24, ty - 34], shortHangsFrom: [tx + 40, ty - 170] }
            : kind === "hull4" ? { labelAt: [tx + 71, ty - 86], shortHangsFrom: [tx + 46, ty - 116] }
            : { labelAt: [tx + 26, ty - 52], shortHangsFrom: [tx + 30, ty - 125] },
    };
};

const SHIELD_ONLY = { uses: ["armor"], fixed: true } satisfies Partial<IDollLocation>;

const withShields = (layout: IDollLayout, shields: NonNullable<IDollVariant["shields"]>): IDollLayout => {
    // The left arm that carries: the outer one of two on a side. The right side is the left one turned over.
    const carrier = (side: "l" | "r"): IDollLocation | undefined =>
        layout.front.find((location) => location.loc === `${side}a2`) ?? layout.front.find((location) => location.loc === `${side}a`);
    const left = carrier("l");
    if (!left || (left.part !== "arm" && left.part !== "top-arm")) return layout;
    const spot = layout.view === "front" ? frontShield(left, layout.labelScale ?? 1)
        : topShield(left, layout.id === "pentapod" ? "star" : left.loc === "la2" ? "hull4" : "hull2");
    const capacity: IDollLocation = { loc: "lsh", part: "shield", at: spot.at, label: ["LEFT", "SHIELD", "DC"], labelAt: spot.label, labelAnchor: spot.anchor, shortHangsFrom: spot.hang };
    const absorb: IDollLocation = { loc: "lsha", part: "shield-absorb", at: spot.at, label: ["DA"], labelAt: spot.absorbLabel, labelAnchor: spot.anchor, shortHangsFrom: spot.absorbHang };
    const added: IDollLocation[] = [];
    const moved = new Map<string, IDollLocation>();
    if (shields.left) {
        added.push({ ...capacity, ...SHIELD_ONLY }, { ...absorb, ...SHIELD_ONLY, marks: "diamond", shortLabel: ["DA", ""] });
        if (spot.arm) moved.set(left.loc, { ...left, labelAt: spot.arm.labelAt ?? left.labelAt, shortHangsFrom: spot.arm.shortHangsFrom ?? left.shortHangsFrom });
    }
    const right = carrier("r");
    if (shields.right && right) {
        added.push(
            { ...mirrored(capacity, "rsh", ["RIGHT", "SHIELD", "DC"]), ...SHIELD_ONLY },
            { ...mirrored(absorb, "rsha", ["DA"]), ...SHIELD_ONLY, marks: "diamond", shortLabel: ["DA", ""] },
        );
        const flip = (point: BubblePoint | undefined): BubblePoint | undefined => point && [-point[0], point[1]];
        if (spot.arm) moved.set(right.loc, { ...right, labelAt: flip(spot.arm.labelAt) ?? right.labelAt, shortHangsFrom: flip(spot.arm.shortHangsFrom) ?? right.shortHangsFrom });
    }
    return { ...layout, front: [...added, ...layout.front.map((location) => moved.get(location.loc) ?? location)] };
};

// ---- Rear torsos as large as the front ones, for a design whose rear armor has a maximum of its own (rules/mech.ts `rearArmorOwnMaximum`): the
// rule of Battledroids, the Second Edition and the 1987 Manual, whose sheets draw the back of the torso at the front's size. Each rear torso is its
// front torso's back: the same plates under a back's drawing (parts-front.tsx, Backs; parts-top.tsx, the aft hull), filled as the front's are, so
// a rear as full as the front is the same circles at the same spacing. The three stand as the front torsos do, moved down to where the small rear
// torsos start, so whatever stood clear above those (feet, leg labels) is as clear of these. A side torso's name stands beside it, outside, as the
// small one's did, and the center torso's under its foot.

interface IBack {
    /** The part that draws the back of the front torso part. */
    part: PartId;
    /** Where the name goes, in the part's own drawing units: for a side torso the end of its first line, beside the shoulder and clear of the
     * shell (no further out than the small rear torso's name stood, so the figure is drawn no smaller for it); for a center torso the foot of the
     * shell on the center line, which the name stands under. */
    name: BubblePoint;
    /** Where a side torso's short name (its code, at the sheet's size, where two lines are taller than the shoulder) hangs from: beside the
     * fins, clear of their tips. Without it the short name stands where the name does. */
    hang?: BubblePoint;
}

/** A hull seen from above: the stern vent hangs 26 under the spine's last plate, which ends 20 short of its row of 150. */
const hullBacks = (rows: 2 | 3 | 4): Partial<Record<PartId, IBack>> => ({
    [`hull-center-${rows}`]: { part: `hull-aft-center-${rows}`, name: [0, rows * 150 - 20 + 26] },
    [`hull-flank-${rows}`]: { part: `hull-aft-flank-${rows}`, name: [-200, 46] },
});

const BACKS: Partial<Record<PartId, IBack>> = {
    "torso-center": { part: "torso-center-back", name: [0, 604] },
    "torso-center-trunk": { part: "torso-center-trunk-back", name: [0, 488] },
    "torso-center-legless": { part: "torso-center-legless-back", name: [0, 750] },
    "torso-side": { part: "torso-side-back", name: [-240, 214], hang: [-264, 284] },
    "torso-side-wide": { part: "torso-side-wide-back", name: [-240, 214], hang: [-264, 284] },
    // A superheavy's second shell stands a little further out than the first.
    "torso-center-super": { part: "torso-center-back-super", name: [0, 618] },
    "torso-center-trunk-super": { part: "torso-center-trunk-back-super", name: [0, 498] },
    "torso-side-super": { part: "torso-side-back-super", name: [-246, 214], hang: [-270, 284] },
    ...hullBacks(2), ...hullBacks(3), ...hullBacks(4),
};

/** How far under a shell's foot a name's first line stands, and where a short name (the code, at the sheet's size) hangs from. */
const NAME_UNDER = { line: 30, hang: 10 } as const;
/** How much lower than the small rear torsos the large ones start on a body seen from the front. */
const SHOULDER_ROOM = 24;

const REAR_OF_FRONT: [string, string][] = [["ltr", "lt"], ["rtr", "rt"], ["ctr", "ct"]];

const withFullRear = (layout: IDollLayout): IDollLayout => {
    const pairs = REAR_OF_FRONT.flatMap(([rearLoc, frontLoc]) => {
        const rear = layout.rear.find((location) => location.loc === rearLoc), front = layout.front.find((location) => location.loc === frontLoc);
        const back = front ? BACKS[front.part] : undefined;
        return rear && front && back ? [{ rear, front, back }] : [];
    });
    // A layout with no rear torsos (the five-legged body) or with a torso that has no back drawn keeps what it has.
    if (pairs.length !== REAR_OF_FRONT.length || pairs.length !== layout.rear.length) return layout;
    const ysOf = (locations: IDollLocation[]): number[] =>
        locations.flatMap((location) => PARTS[location.part].plates.flat().map((point) => placePoint(point, location.at)[1]));
    const scale = pairs[0]?.front.at.scale ?? 1;
    // Seen from the front a shoulder rises higher and further out than the small plate's corner did, right under a label that hangs below a foot
    // (a quad's front leg, at the sheet's size): the group stands that much lower.
    const drop = Math.min(...ysOf(layout.rear)) - Math.min(...ysOf(pairs.map(({ front }) => front))) + (layout.view === "front" ? SHOULDER_ROOM * scale : 0);
    const rear = pairs.map(({ rear: small, front, back }): IDollLocation => {
        const at: IPlacement = { ...front.at, y: front.at.y + drop };
        const [px, py] = PART_PIVOTS[back.part];
        const placed = ([x, y]: BubblePoint): BubblePoint => placePoint([x - px, y - py], at);
        const [x, y] = back.name;
        const large = { ...small, part: back.part, at, fillsLike: front.loc };
        return small.loc === "ctr"
            ? { ...large, labelAt: placed([x, y + NAME_UNDER.line]), labelAnchor: "middle", shortHangsFrom: placed([x, y + NAME_UNDER.hang]) }
            : { ...large, labelAt: placed(back.name), labelAnchor: at.mirror ? "start" : "end", shortHangsFrom: back.hang && placed(back.hang) };
    });
    // The blueprint pen's center line runs through the rear torsos, from a little above them to a little below.
    const guide = layout.guide ?? FRONT_GUIDE;
    const ys = ysOf(rear);
    const armor = `${guide.other} M 0,${round(Math.min(...ys) - 26 * scale)} L 0,${round(Math.max(...ys) + 30 * scale)}`;
    return { ...layout, rear, guide: { ...guide, armor } };
};

/** The layout with the variant's swaps and additions; the layout itself when it has none. */
export const applyVariant = (layout: IDollLayout, variant: IDollVariant): IDollLayout => {
    let out = layout;
    if (variant.arms) out = withArms(out, variant.arms);
    // An armless body carries no shield. The editor offers the armless option to a biped and a tripod, which share the arm and torso drawings,
    // so both take the shoulder cap.
    const armless = variant.armless && (layout.id === "biped" || layout.id === "tripod");
    if (variant.shields && !armless) out = withShields(out, variant.shields);
    if (variant.superheavy && (layout.id === "biped" || layout.id === "tripod")) out = superheavy(out);
    if (armless) out = withParts(out, swapped({ arm: "arm-cap" }));
    if (variant.lam && (layout.id === "biped" || (layout.id === "quad" && variant.lam === "lam"))) out = landAir(out, variant.lam);
    if (variant.vtolam && layout.id === "biped") out = vtolam(out);
    if (variant.backWings && layout.id === "biped") out = backWinged(out);
    if (variant.pods) out = withPods(out, variant.pods);
    // Last, so that the backs are those of the torsos as every other swap left them, where every other move left the rear torsos.
    if (variant.fullRear) out = withFullRear(out);
    return out;
};

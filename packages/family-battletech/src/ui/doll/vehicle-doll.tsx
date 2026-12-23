// Salvage Rights paper doll engine. GPL-3.0-or-later.
import React, { type JSX } from "react";
import { FigureDoll, figureBox, fitFigure, type FigureUse, type IFigureBox, type IFigureDollProps, type IFigureExtra, type IFigureLayout, type IFigureLocation, type IFigureUnit } from "./figure-doll";
import { bareDeck, chinTurret, emplacementGear, rotorHub, tandemRotorHubs, tandemRotorSpots, TANDEM_ROTORS, TANDEM_VTOL_HULL, turret, VEHICLE_HULLS, type IVehicleHull, type VehicleMotive } from "./parts-vehicle";

/*
 * The vehicle paper doll: a hull seen from above for each motive type, with the locations the unit lists. `unit.layout` is
 * the motive type (tracked, wheeled, hover, wige, vtol, naval, hydrofoil, submarine); the turrets come from the locations:
 * `t` is one turret (on a VTOL, the chin turret), `ft` and `bt` are a front and a rear turret, `t` with `t2`, `t3` and so on are a
 * ship's turrets in a row from the bow, and with none the deck is bare. Location codes: `f` front, `l` left side, `r` right side, `b` rear, `rot` rotor; a large vehicle whose sides are two
 * locations each lists `fl`, `fr`, `bl` and `br` in place of `l` and `r`. Armor and structure are the same figure, the
 * structure one drawn smaller by its frame. A VTOL with a rotor fore and aft has a hull of its own, under the layout id
 * `TANDEM_VTOL_LAYOUT`: its `rot` location is the two rotor heads together. `unit.fittings` names what else the hull carries
 * that is drawn and is no location: `EMPLACEMENT_FITTING`, the outriggers and recoil spades of a vehicle that locks down to fire.
 */

/** The layout id of a VTOL with a tandem rotor: no motive type, so it is not among `VEHICLE_LAYOUT_IDS`. */
export const TANDEM_VTOL_LAYOUT = "vtol-tandem";

/** The fitting that draws emplacement gear around a tracked or a wheeled hull (parts-vehicle.tsx). */
export const EMPLACEMENT_FITTING = "emplacement";

/** The names a motive type also goes by. */
const MOTIVE_ALIASES: Record<string, VehicleMotive> = { "naval-surface": "naval", "displacement-hull": "naval", "sub": "submarine", "wheel": "wheeled", "track": "tracked" };

export const VEHICLE_LAYOUT_IDS = Object.keys(VEHICLE_HULLS) as VehicleMotive[];

/** The hull a layout id draws: its own, or a tank's for one that is not known, so that a vehicle is always drawn. */
const hullFor = (layout: string): IVehicleHull => {
    if (layout === TANDEM_VTOL_LAYOUT) return TANDEM_VTOL_HULL;
    const id = Object.hasOwn(MOTIVE_ALIASES, layout) ? MOTIVE_ALIASES[layout] : layout;
    return (id !== undefined && Object.hasOwn(VEHICLE_HULLS, id) ? VEHICLE_HULLS[id as VehicleMotive] : undefined) ?? VEHICLE_HULLS.tracked;
};

/** Room in the middle column for a gun barrel ahead of a turret and, under a single turret, for its label. A single turret's name and count are two
 * lines, which stand on the column's foot: one line of both is wider than a slim hull's column. A hull whose sides are two locations each is drawn
 * smaller, for the three lines of a name in each of its corners, so its strip is taller: the type keeps its size on the sheet. */
const BARREL = { single: 64, dual: 40 };
const LABEL_STRIP = { single: 84, splitSingle: 100 };
/** How far under the column a single turret's name stands: in the gap between the column and the rear plate's outline. */
const TURRET_NAME_DROP = 4;
/** A front and a rear turret are named beside the hull, each level with its turret, the front one on the left and the rear one on the right: its
 * name and count on one line are wider than any column, and three lines under each turret would leave the turrets no room for their points.
 * `gap` is what parts one turret from the other, `out` how far beyond the drawing's reach a name stands, and `rise` how far over the turret's
 * middle its first line is, so that its three lines stand about level with it. */
const DUAL_TURRETS = { gap: 8, out: 16, rise: 25 };
/** How far under a rotor head's middle its name hangs, beyond the head's radius: its collar is 8 wider than the head. */
const ROTOR_NAME_DROP = 13;
/** How far under the hull's lowest point a rear corner's name hangs: a tank's tow hooks reach that far under the corners of its stern. */
const REAR_CORNER_DROP = 12;
/** The spacing of a tandem rotor's points while each head has one, in the hull's units. */
const ROTOR_SPOT_PITCH = 40;

const built = new Map<string, IFigureLayout>();

/** The figure a vehicle is drawn with: its hull, and what its locations put in the middle column. */
export const vehicleLayout = (unit: IFigureUnit): IFigureLayout => {
    const hull = hullFor(unit.layout);
    const has = (code: string): boolean => unit.locations.some((each) => each.code === code);
    const row = has("t") && has("t2") ? unit.locations.filter((each) => /^t[2-9]?$/.test(each.code)).map((each) => each.code) : [];
    const dual = has("ft") && has("bt"), single = !dual && row.length === 0 && has("t"), vtol = hull.motive === "vtol", tandem = hull.tandem === true, split = has("fl") || has("fr") || has("bl") || has("br");
    const gear = unit.fittings?.includes(EMPLACEMENT_FITTING) ? emplacementGear(hull) : undefined;
    const key = `${hull.motive}${tandem ? "-tandem" : ""}|${row.length > 0 ? `row${String(row.length)}` : dual ? 2 : single ? 1 : 0}|${has("rot") ? "rot" : ""}|${split ? "split" : ""}|${gear ? EMPLACEMENT_FITTING : ""}`;
    const known = built.get(key);
    if (known) return known;

    const { column, bowY, reach, bottom, top } = hull;
    // A name under the hull hangs from its own top, so that it stays under the stern and what is drawn there however small the hull is drawn. A
    // name in a rear corner hangs under whatever is lowest there: the hull, or the spades trailed from it.
    const under = Math.max(bottom, gear?.bottom ?? bottom);
    const chin = vtol && single;
    type Named = Pick<IFigureLocation, "label" | "labelAt" | "labelAnchor" | "labelStands" | "labelHangs">;
    // A name in a front corner of the drawing hangs from the drawing's top, or stands on the hull's shoulder where something is drawn under it there.
    const frontCorner = (x: number): Pick<Named, "labelAt" | "labelStands"> => hull.shoulder === undefined ? { labelAt: [x, top] } : { labelAt: [x, hull.shoulder], labelStands: true };
    // A VTOL's sides are named beside the cabin, between the blades: a tandem's lower down, between its fore blades and its aft ones.
    const sideLabel = (name: string): Named => vtol
        ? { label: [name, "SIDE", ""], labelAt: tandem ? [name === "LEFT" ? -214 : 214, 510] : [name === "LEFT" ? -204 : 204, 455], labelAnchor: name === "LEFT" ? "end" : "start" }
        : { label: [name, "SIDE", ""], ...frontCorner(name === "LEFT" ? -reach : reach), labelAnchor: name === "LEFT" ? "start" : "end" };
    const corner = (side: "LEFT" | "RIGHT", end: "FRONT" | "REAR"): Named => ({
        label: [end, side, ""], ...(end === "FRONT" ? frontCorner(side === "LEFT" ? -reach : reach) : { labelAt: [side === "LEFT" ? -reach : reach, under + REAR_CORNER_DROP], labelHangs: true }), labelAnchor: side === "LEFT" ? "start" : "end",
    });
    const locations: IFigureLocation[] = [
        {
            code: "f", part: hull.front, at: { x: 0, y: 0 }, label: ["FRONT"],
            ...(chin ? { labelAt: [-66, bowY - 26], labelAnchor: "end" } : { labelAt: [0, top - 16], labelAnchor: "middle" }),
        },
        {
            code: "b", part: hull.rear, at: { x: 0, y: 0 }, label: ["REAR"],
            // Beside a helicopter's tail boom; a tandem has none, and its rear is named under its stern as every other hull's is: between the legs
            // of its spades where it has them, and under their blades where two turrets' names beside the hull have it drawn too small for that.
            ...(vtol && !tandem ? { labelAt: [60, hull.sternY + 44], labelAnchor: "start" } : { labelAt: [0, gear && dual ? under : bottom], labelAnchor: "middle", labelHangs: true }),
        },
        ...(split ? [
            { code: "fl", part: hull.sideFront, at: { x: 0, y: 0 }, ...corner("LEFT", "FRONT") },
            { code: "fr", part: hull.sideFront, at: { x: 0, y: 0, mirror: true }, ...corner("RIGHT", "FRONT") },
            { code: "bl", part: hull.sideRear, at: { x: 0, y: 0 }, ...corner("LEFT", "REAR") },
            { code: "br", part: hull.sideRear, at: { x: 0, y: 0, mirror: true }, ...corner("RIGHT", "REAR") },
        ] satisfies IFigureLocation[] : [
            { code: "l", part: hull.side, at: { x: 0, y: 0 }, ...sideLabel("LEFT") },
            { code: "r", part: hull.side, at: { x: 0, y: 0, mirror: true }, ...sideLabel("RIGHT") },
        ] satisfies IFigureLocation[]),
    ];
    const extras: IFigureExtra[] = [{ id: "hull", decor: hull.shell, at: { x: 0, y: 0 }, behind: true }];
    // Over the running gear and under the plates: an outrigger's beam crosses the track it is run out over.
    if (gear) extras.push({ id: EMPLACEMENT_FITTING, decor: gear.decor, at: { x: 0, y: 0 }, behind: true });
    const width = column.half * 2, length = column.bottom - column.top;

    if (has("rot")) {
        const radius = Math.min(column.half - 8, 50);
        if (tandem) {
            // The two heads stand where the hull draws their blades; their one name is between them.
            const middle = (TANDEM_ROTORS.fore + TANDEM_ROTORS.aft) / 2, apart = TANDEM_ROTORS.aft - TANDEM_ROTORS.fore;
            locations.push({
                code: "rot", part: tandemRotorHubs(radius, apart), at: { x: 0, y: middle }, spots: { points: tandemRotorSpots(apart), pitch: ROTOR_SPOT_PITCH },
                label: ["ROTORS", ""], labelAt: [0, middle - 6], labelAnchor: "middle",
            });
        } else {
            const middle = (column.top + column.bottom) / 2;
            locations.push({ code: "rot", part: rotorHub(radius), at: { x: 0, y: middle }, label: ["ROTOR", ""], labelAt: [0, middle + radius + ROTOR_NAME_DROP], labelAnchor: "middle", labelHangs: true });
        }
    }
    if (chin) {
        locations.unshift({ code: "t", part: chinTurret(50), at: { x: 0, y: bowY - 58 }, label: ["TURRET"], labelAt: [66, bowY - 26], labelAnchor: "start" });
    } else if (single) {
        const top = column.top + BARREL.single;
        locations.push({ code: "t", part: turret(width, column.bottom - (split ? LABEL_STRIP.splitSingle : LABEL_STRIP.single) - top, BARREL.single), at: { x: 0, y: top }, label: ["TURRET", ""], labelAt: [0, column.bottom + TURRET_NAME_DROP], labelAnchor: "middle", labelStands: true });
    } else if (row.length > 0) {
        // A ship's turrets, bow to stern, named by their numbers to the left and the right in turn.
        const zone = length / row.length, barrel = Math.min(BARREL.dual, zone * 0.25), shell = zone - barrel - DUAL_TURRETS.gap;
        const out = reach + DUAL_TURRETS.out;
        row.forEach((code, i) => {
            const at = column.top + i * zone + barrel, left = i % 2 === 0;
            locations.push({
                code, part: turret(width, shell, barrel), at: { x: 0, y: at }, label: ["TURRET", String(i + 1), ""], labelAt: [left ? -out : out, at + shell / 2 - DUAL_TURRETS.rise], labelAnchor: left ? "end" : "start",
            });
        });
    } else if (dual) {
        const zone = length / 2, shell = zone - BARREL.dual - DUAL_TURRETS.gap;
        // Beyond everything drawn beside the hull, the jack pads of emplacement gear too.
        const out = Math.max(reach, gear?.reach ?? reach) + DUAL_TURRETS.out;
        const beside = (side: -1 | 1, from: number): Named => ({
            label: [side < 0 ? "FRONT" : "REAR", "TURRET", ""], labelAt: [side * out, from + shell / 2 - DUAL_TURRETS.rise], labelAnchor: side < 0 ? "end" : "start",
        });
        locations.push(
            { code: "ft", part: turret(width, shell, BARREL.dual), at: { x: 0, y: column.top + BARREL.dual }, ...beside(-1, column.top + BARREL.dual) },
            { code: "bt", part: turret(width, shell, BARREL.dual), at: { x: 0, y: column.top + zone + BARREL.dual }, ...beside(1, column.top + zone + BARREL.dual) },
        );
    } else if (!has("rot")) {
        extras.push({ id: "deck", decor: bareDeck(column.half, column.top, column.bottom), at: { x: 0, y: 0 }, behind: false });
    }

    const layout: IFigureLayout = {
        id: tandem ? TANDEM_VTOL_LAYOUT : hull.motive, kind: "Vehicle", locations, extras,
        bounds: chin ? [[-60, bowY - 142], [60, bowY - 142]] : undefined,
        guide: `M 0,${top - 34} L 0,${bottom + 10}`,
    };
    built.set(key, layout);
    return layout;
};

export type IVehicleDollProps = IFigureDollProps;

export default function VehicleDoll(props: IVehicleDollProps): JSX.Element {
    return <FigureDoll {...props} layout={vehicleLayout(props.unit)} testId="vehicle-doll" />;
}

/** The box the vehicle doll needs at a scale, and the largest scale at which it fits a room. */
export const vehicleDollBox = (unit: IFigureUnit, use: FigureUse, scale: number, labelSize?: number, short = false): IFigureBox =>
    figureBox(vehicleLayout(unit), unit, use, scale, labelSize, short);
export const fitVehicleDoll = (unit: IFigureUnit, use: FigureUse, width: number, height: number, labelSize?: number, short = false): { scale: number; box: IFigureBox } | undefined =>
    fitFigure(vehicleLayout(unit), unit, use, width, height, labelSize, short);

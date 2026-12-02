// The record sheet's picture: an outline of the unit's class, and beside it the armour the unit carries on each
// facing. The outlines are our own generic drawings, one per class, and not anyone's 'Mech design; a unit's own
// picture replaces its class outline when David's artwork arrives. Armour in this game is kept by facing, not by
// limb, so the diagram that matters is the compass of arcs: each wedge prints its Armour Value and its integrity,
// and says in words when it is worn or gone. The list under the pictures carries the same figures as text.
import type { ReactNode } from "react";
import { arcsFor, arcLabel } from "../rules/arcs";
import type { Arc, Defence, UnitClass, UnitDesign } from "../rules/types";

/** The right-hand half of a drawing that is the same on both sides. */
function Mirror({ children }: { readonly children: ReactNode }) {
  return <g transform="matrix(-1 0 0 1 320 0)">{children}</g>;
}

function MechLimbs() {
  return (
    <g>
      {/* pauldron, upper arm, the forearm's gun pod and its three barrels */}
      <path d="M68 46 l36 -10 l10 8 v26 l-8 8 h-30 l-8 -10 z" />
      <path d="M82 84 h20 l2 22 -4 4 h-14 l-6 -4 z" />
      <path d="M74 114 h32 l3 8 v32 l-5 6 h-26 l-6 -6 v-32 z" />
      <rect x="80" y="160" width="5" height="14" />
      <rect x="88" y="160" width="5" height="16" />
      <rect x="96" y="160" width="5" height="14" />
      {/* thigh, knee, shin and foot, set wide */}
      <path d="M122 140 h30 l2 6 -4 30 h-24 l-8 -6 z" />
      <path d="M114 180 h36 l4 7 -4 7 h-34 l-5 -7 z" />
      <path d="M110 198 h36 l2 8 v10 l-4 6 h-32 l-5 -6 z" />
      <path d="M98 224 h56 l4 5 v5 h-64 v-5 z" />
      <path className="tkf-doll__cut" d="M78 56 h26 M78 63 h26 M80 126 h20 M80 132 h20 M126 152 h20 M116 208 h24" />
    </g>
  );
}

function Mech() {
  return (
    <g>
      <path d="M150 28 h20 l5 7 v9 l-5 5 h-20 l-5 -5 v-9 z" />
      <path className="tkf-doll__glass" d="M151 35 h18 l3 3 -3 3 h-18 l-3 -3 z" />
      {/* the chest tapers to the waist; the cockpit sits in the centre torso in this game, so the hatch is drawn there */}
      <path d="M112 48 h96 l8 14 l-16 40 h-80 l-16 -40 z" />
      <path className="tkf-doll__glass" d="M148 60 h24 l4 10 -6 14 h-20 l-6 -14 z" />
      <path d="M140 104 h40 l-3 14 h-34 z" />
      <path d="M124 120 h72 l4 10 -12 10 h-56 l-12 -10 z" />
      <MechLimbs />
      <Mirror>
        <MechLimbs />
      </Mirror>
      <path className="tkf-doll__cut" d="M120 60 h18 M182 60 h18 M124 68 h12 M184 68 h12 M130 92 h60 M148 110 h24 M160 122 v14" />
    </g>
  );
}

function Vehicle() {
  return (
    <g>
      {/* roof gun: mount, barrel and muzzle; the front of the hull is on the right */}
      <path d="M146 100 l6 -16 h46 l6 16 z" />
      <rect x="202" y="88" width="66" height="5" />
      <rect x="264" y="86" width="9" height="9" />
      {/* cab and hull */}
      <path d="M50 148 l20 -32 h50 l8 -14 h88 l10 14 h30 l26 32 z" />
      <path d="M22 170 l8 -22 h260 l12 22 v14 l-8 8 h-264 l-8 -8 z" />
      <path className="tkf-doll__glass" d="M238 122 h16 l16 20 h-32 z" />
      <path className="tkf-doll__glass" d="M132 112 h32 v10 h-32 z M172 112 h32 v10 h-32 z M80 124 h30 v10 h-36 z" />
      <path className="tkf-doll__cut" d="M30 160 h262 M124 148 v-44 M214 148 v-44 M168 126 v22" />
      {[72, 156, 244].map((x) => (
        <g key={x}>
          <circle cx={x} cy="196" r="25" />
          <circle className="tkf-doll__cut" cx={x} cy="196" r="15" />
          <circle cx={x} cy="196" r="5" />
        </g>
      ))}
    </g>
  );
}

function Trooper({ x }: { readonly x: number }) {
  return (
    <g transform={`translate(${String(x)} 0)`}>
      <path d="M-11 86 a11 12 0 0 1 22 0 v8 h-22 z" />
      <rect className="tkf-doll__glass" x="-7" y="84" width="14" height="5" />
      <path d="M-15 98 h30 l3 8 v32 l-4 4 h-28 l-4 -4 v-32 z" />
      <rect x="-24" y="100" width="8" height="36" rx="3" />
      <rect x="16" y="100" width="8" height="30" rx="3" />
      <path className="tkf-doll__weapon" d="M-24 136 l40 -26 l4 5 -40 26 z" />
      <path d="M-14 144 h12 v54 h-14 z M2 144 h12 l2 54 h-14 z" />
      <rect x="-19" y="198" width="17" height="8" />
      <rect x="1" y="198" width="18" height="8" />
      <path className="tkf-doll__cut" d="M-11 116 h22 M-11 124 h22" />
    </g>
  );
}

function Infantry() {
  return (
    <g>
      {[52, 124, 196, 268].map((x) => (
        <Trooper key={x} x={x} />
      ))}
    </g>
  );
}

function AirHalf() {
  return (
    <g>
      <path d="M148 92 L54 102 v18 L148 126 z" />
      <ellipse cx="54" cy="112" rx="11" ry="26" />
      <circle className="tkf-doll__rotor" cx="54" cy="98" r="40" />
      <path d="M152 198 l-36 10 v10 l36 -4 z" />
    </g>
  );
}

function Air() {
  return (
    <g>
      {/* seen from above, nose up: fuselage, wing with a tilting rotor at each tip, tailplane */}
      <AirHalf />
      <Mirror>
        <AirHalf />
      </Mirror>
      <path d="M160 20 c11 0 15 20 15 42 v72 c0 30 -6 62 -15 78 c-9 -16 -15 -48 -15 -78 v-72 c0 -22 4 -42 15 -42 z" />
      <path className="tkf-doll__glass" d="M153 48 c0 -12 14 -12 14 0 v14 h-14 z" />
      <path className="tkf-doll__cut" d="M148 108 h24 M150 150 h20 M160 160 v40" />
    </g>
  );
}

function Spacecraft() {
  return (
    <g>
      {/* seen from the side, bow to the right: drive bells, hull, bridge, turrets and a radiator */}
      <path d="M26 98 l-16 -6 v28 l16 -4 z M26 124 l-16 -4 v28 l16 -6 z" />
      <path d="M22 120 l40 -28 h148 l30 -14 h42 l24 24 v36 l-24 24 h-42 l-30 -14 h-148 z" />
      <path d="M150 92 l6 -24 h36 l8 24 z" />
      <path d="M88 92 l4 -9 h18 l4 9 z M88 148 l4 9 h18 l4 -9 z" />
      <rect x="110" y="84" width="26" height="3" />
      <rect x="110" y="153" width="26" height="3" />
      <path className="tkf-doll__fin" d="M56 148 l-12 34 h34 l8 -34 z" />
      <path className="tkf-doll__glass" d="M160 74 h28 v6 h-28 z" />
      <path className="tkf-doll__glass" d="M72 116 h6 v4 h-6 z M88 116 h6 v4 h-6 z M104 116 h6 v4 h-6 z M120 116 h6 v4 h-6 z M136 116 h6 v4 h-6 z M152 116 h6 v4 h-6 z M168 116 h6 v4 h-6 z M184 116 h6 v4 h-6 z" />
      <path className="tkf-doll__cut" d="M100 96 v48 M140 96 v48 M180 96 v48 M212 84 v72 M246 82 v76" />
    </g>
  );
}

const SHAPES: Readonly<Record<UnitClass, () => ReactNode>> = {
  mech: Mech,
  infantry: Infantry,
  vehicle: Vehicle,
  air: Air,
  spacecraft: Spacecraft,
};

const CLASS_WORD: Readonly<Record<UnitClass, string>> = {
  mech: "'Mech, seen from the front",
  infantry: "Infantry squad",
  vehicle: "Ground vehicle, seen from the side",
  air: "Aircraft, seen from above",
  spacecraft: "Spacecraft, seen from the side",
};

// --- the compass of arcs -------------------------------------------------------------------------------------------

const point = (radius: number, degrees: number): string => {
  const angle = ((degrees - 90) * Math.PI) / 180;
  return `${(100 + radius * Math.cos(angle)).toFixed(1)} ${(100 + radius * Math.sin(angle)).toFixed(1)}`;
};

/** A ring segment between two bearings (0 is straight ahead, clockwise), from the inner radius to the outer. */
const wedge = (from: number, to: number, inner: number, outer: number): string =>
  `M${point(outer, from)} A${String(outer)} ${String(outer)} 0 ${to - from > 180 ? "1" : "0"} 1 ${point(outer, to)} ` +
  `L${point(inner, to)} A${String(inner)} ${String(inner)} 0 ${to - from > 180 ? "1" : "0"} 0 ${point(inner, from)} Z`;

interface Segment {
  readonly arc: Arc;
  readonly from: number;
  readonly to: number;
  readonly inner: number;
  readonly outer: number;
}

/** Where each arc sits on the compass: the three table facings, or a warship's six with dorsal and ventral inside. */
const SEGMENTS: Readonly<Partial<Record<Arc, readonly Segment[]>>> = {
  front: [{ arc: "front", from: -60, to: 60, inner: 30, outer: 92 }],
  side: [
    { arc: "side", from: 60, to: 120, inner: 30, outer: 92 },
    { arc: "side", from: 240, to: 300, inner: 30, outer: 92 },
  ],
  rear: [{ arc: "rear", from: 120, to: 240, inner: 30, outer: 92 }],
  fore: [{ arc: "fore", from: -45, to: 45, inner: 46, outer: 92 }],
  starboard: [{ arc: "starboard", from: 45, to: 135, inner: 46, outer: 92 }],
  aft: [{ arc: "aft", from: 135, to: 225, inner: 46, outer: 92 }],
  port: [{ arc: "port", from: 225, to: 315, inner: 46, outer: 92 }],
  dorsal: [{ arc: "dorsal", from: -90, to: 90, inner: 0, outer: 42 }],
  ventral: [{ arc: "ventral", from: 90, to: 270, inner: 0, outer: 42 }],
};

type Wear = "sound" | "worn" | "gone" | "none";

const wearOf = (now: Defence | undefined, fresh: Defence | undefined): Wear => {
  if (now === undefined) return "none";
  if (now.integrity <= 0) return "gone";
  if (fresh !== undefined && (now.av < fresh.av || now.integrity < fresh.integrity)) return "worn";
  return "sound";
};

const WEAR_WORD: Readonly<Record<Wear, string>> = {
  sound: "",
  worn: "worn",
  gone: "gone",
  none: "no track",
};

export function PaperDoll({
  design,
  defence,
  title,
}: {
  readonly design: UnitDesign;
  /** A play record's current armour, when the sheet should show damage rather than the fresh design. */
  readonly defence?: Readonly<Record<string, Defence>>;
  readonly title?: string;
}) {
  const Shape = SHAPES[design.class];
  const arcs = arcsFor(design);
  const track = (arc: Arc): Defence | undefined => defence?.[arc] ?? design.defence[arc];
  const six = arcs.includes("fore");
  return (
    <figure className="tkf-doll">
      <div className="tkf-doll__pictures">
        <svg
          className="tkf-doll__art"
          viewBox="0 0 320 240"
          role="img"
          aria-label={`${CLASS_WORD[design.class]}: a class outline, not a picture of ${design.name}`}
        >
          <Shape />
        </svg>
        <svg className="tkf-doll__rose" viewBox="0 0 200 200" aria-hidden="true">
          {arcs.flatMap((arc) =>
            (SEGMENTS[arc] ?? []).map((segment) => {
              const now = track(arc);
              const wear = wearOf(now, design.defence[arc]);
              const middle = (segment.from + segment.to) / 2;
              const radius = segment.inner === 0 ? 22 : (segment.inner + segment.outer) / 2;
              const [x, y] = point(radius, middle).split(" ").map(Number) as [number, number];
              return (
                <g key={`${arc}-${String(segment.from)}`} className={`tkf-rose__arc tkf-rose__arc--${wear}`}>
                  <path d={wedge(segment.from, segment.to, segment.inner, segment.outer)} />
                  {wear === "gone" && (
                    <path className="tkf-rose__strike" d={`M${point(segment.outer - 4, segment.from + 8)} L${point(Math.max(segment.inner, 6) + 4, segment.to - 8)}`} />
                  )}
                  <text className="tkf-rose__av" x={x} y={y + 2}>
                    {now === undefined ? "—" : String(now.av)}
                  </text>
                  <text className="tkf-rose__int" x={x} y={y + 14}>
                    {now === undefined ? "" : `int ${String(now.integrity)}`}
                  </text>
                </g>
              );
            }),
          )}
          {!six && <path className="tkf-rose__nose" d="M100 78 l12 30 h-24 z" />}
          <text className="tkf-rose__ahead" x="100" y={six ? 6 : 6}>
            {six ? "fore" : "front"}
          </text>
        </svg>
      </div>
      <figcaption className="tkf-doll__caption">
        {title ?? `${design.name} — ${design.class}`}. Armour Value over integrity on each facing.
      </figcaption>
      <ul className="tkf-doll__arcs" aria-label="Armour by facing">
        {arcs.map((arc) => {
          const value = track(arc);
          const wear = wearOf(value, design.defence[arc]);
          return (
            <li key={arc} className={`tkf-arc tkf-arc--${wear}`}>
              <span className="tkf-arc__name">{arcLabel(arc)}</span>
              <span className="tkf-arc__value">{value ? `AV ${String(value.av)}` : "—"}</span>
              <span className="tkf-arc__value">{value ? `INT ${String(value.integrity)}` : "no track"}</span>
              {(wear === "worn" || wear === "gone") && <span className="tkf-arc__wear">{WEAR_WORD[wear]}</span>}
            </li>
          );
        })}
      </ul>
      {design.class === "mech" && (
        <p className="tkf-doll__systems">Centre torso: cockpit (pilot) · Head: sensors</p>
      )}
    </figure>
  );
}

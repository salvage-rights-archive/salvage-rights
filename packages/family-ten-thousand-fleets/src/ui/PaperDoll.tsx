// The record sheet's picture. It is a silhouette, not a portrait: a generic outline for each class until David's
// artwork arrives, at which point a class silhouette is swapped for the unit's own picture. The outline is drawn from
// simple shapes on purpose, so it reads as a place-holder and not as anyone's 'Mech design.
import { arcsFor, arcLabel } from "../rules/arcs";
import type { Arc, Defence, UnitDesign } from "../rules/types";

function Mech() {
  return (
    <g>
      <rect x="146" y="16" width="28" height="20" rx="6" />
      <path d="M120 42 H200 L210 96 H110 Z" />
      <rect x="92" y="44" width="28" height="36" rx="6" />
      <rect x="200" y="44" width="28" height="36" rx="6" />
      <rect x="98" y="78" width="18" height="54" rx="5" />
      <rect x="204" y="78" width="18" height="54" rx="5" />
      <rect x="122" y="96" width="28" height="88" rx="6" />
      <rect x="170" y="96" width="28" height="88" rx="6" />
      <rect x="112" y="182" width="44" height="12" rx="4" />
      <rect x="164" y="182" width="44" height="12" rx="4" />
    </g>
  );
}

function Vehicle() {
  return (
    <g>
      <path d="M38 122 H282 L302 158 L280 186 H40 L18 158 Z" />
      <rect x="138" y="92" width="64" height="32" rx="4" />
      <circle cx="60" cy="190" r="14" />
      <circle cx="120" cy="190" r="14" />
      <circle cx="200" cy="190" r="14" />
      <circle cx="260" cy="190" r="14" />
    </g>
  );
}

function Infantry() {
  return (
    <g>
      {[64, 132, 200, 268].map((x) => (
        <g key={x}>
          <circle cx={x} cy="104" r="13" />
          <rect x={x - 11} y="120" width="22" height="42" rx="5" />
          <rect x={x - 11} y="164" width="9" height="34" rx="3" />
          <rect x={x + 2} y="164" width="9" height="34" rx="3" />
          <rect x={x + 8} y="96" width="20" height="4" rx="2" />
        </g>
      ))}
    </g>
  );
}

function Air() {
  return (
    <g>
      <path d="M160 40 L206 122 L300 172 L196 158 L160 192 L124 158 L20 172 L114 122 Z" />
      <path d="M150 84 H170 L176 126 H144 Z" opacity="0.45" />
    </g>
  );
}

function Spacecraft() {
  return (
    <g>
      <path d="M28 120 L104 76 H250 L304 120 L250 164 H104 Z" />
      <path d="M104 76 L84 52 H232 L250 76 Z" opacity="0.5" />
      <path d="M104 164 L84 188 H232 L250 164 Z" opacity="0.5" />
      <rect x="126" y="106" width="42" height="28" rx="6" opacity="0.55" />
      <rect x="188" y="110" width="24" height="20" rx="4" opacity="0.35" />
    </g>
  );
}

const SHAPES = {
  mech: Mech,
  infantry: Infantry,
  vehicle: Vehicle,
  air: Air,
  spacecraft: Spacecraft,
} as const;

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
  const track = (arc: Arc): Defence | undefined =>
    defence?.[arc] ?? design.defence[arc];
  return (
    <figure className="tkf-doll">
      <svg
        className="tkf-doll__art"
        viewBox="0 0 320 200"
        role="img"
        aria-label={`${design.class} silhouette of ${design.name}`}
      >
        <Shape />
        {design.class === "mech" && (
          <rect
            className="tkf-doll__cockpit"
            x="140"
            y="86"
            width="40"
            height="36"
            rx="5"
          />
        )}
      </svg>
      <figcaption className="tkf-doll__caption">
        {title ?? `${design.name} — ${design.class}`}
      </figcaption>
      <ul className="tkf-doll__arcs" aria-label="Armour by facing">
        {arcs.map((arc) => {
          const value = track(arc);
          return (
            <li key={arc} className="tkf-arc">
              <span className="tkf-arc__name">{arcLabel(arc)}</span>
              <span className="tkf-arc__value">
                {value ? `AV ${String(value.av)}` : "—"}
              </span>
              <span className="tkf-arc__value">
                {value ? `INT ${String(value.integrity)}` : "no track"}
              </span>
            </li>
          );
        })}
      </ul>
      {design.class === "mech" && (
        <p className="tkf-doll__systems">
          Centre torso: cockpit (pilot) · Head: sensors
        </p>
      )}
    </figure>
  );
}

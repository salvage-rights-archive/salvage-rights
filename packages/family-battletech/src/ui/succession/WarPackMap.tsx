import type { WarPack } from "../../table/games/war-pack-data";
import { warPackColor, warPackTextColor } from "../../table/games/war-pack-data";
import "./WarPackMap.scss";

interface WarPackMapProps {
  pack: WarPack;
  owners: Readonly<Record<string, string | null>>;
  legal: readonly string[];
  selected: string | null;
  caption: string;
  onSelect: (id: string) => void;
  /** The units each world holds. A world with none has no badge. */
  units?: Readonly<Record<string, number>>;
  /** The world the orders will attack from; a line with an arrow points at the selected target. */
  source?: string | null;
  /** A printed map: the worlds are plain shapes, not buttons, and nothing can be picked. */
  readOnly?: boolean;
}

/** A line that starts and ends outside the two world circles, so the arrow head is not hidden under the target. */
function arrowLine(
  from: { x: number; y: number },
  to: { x: number; y: number },
): { x1: number; y1: number; x2: number; y2: number } | null {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < 0.01) return null;
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  return { x1: from.x + ux * 5.4, y1: from.y + uy * 5.4, x2: to.x - ux * 5.8, y2: to.y - uy * 5.8 };
}

/** The schematic map of a war pack: one circle for each named world, the units it holds, and a line for each border. */
export default function WarPackMap({
  pack,
  owners,
  legal,
  selected,
  caption,
  onSelect,
  units,
  source = null,
  readOnly = false,
}: WarPackMapProps) {
  const byId = new Map(pack.regions.map((region) => [region.id, region]));
  const sideNames = new Map(pack.sides.map((side) => [side.id, side.name]));
  const ownerName = (owner: string | null): string | null =>
    owner === null ? null : sideNames.get(owner) ?? owner;
  const sourceRegion = source === null ? undefined : byId.get(source);
  const selectedRegion = selected === null ? undefined : byId.get(selected);
  const line =
    sourceRegion !== undefined && selectedRegion !== undefined && legal.includes(selectedRegion.id) && sourceRegion.id !== selectedRegion.id
      ? arrowLine(sourceRegion, selectedRegion)
      : null;
  const attack =
    line === null || sourceRegion === undefined || selectedRegion === undefined
      ? null
      : { from: sourceRegion.id, to: selectedRegion.id, line };
  return (
    <figure className="bt-war-map">
      {/* A group, not an image: the worlds inside are buttons, and a screen reader must reach them. */}
      <svg viewBox="0 0 100 70" role="group" aria-label={`${pack.title} map`}>
        <defs>
          <marker id="bt-wp-attack" viewBox="0 0 4 4" refX="3.2" refY="2" markerWidth="2.6" markerHeight="2.6" orient="auto">
            <path d="M0 0 L4 2 L0 4 Z" fill="#fbbf24" />
          </marker>
        </defs>
        <rect x="0" y="0" width="100" height="70" rx="2" fill="#0b1220" />
        {pack.regions.flatMap((region) =>
          region.borders
            .filter((id) => region.id < id)
            .map((id) => {
              const other = byId.get(id);
              if (other === undefined) return null;
              const ownerA = owners[region.id] ?? null;
              const ownerB = owners[id] ?? null;
              const front = ownerA !== ownerB;
              return (
                <line
                  key={`${region.id}-${id}`}
                  data-border={`${region.id}-${id}`}
                  data-front={front ? "yes" : "no"}
                  x1={region.x}
                  y1={region.y}
                  x2={other.x}
                  y2={other.y}
                  stroke={front ? "#f8fafc" : "#1e293b"}
                  strokeWidth={front ? 1.1 : 0.35}
                  strokeDasharray={front ? undefined : "1 1"}
                />
              );
            }),
        )}
        {attack !== null && (
          <line
            data-attack={`${attack.from}>${attack.to}`}
            x1={attack.line.x1}
            y1={attack.line.y1}
            x2={attack.line.x2}
            y2={attack.line.y2}
            stroke="#fbbf24"
            strokeWidth={1}
            strokeDasharray="1.6 1.1"
            markerEnd="url(#bt-wp-attack)"
          />
        )}
        {pack.regions.map((region) => {
          const owner = owners[region.id] ?? null;
          const isLegal = legal.includes(region.id);
          const isSelected = selected === region.id;
          const isSource = source === region.id;
          const radius = region.capital === null ? 4.2 : 5.2;
          // Long names would spill out of their circle, so they get a smaller size that still fits across it.
          const labelSize = Math.min(2.4, (radius * 1.7) / (region.name.length * 0.58));
          const count = units?.[region.id] ?? 0;
          const badgeWidth = Math.max(4.2, String(count).length * 1.15 + 2.1);
          return (
            <g key={region.id}>
              <circle
                cx={region.x}
                cy={region.y}
                r={radius}
                fill={warPackColor(ownerName(owner))}
                stroke={isSelected ? "#f8fafc" : isSource ? "#22d3ee" : isLegal ? "#fbbf24" : "#0f172a"}
                strokeWidth={isSelected ? 1.4 : isSource ? 1.3 : isLegal ? 1.2 : 0.6}
              />
              <text
                x={region.x}
                y={region.y + 0.8}
                textAnchor="middle"
                fontSize={labelSize}
                fill={warPackTextColor(ownerName(owner))}
                pointerEvents="none"
              >
                {region.name}
              </text>
              {count > 0 && (
                <g data-units={region.id} aria-hidden="true">
                  <rect
                    x={region.x - badgeWidth / 2}
                    y={region.y + radius + 1.2}
                    width={badgeWidth}
                    height={3.2}
                    rx={1.6}
                    fill="#0f172a"
                    stroke={warPackColor(ownerName(owner))}
                    strokeWidth={0.35}
                  />
                  <text
                    x={region.x}
                    y={region.y + radius + 3.6}
                    textAnchor="middle"
                    fontSize="1.9"
                    fontWeight="700"
                    fill="#f8fafc"
                    pointerEvents="none"
                  >
                    {count}
                  </text>
                </g>
              )}
              {!readOnly && (
                <circle
                  cx={region.x}
                  cy={region.y}
                  r={6.5}
                  fill="transparent"
                  role="button"
                  tabIndex={0}
                  aria-label={`${region.name}, ${ownerName(owner) ?? "neutral"}${count > 0 ? `, ${String(count)} units` : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => onSelect(region.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelect(region.id);
                    }
                  }}
                  style={{ cursor: "pointer" }}
                />
              )}
            </g>
          );
        })}
        <text x="2" y="68" fontSize="1.5" fill="#94a3b8">
          {readOnly ? "Colour = the side that holds the world." : "Number under a world = units. Gold = a legal target."}
        </text>
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

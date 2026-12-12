import type { WarPack } from "../../table/games/war-pack-data";
import { warPackColor, warPackTextColor } from "../../table/games/war-pack-data";

interface WarPackMapProps {
  pack: WarPack;
  owners: Readonly<Record<string, string | null>>;
  legal: readonly string[];
  selected: string | null;
  caption: string;
  onSelect: (id: string) => void;
}

/** The schematic map of a war pack: one circle for each named world, and a line for each border. */
export default function WarPackMap({ pack, owners, legal, selected, caption, onSelect }: WarPackMapProps) {
  const byId = new Map(pack.regions.map((region) => [region.id, region]));
  return (
    <figure className="bt-war-map">
      <svg viewBox="0 0 100 70" role="img" aria-label={`${pack.title} map`}>
        <rect x="0" y="0" width="100" height="70" rx="2" fill="#0b1220" />
        {pack.regions.flatMap((region) =>
          region.borders
            .filter((id) => region.id < id)
            .map((id) => {
              const other = byId.get(id);
              if (other === undefined) return null;
              return (
                <line
                  key={`${region.id}-${id}`}
                  x1={region.x}
                  y1={region.y}
                  x2={other.x}
                  y2={other.y}
                  stroke="#334155"
                  strokeWidth="0.6"
                />
              );
            }),
        )}
        {pack.regions.map((region) => {
          const owner = owners[region.id] ?? null;
          const isLegal = legal.includes(region.id);
          const isSelected = selected === region.id;
          return (
            <g key={region.id}>
              <circle
                cx={region.x}
                cy={region.y}
                r={region.capital === null ? 4.2 : 5.2}
                fill={warPackColor(owner)}
                stroke={isSelected ? "#f8fafc" : isLegal ? "#fbbf24" : "#0f172a"}
                strokeWidth={isSelected ? 1.4 : isLegal ? 1.2 : 0.6}
              />
              <text
                x={region.x}
                y={region.y + 0.8}
                textAnchor="middle"
                fontSize="2.4"
                fill={warPackTextColor(owner)}
                pointerEvents="none"
              >
                {region.name}
              </text>
              <circle
                cx={region.x}
                cy={region.y}
                r={6.5}
                fill="transparent"
                role="button"
                tabIndex={0}
                aria-label={`${region.name}, ${owner ?? "neutral"}`}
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
            </g>
          );
        })}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

// The hexes a building covers, picked on a small map: every hex within a few steps of the first is a button that covers or uncovers it.
import { hexCentre, hexDisc, sameHex } from "../../rules/building/layout";

const SIZE = 16;
const RADIUS = 6;

/** A map of hexes to press; `chosen` are the covered ones (the first is the building's first hex, marked). */
export default function HexPicker({ chosen, onToggle, label }: { chosen: readonly string[]; onToggle: (hex: string) => void; label: string }) {
  const all = [...hexDisc(RADIUS), ...chosen.filter((c) => !hexDisc(RADIUS).some((h) => sameHex(h, c)))];
  const spots = all.map((hex) => ({ hex, ...hexCentre(hex, SIZE) }));
  const left = Math.min(...spots.map((s) => s.x)) - SIZE;
  const top = Math.min(...spots.map((s) => s.y)) - SIZE;
  const wide = Math.max(...spots.map((s) => s.x)) + SIZE - left;
  const high = Math.max(...spots.map((s) => s.y)) + SIZE - top;
  return (
    <div role="group" aria-label={label} className="bt-hexpicker" style={{ position: "relative", width: wide, height: high }}>
      {spots.map(({ hex, x, y }) => {
        const index = chosen.findIndex((c) => sameHex(c, hex));
        const on = index >= 0;
        return (
          <button
            key={hex}
            type="button"
            aria-pressed={on}
            aria-label={on ? `Hex ${String(index + 1)}${index === 0 ? " (first)" : ""}` : `Add a hex at ${hex}`}
            onClick={() => { onToggle(hex); }}
            style={{
              position: "absolute",
              left: x - left - SIZE,
              top: y - top - SIZE * 0.866,
              width: SIZE * 2,
              height: SIZE * 1.732,
              padding: 0,
              border: 0,
              font: "inherit",
              fontSize: "0.7rem",
              cursor: "pointer",
              clipPath: "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)",
              background: on ? "CanvasText" : "ButtonFace",
              color: on ? "Canvas" : "GrayText",
              opacity: on ? 1 : 0.55,
            }}
          >
            {on ? String(index + 1) : ""}
          </button>
        );
      })}
    </div>
  );
}

// The universe map, drawn from real stars. Each system sits on the catalogue position of the star it orbits, rotated
// into galactic coordinates and seen from above: x toward the galactic centre, y toward longitude 90°. Distance is
// logarithmic so 11 ly and 1,194 ly both fit; the rings are real distances from Sol.
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router";
import {
  GALAXY_SYSTEMS,
  INFODEX,
  LANES,
  POLITY_LABEL,
  RINGWORLDS,
  distanceOf,
  type GalaxySystem,
  type Polity,
} from "../data/galaxy";
import { DEEP_FIELD, DEEP_LABELS } from "../data/deepfield";
import { REAL_STARS, starById, type RealStar } from "../data/stars";
import {
  MAP_PLATE,
  MAP_RINGS,
  formatDeclination,
  formatRightAscension,
  galacticCoordinates,
  galacticPosition,
  mapPoint,
  radialPixels,
} from "../rules/astro";
import { buildFieldIndex, nearestFieldStar } from "./fieldIndex";
import { IDENTITY_VIEW, panBy, toDrawn, zoomAt, type View } from "./gmap";
import { atlasHref, atlasSystemHref } from "./routes";

const PLATE = { width: MAP_PLATE.size, height: MAP_PLATE.size } as const;

const POLITIES: readonly Polity[] = [
  "imperium",
  "contested",
  "naxir",
  "singularity",
  "pirate",
];

interface Plotted {
  readonly system: GalaxySystem;
  readonly star: RealStar;
  /** The canon distance when the post gives one, else the catalogue's. */
  readonly distanceLy: number;
  readonly x: number;
  readonly y: number;
  /** Distance from Sol in pixels on the logarithmic scale. */
  readonly radius: number;
}

const USED_STARS = new Set(GALAXY_SYSTEMS.map((system) => system.starId));

const PLOTTED: readonly Plotted[] = GALAXY_SYSTEMS.flatMap((system) => {
  const star = starById(system.starId);
  if (star === undefined) return [];
  const distanceLy = distanceOf(system.id, star.distanceLy);
  const point = mapPoint({ ra: star.ra, dec: star.dec, distanceLy });
  return [{ system, star, distanceLy, x: point.x, y: point.y, radius: point.radius }];
});

// Every other catalogued star, so the map is a star map and not a few dozen dots in the dark.
const FIELD = REAL_STARS.filter((star) => !USED_STARS.has(star.id)).map((star) => ({
  star,
  ...mapPoint(star),
}));

/** The far sky past 55 ly, as [ra, dec, ly, magnitude] quads. */
const DEEP_COUNT = Math.floor(DEEP_FIELD.length / 4);

// 7,500 dots is far too many DOM nodes, so they are pre-projected into three stroked paths, one per brightness band.
// A zero-length horizontal line with a round cap is the cheapest dot SVG has, and it scales with the plate transform.
const DEEP_PLOT = ((): {
  readonly paths: Readonly<Record<"bright" | "mid" | "faint", string>>;
  readonly points: readonly { readonly x: number; readonly y: number }[];
} => {
  const buckets: Record<"bright" | "mid" | "faint", string[]> = { bright: [], mid: [], faint: [] };
  const points: { x: number; y: number }[] = [];
  for (let index = 0; index < DEEP_FIELD.length; index += 4) {
    const ra = DEEP_FIELD[index];
    const dec = DEEP_FIELD[index + 1];
    const distanceLy = DEEP_FIELD[index + 2];
    const magnitude = DEEP_FIELD[index + 3];
    if (ra === undefined || dec === undefined || distanceLy === undefined || magnitude === undefined) break;
    const point = mapPoint({ ra, dec, distanceLy });
    const band = magnitude <= 4 ? "bright" : magnitude <= 6 ? "mid" : "faint";
    buckets[band].push(`M${point.x.toFixed(1)} ${point.y.toFixed(1)}h.01`);
    points.push({ x: point.x, y: point.y });
  }
  return {
    paths: { bright: buckets.bright.join(""), mid: buckets.mid.join(""), faint: buckets.faint.join("") },
    points,
  };
})();

// Built once: the deep field has no DOM nodes, so a click is resolved against this grid instead.
const DEEP_INDEX = buildFieldIndex(DEEP_PLOT.points);

const starColour = (spectral: string): string => {
  const letter = (spectral.startsWith("d") ? spectral.slice(1) : spectral).charAt(0).toUpperCase();
  switch (letter) {
    case "O":
    case "B":
      return "#9db8ff";
    case "A":
      return "#dfe8ff";
    case "F":
      return "#fbf6e8";
    case "G":
      return "#f2d16b";
    case "K":
      return "#e8a35c";
    default:
      return "#e07a5f";
  }
};

/** Brighter stars are bigger dots; the faintest are barely there, which is the point of a star map. */
const starRadius = (magnitude: number): number =>
  Math.max(0.8, Math.min(2.8, 2.9 - magnitude * 0.16));

export default function AtlasHomePage(): ReactNode {
  const navigate = useNavigate();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<{ x: number; y: number; captured: boolean } | null>(null);
  /** Every finger on the plate, so a second one can start a pinch instead of a pan. */
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; view: View; point: { x: number; y: number } } | null>(null);
  const [view, setView] = useState<View>(IDENTITY_VIEW);
  const [filter, setFilter] = useState<Polity | "all">("all");
  const [hovered, setHovered] = useState<string>();
  const [picked, setPicked] = useState<number>();
  const [size, setSize] = useState({ w: 0, h: 0 });

  // System names are drawn as HTML over the plate rather than as SVG text: at 100% the whole 1040-unit plate is only
  // 340 px wide on a phone, so text inside the SVG would be four pixels tall.
  useEffect(() => {
    const element = wrapRef.current;
    if (element === null) return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box !== undefined) setSize({ w: box.width, h: box.height });
    });
    observer.observe(element);
    setSize({ w: element.clientWidth, h: element.clientHeight });
    return () => {
      observer.disconnect();
    };
  }, []);

  // Labels are placed greedily, the capital first; a name that would sit on top of one already placed is dropped until
  // the reader zooms in far enough to separate them.
  const labels = useMemo(() => {
    if (size.w === 0) return [];
    const perUnit = size.w / PLATE.width;
    const placed: { x: number; y: number; width: number }[] = [];
    const ordered = [...PLOTTED].sort((a, b) => {
      const rank = (entry: Plotted) => (entry.system.id === "terra" ? 0 : 1);
      return rank(a) - rank(b) || b.system.bodies.length - a.system.bodies.length;
    });
    return ordered.flatMap((entry) => {
      const x = (entry.x * view.k + view.x) * perUnit;
      const y = (entry.y * view.k + view.y) * perUnit;
      if (x < -80 || y < -20 || x > size.w + 40 || y > size.h + 20) return [];
      const name = entry.system.name;
      // A gate-bearing label carries a small dashed ring before the name, so the marker is legible at phone scale.
      const width = name.length * 6.1 + (entry.system.gate ? 25 : 12);
      const overlaps = placed.some(
        (other) => Math.abs(other.x - (x + 10)) < (other.width + width) / 2 && Math.abs(other.y - y) < 15,
      );
      if (overlaps) return [];
      placed.push({ x: x + 10, y, width });
      return [{ id: entry.system.id, name, gate: entry.system.gate, x, y }];
    });
  }, [size, view]);

  // The card a click on an uncharted star opens: catalogue facts only.
  const pickedStar = useMemo(() => {
    if (picked === undefined) return undefined;
    const ra = DEEP_FIELD[picked * 4];
    const dec = DEEP_FIELD[picked * 4 + 1];
    const distanceLy = DEEP_FIELD[picked * 4 + 2];
    const magnitude = DEEP_FIELD[picked * 4 + 3];
    const point = DEEP_PLOT.points[picked];
    if (
      ra === undefined ||
      dec === undefined ||
      distanceLy === undefined ||
      magnitude === undefined ||
      point === undefined
    ) {
      return undefined;
    }
    const [designation = "", spectral = "", constellation = ""] = (DEEP_LABELS[picked] ?? "").split("|");
    const { l, b } = galacticCoordinates({ ra, dec, distanceLy });
    const height = galacticPosition({ ra, dec, distanceLy }).z;
    return { point, ra, dec, distanceLy, magnitude, designation, spectral, constellation, l, b, height };
  }, [picked]);

  const zoomBy = useCallback((factor: number) => {
    setView((current) =>
      zoomAt(current, { x: PLATE.width / 2, y: PLATE.height / 2 }, factor),
    );
  }, []);

  useEffect(() => {
    const svg = svgRef.current;
    if (svg === null) return;
    // A wheel listener has to be non-passive to stop the page scrolling under the map, and React's is passive.
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const point = toDrawn(
        { x: event.clientX, y: event.clientY },
        svg.getBoundingClientRect(),
        PLATE,
      );
      setView((current) => zoomAt(current, point, event.deltaY < 0 ? 1.2 : 1 / 1.2));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      svg.removeEventListener("wheel", onWheel);
    };
  }, []);

  /** The plate point under a screen point at a given view, which is where a pinch has to anchor. */
  const platePointAt = (client: { x: number; y: number }, viewish: View): { x: number; y: number } | undefined => {
    const svg = svgRef.current;
    if (svg === null) return undefined;
    const drawn = toDrawn(client, svg.getBoundingClientRect(), PLATE);
    return { x: (drawn.x - viewish.x) / viewish.k, y: (drawn.y - viewish.y) / viewish.k };
  };

  const startDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    // A second finger turns the gesture into a pinch: no pan, no click, and the first finger stops dragging.
    if (pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      if (a !== undefined && b !== undefined) {
        const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const point = platePointAt(midpoint, view);
        if (point !== undefined) {
          pinch.current = { distance: Math.hypot(a.x - b.x, a.y - b.y), view, point };
        }
      }
      drag.current = null;
      return;
    }
    drag.current = { x: event.clientX, y: event.clientY, captured: false };
  };

  const dragTo = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (pointers.current.has(event.pointerId)) {
      pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    // Two fingers scale about the point between them, using the view the pinch started from, so the map does not
    // creep as the fingers travel.
    const pinchNow = pinch.current;
    if (pointers.current.size >= 2 && pinchNow !== null) {
      const [a, b] = [...pointers.current.values()];
      if (a !== undefined && b !== undefined) {
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchNow.distance > 0 && distance > 0) {
          setView(zoomAt(pinchNow.view, pinchNow.point, distance / pinchNow.distance));
        }
      }
      return;
    }
    const from = drag.current;
    const svg = svgRef.current;
    if (from === null || svg === null) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    // A drag is not a click: capture only once it has moved, or the click on a system is retargeted to the SVG.
    if (!from.captured) {
      if (Math.hypot(dx, dy) < 3) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX, y: event.clientY, captured: true };
      return;
    }
    const scale = svg.getBoundingClientRect().width / PLATE.width;
    setView((current) => panBy(current, dx / scale, dy / scale, PLATE));
    drag.current = { x: event.clientX, y: event.clientY, captured: true };
  };

  // A pointer that never became a drag is a click: resolve it against the deep field and show the star's catalogue
  // entry. Nothing is charted out there, so the card offers the data and no invented worlds.
  const endDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (event.type === "pointercancel") {
      drag.current = null;
      return;
    }
    const from = drag.current;
    drag.current = null;
    if (from === null || from.captured) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = rect.width / PLATE.width;
    // A layout-less environment (tests, a hidden tab) has no scale to measure in, so there is nothing to pick.
    if (!(scale > 0)) return;
    const drawn = toDrawn({ x: event.clientX, y: event.clientY }, rect, PLATE);
    const point = { x: (drawn.x - view.x) / view.k, y: (drawn.y - view.y) / view.k };
    // An 8 px reach on screen, converted into plate units for the current zoom and element size.
    setPicked(nearestFieldStar(DEEP_INDEX, point, 8 / (scale * view.k)));
  };

  const shown = INFODEX.filter(
    (system) => filter === "all" || system.polity === filter,
  );

  return (
    <div className="sr-page tkf">
      <h1>Ten Thousand Fleets: Atlas</h1>
      <p className="tkf-lead">
        The charted universe on a real star map: every system sits on the
        catalogue position of the star it orbits, projected top-down onto the
        galactic plane. Bearings are true and distance is logarithmic, so Ross
        128 at 11 light years and Senja at 1,196 both fit; the rings mark 10,
        30, 100, 300 and 1,000 light years. A star's height above the plane is
        in its card. Drag to move, scroll or use the buttons to zoom, and click
        a system to open its chart.
      </p>

      <div className="tkf-atlas" ref={wrapRef}>
        <svg
          ref={svgRef}
          className="tkf-atlas__plate"
          viewBox={`0 0 ${String(PLATE.width)} ${String(PLATE.height)}`}
          role="group"
          aria-label="Galaxy map"
          onPointerDown={startDrag}
          onPointerMove={dragTo}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <rect width={PLATE.width} height={PLATE.height} fill="#060a10" />
          <g transform={`translate(${String(view.x)} ${String(view.y)}) scale(${String(view.k)})`}>
            {MAP_RINGS.map((ly) => (
              <g key={ly}>
                <circle
                  className="tkf-atlas__ring"
                  cx={MAP_PLATE.centre}
                  cy={MAP_PLATE.centre}
                  r={radialPixels(ly)}
                />
                <text
                  className="tkf-atlas__ring-label"
                  x={MAP_PLATE.centre + 4}
                  y={MAP_PLATE.centre - radialPixels(ly) - 5}
                >
                  {ly >= 1000 ? `${String(ly / 1000)}k ly` : `${String(ly)} ly`}
                </text>
              </g>
            ))}
            <line
              className="tkf-atlas__axis"
              x1={MAP_PLATE.centre}
              y1={0}
              x2={MAP_PLATE.centre}
              y2={PLATE.height}
            />
            <line
              className="tkf-atlas__axis"
              x1={0}
              y1={MAP_PLATE.centre}
              x2={PLATE.width}
              y2={MAP_PLATE.centre}
            />
            <text className="tkf-atlas__axis-label" x={PLATE.width - 260} y={MAP_PLATE.centre - 8}>
              → galactic centre
            </text>
            <text
              className="tkf-atlas__axis-label"
              x={MAP_PLATE.centre + 8}
              y={26}
            >
              ↑ galactic longitude 90°
            </text>

            {LANES.map((lane) => {
              const from = PLOTTED.find((entry) => entry.system.id === lane.from);
              const to = PLOTTED.find((entry) => entry.system.id === lane.to);
              if (from === undefined || to === undefined) return null;
              return (
                <line
                  key={`${lane.from}-${lane.to}`}
                  className={`tkf-lane tkf-lane--${lane.kind}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                />
              );
            })}

            {(["faint", "mid", "bright"] as const).map((band) => (
              <path
                key={band}
                className={`tkf-field-star tkf-field-star--${band}`}
                d={DEEP_PLOT.paths[band]}
              />
            ))}

            {pickedStar !== undefined && (
              <circle
                className="tkf-field-pick"
                cx={pickedStar.point.x}
                cy={pickedStar.point.y}
                r={9}
              />
            )}

            {FIELD.map((entry) => (
              <g key={entry.star.id} className="tkf-field-star">
                <circle
                  cx={entry.x}
                  cy={entry.y}
                  r={starRadius(entry.star.magnitude)}
                  fill={starColour(entry.star.spectral)}
                />
                <title>
                  {`${entry.star.name} · ${String(entry.star.distanceLy)} ly · ${entry.star.spectral}`}
                </title>
              </g>
            ))}

            {PLOTTED.map((entry) => (
              <g
                key={entry.system.id}
                className={`tkf-star tkf-star--${entry.system.polity}${hovered === entry.system.id ? " tkf-star--hover" : ""}`}
                data-testid="atlas-system"
                role="button"
                tabIndex={0}
                aria-label={`${entry.system.name}, ${POLITY_LABEL[entry.system.polity]}, ${String(entry.system.bodies.length)} bodies`}
                onClick={() => {
                  navigate(atlasSystemHref(entry.system.id));
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(atlasSystemHref(entry.system.id));
                  }
                }}
                onPointerEnter={() => {
                  setHovered(entry.system.id);
                }}
                onPointerLeave={() => {
                  setHovered(undefined);
                }}
              >
                <circle className="tkf-star__halo" cx={entry.x} cy={entry.y} r={entry.system.gate ? 16 : 12} />
                <circle className="tkf-star__core" cx={entry.x} cy={entry.y} r={entry.system.gate ? 7 : 5} />
                {entry.system.gate && (
                  // A dashed ring, not a solid halo: this is the jump-gate symbol, and it has to read as a gate rather
                  // than as the glow every system already has.
                  <circle className="tkf-star__gate" cx={entry.x} cy={entry.y} r={14} />
                )}
                <title>
                  {`${entry.star.name} · ${String(entry.distanceLy)} ly`}
                </title>
              </g>
            ))}

            <text className="tkf-atlas__axis-label" x={16} y={PLATE.height - 20}>
              distance is logarithmic · bearings are true
            </text>
          </g>
        </svg>

        <div className="tkf-atlas__labels" aria-hidden="true">
          {labels.map((label) => (
            <span
              key={label.id}
              style={{ left: `${String(label.x)}px`, top: `${String(label.y)}px` }}
            >
              {label.gate && <i className="tkf-atlas__label-gate" />}
              {label.name}
            </span>
          ))}
        </div>

        <div className="tkf-atlas__controls">
          <button type="button" className="tkf-button tkf-button--quiet" onClick={() => { zoomBy(1.3); }}>
            Zoom in
          </button>
          <button type="button" className="tkf-button tkf-button--quiet" onClick={() => { zoomBy(1 / 1.3); }}>
            Zoom out
          </button>
          <button type="button" className="tkf-button tkf-button--quiet" onClick={() => { setView(IDENTITY_VIEW); }}>
            Recentre
          </button>
          <span className="tkf-hint">
            {Math.round(view.k * 100)}% ·             {String(PLOTTED.length)} systems among{" "}
            {String(REAL_STARS.length + DEEP_COUNT)} catalogued stars · 11 ly to 1,196 ly
            · log radial scale
          </span>
        </div>

        <p className="tkf-atlas__legend tkf-hint">
          <i className="tkf-atlas__label-gate" aria-hidden="true" /> dashed ring: a
          system with a known jump gate · every other dot is a catalogued star, and
          clicking one names it
        </p>

        {pickedStar !== undefined && (
          <section className="tkf-atlas__pick" aria-live="polite">
            <div className="tkf-atlas__pick-head">
              <strong>
                {pickedStar.designation === "" ? "Unnamed star" : pickedStar.designation}
              </strong>
              <span className="tkf-hint">
                {pickedStar.distanceLy.toFixed(1)} ly from Sol
              </span>
              <button
                type="button"
                className="tkf-button tkf-button--quiet"
                onClick={() => {
                  setPicked(undefined);
                }}
              >
                Clear
              </button>
            </div>
            <p className="tkf-hint">
              Uncharted sky: the catalogue entry and nothing more. No system, no
              worlds, no claims — a blank on the map to fill later or leave alone.
            </p>
            <dl className="tkf-facts">
              <div>
                <dt>Right ascension</dt>
                <dd>{formatRightAscension(pickedStar.ra)}</dd>
              </div>
              <div>
                <dt>Declination</dt>
                <dd>{formatDeclination(pickedStar.dec)}</dd>
              </div>
              <div>
                <dt>Galactic l / b</dt>
                <dd>
                  {pickedStar.l.toFixed(1)}° / {pickedStar.b.toFixed(1)}°
                </dd>
              </div>
              <div>
                <dt>Height over the plane</dt>
                <dd>
                  {pickedStar.height >= 0 ? "+" : "−"}
                  {Math.abs(pickedStar.height).toFixed(1)} ly
                </dd>
              </div>
              <div>
                <dt>Apparent magnitude</dt>
                <dd>{pickedStar.magnitude.toFixed(2)}</dd>
              </div>
              <div>
                <dt>Spectral type</dt>
                <dd>{pickedStar.spectral === "" ? "unclassified" : pickedStar.spectral}</dd>
              </div>
              <div>
                <dt>Constellation</dt>
                <dd>{pickedStar.constellation === "" ? "—" : pickedStar.constellation}</dd>
              </div>
            </dl>
          </section>
        )}
      </div>

      <section className="tkf-section" aria-labelledby="atlas-dex">
        <h2 id="atlas-dex">Infodex</h2>
        <div className="tkf-grid">
          <label className="tkf-field">
            <span>Polity</span>
            <select
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value as Polity | "all");
              }}
            >
              <option value="all">Every system</option>
              {POLITIES.map((polity) => (
                <option key={polity} value={polity}>
                  {POLITY_LABEL[polity]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <ul className="tkf-dex">
          {shown.map((system) => {
            const star = starById(system.starId);
            const height = star === undefined ? 0 : galacticPosition(star).z;
            return (
              <li key={system.id} className="tkf-dex__entry">
                <div className="tkf-dex__head">
                  <Link to={atlasSystemHref(system.id)}>
                    <strong>{system.name}</strong>
                  </Link>
                  <span className={`tkf-polity tkf-polity--${system.polity}`}>
                    {POLITY_LABEL[system.polity]}
                  </span>
                </div>
                <p>{system.blurb}</p>
                <p className="tkf-hint">
                  {star === undefined
                    ? "star uncharted"
                    : `${star.name} · ${String(distanceOf(system.id, star.distanceLy))} ly · ${star.spectral}`}{" "}
                  {Math.abs(height) < 1
                    ? "· on the plane"
                    : `· ${Math.abs(height).toFixed(1)} ly ${height > 0 ? "above" : "below"} the plane`}{" "}
                  · {String(system.bodies.length)} charted{" "}
                  {system.bodies.length === 1 ? "body" : "bodies"} ·{" "}
                  {system.gate ? "gate" : "no gate"}
                  {system.chapter === undefined ? "" : ` · ch. ${system.chapter}`}
                </p>
                <ul className="tkf-dex__bodies">
                  {system.bodies.map((body) => (
                    <li key={body.id}>
                      <Link
                        to={`${atlasHref("body")}?system=${encodeURIComponent(system.id)}&body=${encodeURIComponent(body.id)}`}
                      >
                        {body.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="tkf-section" aria-labelledby="atlas-rings">
        <h2 id="atlas-rings">Ringworlds</h2>
        <p className="tkf-hint">
          Three megastructures are named but no host star is given for any of them, so they are listed rather than
          plotted: placing a ringworld needs a star to place it around.
        </p>
        <ul className="tkf-dex">
          {RINGWORLDS.map((ring) => (
            <li key={ring.id} className="tkf-dex__entry">
              <div className="tkf-dex__head">
                <strong>{ring.name}</strong>
              </div>
              <p>{ring.blurb}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

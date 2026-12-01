// The universe map. One plate of systems and lanes, drawn from `data/galaxy.ts`, with a pan and a zoom the reader
// drives and an infodex beside it. Clicking a system opens its chart: that is the whole navigation model, so every
// system is a real focusable button rather than a painted dot.
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Link, useNavigate } from "react-router";
import {
  GALAXY_PLATE,
  GALAXY_SYSTEMS,
  INFODEX,
  LANES,
  POLITY_LABEL,
  systemById,
  type Polity,
} from "../data/galaxy";
import { STAR_CLASSES } from "../data/terrain";
import { IDENTITY_VIEW, panBy, toDrawn, zoomAt, type View } from "./gmap";
import { atlasHref, atlasSystemHref } from "./routes";

const POLITIES: readonly Polity[] = [
  "imperium",
  "contested",
  "naxir",
  "singularity",
  "pirate",
];

const starName = (id: string): string =>
  STAR_CLASSES.find((entry) => entry.id === id)?.name ?? id;

export default function AtlasHomePage(): ReactNode {
  const navigate = useNavigate();
  const svgRef = useRef<SVGSVGElement | null>(null);
  // A drag is not a click: capture the pointer only once it has moved, because capturing on pointerdown retargets the
  // click to the <svg> and a tap on a system would never open it.
  const drag = useRef<{ x: number; y: number; captured: boolean } | null>(null);
  const [view, setView] = useState<View>(IDENTITY_VIEW);
  const [filter, setFilter] = useState<Polity | "all">("all");
  const [hovered, setHovered] = useState<string>();

  const zoomBy = useCallback((factor: number) => {
    setView((current) =>
      zoomAt(current, { x: GALAXY_PLATE.width / 2, y: GALAXY_PLATE.height / 2 }, factor),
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
        GALAXY_PLATE,
      );
      setView((current) => zoomAt(current, point, event.deltaY < 0 ? 1.2 : 1 / 1.2));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      svg.removeEventListener("wheel", onWheel);
    };
  }, []);

  const startDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, captured: false };
  };

  const dragTo = (event: ReactPointerEvent<SVGSVGElement>) => {
    const from = drag.current;
    const svg = svgRef.current;
    if (from === null || svg === null) return;
    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;
    if (!from.captured) {
      if (Math.hypot(dx, dy) < 3) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX, y: event.clientY, captured: true };
      return;
    }
    const scale = svg.getBoundingClientRect().width / GALAXY_PLATE.width;
    setView((current) => panBy(current, dx / scale, dy / scale, GALAXY_PLATE));
    drag.current = { x: event.clientX, y: event.clientY, captured: true };
  };

  const endDrag = () => {
    drag.current = null;
  };

  const shown = INFODEX.filter(
    (system) => filter === "all" || system.polity === filter,
  );

  return (
    <div className="sr-page tkf">
      <h1>Ten Thousand Fleets: Atlas</h1>
      <p className="tkf-lead">
        The charted universe on one plate: sixteen systems, their gates, and
        every body the story names. Drag to move, scroll or use the buttons to
        zoom, and click a system to open its chart. The supply and yard figures
        are the hook the naval layer will read.
      </p>

      <div className="tkf-atlas">
        <svg
          ref={svgRef}
          className="tkf-atlas__plate"
          viewBox={`0 0 ${String(GALAXY_PLATE.width)} ${String(GALAXY_PLATE.height)}`}
          role="group"
          aria-label="Galaxy map"
          onPointerDown={startDrag}
          onPointerMove={dragTo}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <rect
            width={GALAXY_PLATE.width}
            height={GALAXY_PLATE.height}
            fill="#070c12"
          />
          <g transform={`translate(${String(view.x)} ${String(view.y)}) scale(${String(view.k)})`}>
            {LANES.map((lane) => {
              const from = systemById(lane.from);
              const to = systemById(lane.to);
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
            {GALAXY_SYSTEMS.map((system) => (
              <g
                key={system.id}
                className={`tkf-star tkf-star--${system.polity}${hovered === system.id ? " tkf-star--hover" : ""}`}
                data-testid="atlas-system"
                role="button"
                tabIndex={0}
                aria-label={`${system.name}, ${POLITY_LABEL[system.polity]}, ${String(system.bodies.length)} bodies`}
                onClick={() => {
                  navigate(atlasSystemHref(system.id));
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate(atlasSystemHref(system.id));
                  }
                }}
                onPointerEnter={() => {
                  setHovered(system.id);
                }}
                onPointerLeave={() => {
                  setHovered(undefined);
                }}
              >
                <circle
                  className="tkf-star__halo"
                  cx={system.x}
                  cy={system.y}
                  r={system.gate ? 17 : 13}
                />
                <circle
                  className="tkf-star__core"
                  cx={system.x}
                  cy={system.y}
                  r={system.gate ? 8 : 6}
                />
                {system.gate && (
                  <circle
                    className="tkf-star__gate"
                    cx={system.x}
                    cy={system.y}
                    r={12}
                  />
                )}
                <text x={system.x + 15} y={system.y + 4}>
                  {system.name}
                </text>
              </g>
            ))}
          </g>
        </svg>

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
            {Math.round(view.k * 100)}% · one plate unit is a chart unit, not a
            distance
          </span>
        </div>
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
          {shown.map((system) => (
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
                {starName(system.starClass)} ·{" "}
                {String(system.bodies.length)} charted{" "}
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
          ))}
        </ul>
      </section>
    </div>
  );
}

// A body's own chart. The plate is equirectangular — longitude across, latitude up — so a site's latitude and
// longitude from the data land somewhere a reader can point at. It is a chart of the body as charted, not a globe
// projection; the sites are only where the story puts them.
import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import {
  BODY_KIND_LABEL,
  SITE_KIND_LABEL,
  bodyByKey,
} from "../data/galaxy";
import { globePoint } from "./gmap";
import { atlasHref, atlasSystemHref } from "./routes";

const PLATE = { width: 720, height: 360 } as const;

const GRATICULE = [-120, -60, 0, 60, 120];
const PARALLELS = [-60, -30, 0, 30, 60];

export default function AtlasBodyPage(): ReactNode {
  const [params] = useSearchParams();
  const found = bodyByKey(params.get("system") ?? undefined, params.get("body") ?? undefined);

  if (found === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Body chart</h1>
        <p className="tkf-problem">
          That body is not charted. Pick one from a system map.
        </p>
        <p>
          <Link className="tkf-button" to={atlasHref("home")}>
            Back to the galaxy
          </Link>
        </p>
      </div>
    );
  }

  const { system, body } = found;

  return (
    <div className="sr-page tkf">
      <p className="tkf-hint">
        <Link to={atlasHref("home")}>Atlas</Link> ·{" "}
        <Link to={atlasSystemHref(system.id)}>{system.name}</Link> · {body.name}
      </p>
      <h1>{body.name}</h1>
      <p className="tkf-lead">{body.blurb}</p>

      <dl className="tkf-facts">
        <div>
          <dt>Kind</dt>
          <dd>{BODY_KIND_LABEL[body.kind]}</dd>
        </div>
        <div>
          <dt>Radius</dt>
          <dd>{body.radiusKm > 0 ? `${body.radiusKm.toLocaleString()} km` : "—"}</dd>
        </div>
        <div>
          <dt>Gravity</dt>
          <dd>{body.gravityG === undefined ? "—" : `${String(body.gravityG)} g`}</dd>
        </div>
        <div>
          <dt>Day</dt>
          <dd>{body.dayHours === undefined ? "—" : `${String(body.dayHours)} h`}</dd>
        </div>
        <div>
          <dt>Atmosphere</dt>
          <dd>{body.atmosphere}</dd>
        </div>
        <div>
          <dt>Population</dt>
          <dd>
            {body.population === undefined
              ? "unrecorded"
              : body.population.toLocaleString()}
          </dd>
        </div>
        {body.proposal === true && (
          <div>
            <dt>Status</dt>
            <dd>proposal</dd>
          </div>
        )}
      </dl>

      <div className="tkf-globe">
        <svg
          className="tkf-globe__chart"
          viewBox={`0 0 ${String(PLATE.width)} ${String(PLATE.height)}`}
          role="group"
          aria-label={`${body.name} surface chart`}
        >
          <rect width={PLATE.width} height={PLATE.height} fill="#0a141b" />
          {ARCS.map((arc) => (
            <path key={arc.key} d={arc.d} className="tkf-globe__grid" />
          ))}
          <text x={8} y={16} className="tkf-globe__axis">
            90°N
          </text>
          <text x={8} y={PLATE.height - 8} className="tkf-globe__axis">
            90°S
          </text>
          <text x={PLATE.width - 52} y={PLATE.height - 8} className="tkf-globe__axis">
            180°E
          </text>
          {body.sites.map((site) => {
            const point = globePoint(site.lat, site.lon, PLATE);
            return (
              <g key={site.id} className="tkf-globe__site">
                <circle cx={point.x} cy={point.y} r={5} />
                <text x={point.x + 9} y={point.y + 4}>
                  {site.name}
                </text>
              </g>
            );
          })}
          {body.sites.length === 0 && (
            <text x={PLATE.width / 2} y={PLATE.height / 2} textAnchor="middle" className="tkf-globe__empty">
              No sites charted on this body
            </text>
          )}
        </svg>
      </div>

      {body.strategic !== undefined && (
        <section className="tkf-section" aria-labelledby="atlas-strategic">
          <h2 id="atlas-strategic">Strategic value</h2>
          <p>
            Supply {String(body.strategic.supply)} ·{" "}
            {body.strategic.yard ? "hull repair available" : "no hull repair"}.
          </p>
          <p className="tkf-hint">{body.strategic.note}</p>
        </section>
      )}

      <section className="tkf-section" aria-labelledby="atlas-sites">
        <h2 id="atlas-sites">Sites</h2>
        {body.sites.length === 0 ? (
          <p className="tkf-hint">
            Nothing here has been named in the story, so the chart is empty on
            purpose rather than invented.
          </p>
        ) : (
          <ul className="tkf-dex">
            {body.sites.map((site) => (
              <li key={site.id} className="tkf-dex__entry">
                <div className="tkf-dex__head">
                  <strong>{site.name}</strong>
                  <span className="tkf-polity">
                    {SITE_KIND_LABEL[site.kind]}
                  </span>
                </div>
                <p>{site.note}</p>
                <p className="tkf-hint">
                  {String(site.lat)}° {site.lat >= 0 ? "N" : "S"} ·{" "}
                  {String(Math.abs(site.lon))}° {site.lon >= 0 ? "E" : "W"}
                  {site.chapter === undefined ? "" : ` · ch. ${site.chapter}`}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p>
        <Link className="tkf-button tkf-button--quiet" to={atlasSystemHref(system.id)}>
          Back to {system.name}
        </Link>
      </p>
    </div>
  );
}

/** The plate's graticule, worked out once: the same lines every time, no per-render maths. */
const ARCS: readonly { readonly key: string; readonly d: string }[] = [
  ...GRATICULE.map((lon) => {
    const x = ((lon + 180) / 360) * PLATE.width;
    return { key: `lon-${String(lon)}`, d: `M ${String(x)} 0 L ${String(x)} ${String(PLATE.height)}` };
  }),
  ...PARALLELS.map((lat) => {
    const y = ((90 - lat) / 180) * PLATE.height;
    return { key: `lat-${String(lat)}`, d: `M 0 ${String(y)} L ${String(PLATE.width)} ${String(y)}` };
  }),
];

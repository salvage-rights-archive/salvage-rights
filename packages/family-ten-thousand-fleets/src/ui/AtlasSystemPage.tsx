// A system's own chart: the star, the bodies on their orbits, and the infodex card for the system. It opens from the
// galaxy map when a system is clicked, and every body on it opens its own chart in turn.
import type { ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  BODY_KIND_LABEL,
  POLITY_LABEL,
  bodiesOf,
  distanceOf,
  systemById,
} from "../data/galaxy";
import { starById } from "../data/stars";
import { STAR_CLASSES } from "../data/terrain";
import {
  formatDeclination,
  formatRightAscension,
  galacticCoordinates,
  galacticPosition,
  starClassOf,
} from "../rules/astro";
import { orbitPoint } from "./gmap";
import { atlasBodyHref, atlasHref } from "./routes";

const CHART = { width: 760, height: 460 } as const;
const CENTRE = { x: CHART.width / 2, y: CHART.height / 2 } as const;

export default function AtlasSystemPage(): ReactNode {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const system = systemById(params.get("id") ?? undefined);

  if (system === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>System chart</h1>
        <p className="tkf-problem">
          That system is not on the plate. It may be a name the story has not
          charted yet.
        </p>
        <p>
          <Link className="tkf-button" to={atlasHref("home")}>
            Back to the galaxy
          </Link>
        </p>
      </div>
    );
  }

  const bodies = bodiesOf(system);
  const real = starById(system.starId);
  const starClass = real === undefined ? undefined : STAR_CLASSES.find((entry) => entry.id === starClassOf(real.spectral));
  // Canon distances win over the catalogue's parallax, so the chart and every figure on it follow the post.
  const distanceLy = real === undefined ? undefined : distanceOf(system.id, real.distanceLy);
  const fix =
    real === undefined || distanceLy === undefined
      ? undefined
      : { ra: real.ra, dec: real.dec, distanceLy };
  const galactic = fix === undefined ? undefined : galacticCoordinates(fix);
  const position = fix === undefined ? undefined : galacticPosition(fix);
  const distanceLabel = distanceLy === undefined ? "" : String(Number(distanceLy.toFixed(2)));
  const parallaxNote =
    distanceLy === undefined || real === undefined || real.distanceLy === 0
      ? ""
      : Math.abs(distanceLy - real.distanceLy) / real.distanceLy > 0.02
        ? ` The canon figure overrides the catalogue's parallax of ${String(Number(real.distanceLy.toFixed(2)))} ly.`
        : "";

  return (
    <div className="sr-page tkf">
      <p className="tkf-hint">
        <Link to={atlasHref("home")}>Atlas</Link> · {system.name}
      </p>
      <h1>{system.name}</h1>
      <p className="tkf-lead">{system.blurb}</p>

      <dl className="tkf-facts">
        <div>
          <dt>Polity</dt>
          <dd>{POLITY_LABEL[system.polity]}</dd>
        </div>
        <div>
          <dt>Star</dt>
          <dd>{real?.name ?? "uncharted"}</dd>
        </div>
        {real !== undefined && (
          <div>
            <dt>Distance</dt>
            <dd>{String(real.distanceLy)} ly</dd>
          </div>
        )}
        <div>
          <dt>Gate</dt>
          <dd>{system.gate ? "Yes" : "No"}</dd>
        </div>
        <div>
          <dt>Charted bodies</dt>
          <dd>{bodies.length}</dd>
        </div>
        {system.chapter !== undefined && (
          <div>
            <dt>Source</dt>
            <dd>ch. {system.chapter}</dd>
          </div>
        )}
      </dl>

      <div className="tkf-system">
        <svg
          className="tkf-system__chart"
          viewBox={`0 0 ${String(CHART.width)} ${String(CHART.height)}`}
          role="group"
          aria-label={`${system.name} system chart`}
        >
          <rect width={CHART.width} height={CHART.height} fill="#070c12" />
          <circle
            className="tkf-system__star"
            cx={CENTRE.x}
            cy={CENTRE.y}
            r={22}
            fill={starClass?.colour ?? "#f2d16b"}
          />
          <text x={CENTRE.x} y={CENTRE.y + 40} textAnchor="middle" className="tkf-system__star-label">
            {real?.name ?? "the star"}
          </text>
          {bodies.map((body, index) => {
            const point = orbitPoint(index, bodies.length, CENTRE, 150);
            const size =
              body.kind === "planet" || body.kind === "gas-giant"
                ? 15
                : body.kind === "moon" || body.kind === "asteroid"
                  ? 6
                  : body.kind === "belt"
                    ? 8
                    : 10;
            return (
              <g key={body.id}>
                <ellipse
                  className="tkf-system__orbit"
                  cx={CENTRE.x}
                  cy={CENTRE.y}
                  rx={point.radius}
                  ry={point.radius * 0.62}
                />
                <g
                  className="tkf-system__body"
                  role="button"
                  tabIndex={0}
                  aria-label={`${body.name}, ${BODY_KIND_LABEL[body.kind]}`}
                  onClick={() => {
                    navigate(atlasBodyHref(system.id, body.id));
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      navigate(atlasBodyHref(system.id, body.id));
                    }
                  }}
                >
                  <circle cx={point.x} cy={point.y} r={size} />
                  <text x={point.x + size + 6} y={point.y + 4}>
                    {body.name}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {real !== undefined && galactic !== undefined && position !== undefined && (
        <section className="tkf-section" aria-labelledby="atlas-star">
          <h2 id="atlas-star">The star</h2>
          <p>
            {real.name} — {real.designation}. A {real.spectral} star in{" "}
            {real.constellation === "" ? "the sky" : real.constellation}, {distanceLabel} light years from Sol.
            {parallaxNote}
          </p>
          <dl className="tkf-facts">
            <div>
              <dt>Right ascension</dt>
              <dd>{formatRightAscension(real.ra)}</dd>
            </div>
            <div>
              <dt>Declination</dt>
              <dd>{formatDeclination(real.dec)}</dd>
            </div>
            <div>
              <dt>Galactic l / b</dt>
              <dd>
                {galactic.l.toFixed(1)}° / {galactic.b.toFixed(1)}°
              </dd>
            </div>
            <div>
              <dt>Height over the plane</dt>
              <dd>
                {position.z >= 0 ? "+" : "−"}
                {Math.abs(position.z).toFixed(1)} ly
              </dd>
            </div>
            <div>
              <dt>Apparent magnitude</dt>
              <dd>{String(real.magnitude)}</dd>
            </div>
          </dl>
          <p className="tkf-hint">
            The position is the catalogue's; which world orbits which star is
            our reading of the setting, not something the serial states.
          </p>
        </section>
      )}

      <section className="tkf-section" aria-labelledby="atlas-bodies">
        <h2 id="atlas-bodies">Bodies</h2>
        <ul className="tkf-dex">
          {bodies.map((body) => (
            <li key={body.id} className="tkf-dex__entry">
              <div className="tkf-dex__head">
                <Link to={atlasBodyHref(system.id, body.id)}>
                  <strong>{body.name}</strong>
                </Link>
                <span className="tkf-polity">{BODY_KIND_LABEL[body.kind]}</span>
              </div>
              <p>{body.blurb}</p>
              <p className="tkf-hint">
                {body.radiusKm > 0 ? `${body.radiusKm.toLocaleString()} km` : "no solid radius"}
                {body.gravityG === undefined ? "" : ` · ${String(body.gravityG)} g`}
                {body.dayHours === undefined ? "" : ` · ${String(body.dayHours)} h day`}
                {` · ${body.atmosphere} atmosphere`}
                {body.population === undefined
                  ? ""
                  : ` · ${body.population.toLocaleString()} people`}
                {body.proposal === true ? " · proposal" : ""}
              </p>
              {body.strategic !== undefined && (
                <p className="tkf-hint">
                  Supply {String(body.strategic.supply)} ·{" "}
                  {body.strategic.yard ? "yard" : "no yard"} ·{" "}
                  {body.strategic.note}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <p>
        <Link className="tkf-button tkf-button--quiet" to={atlasHref("home")}>
          Back to the galaxy
        </Link>
      </p>
    </div>
  );
}

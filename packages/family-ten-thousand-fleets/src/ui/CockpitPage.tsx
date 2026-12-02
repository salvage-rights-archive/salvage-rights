// P4: the cockpit. Everything in it is a number from the record — armour and integrity on each arc, the battery
// banks, the ammunition left in each mount, and the criticals as dead panels that say what has failed. The torso
// twist is shown for what it is: it changes the arc you present to the enemy, not what you may fire, because the
// table has no torso-twist modifier and inventing one here would make the cockpit disagree with the sheet.
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { cockpitFor, targetFacing, TWIST_LIMIT_DEG, TWIST_STEP_DEG, twistBy } from "../contact/cockpit";
import { effectiveSkills } from "../data/pilots";
import { scenarioById, scenarioTerrain } from "../data/scenarios";
import { terrainById } from "../data/terrain";
import { arcLabel } from "../rules/arcs";
import { attackTargetNumber, resolveAttack } from "../rules/combat";
import { weaponById } from "../rules/catalog";
import { sampleUnitById } from "../rules/data";
import { defaultRng } from "../rules/dice";
import { bandFor } from "../rules/ranges";
import { hexLabel } from "../rules/hex";
import { presentArc } from "../rules/los";
import type { UnitDesign } from "../rules/types";
import { applyShot } from "./shot";
import { tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";
import type { PlayState } from "./storage";

// three.js only loads where there is a GL context, so the page keeps its SVG canopy in tests and on machines without one.
const Canopy = lazy(() => import("./CockpitCanopy"));

const hasWebgl = (): boolean => {
  try {
    const canvas = document.createElement("canvas");
    return canvas.getContext("webgl2") !== null || canvas.getContext("webgl") !== null;
  } catch {
    return false;
  }
};

const twistTape = (twist: number): string =>
  `${twist > 0 ? "+" : ""}${String(twist)}°`;

const arcTone = (rating: number | undefined): string =>
  rating === undefined ? "none" : rating <= 2 ? "thin" : rating <= 5 ? "medium" : "heavy";

export default function CockpitPage(): ReactNode {
  const { units, storage } = useLibrary();
  const [play, setPlay] = useState<PlayState>();
  const [attackerId, setAttackerId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [twist, setTwist] = useState(0);
  const [weaponId, setWeaponId] = useState("");
  const [report, setReport] = useState("");
  const [webgl] = useState(hasWebgl);

  useEffect(() => {
    if (storage === undefined) return;
    let cancelled = false;
    void storage.getPlay().then((record) => {
      if (!cancelled) setPlay(record);
    });
    return () => {
      cancelled = true;
    };
  }, [storage]);

  const designOf = useMemo(
    () => (unitId: string): UnitDesign | undefined =>
      units.find((unit) => unit.id === unitId)?.design ?? sampleUnitById(unitId),
    [units],
  );

  const tracks = play?.units ?? {};
  const seated = Object.keys(tracks).filter((id) => designOf(id) !== undefined);
  // The lance is every friendly unit in the record: the cockpit seats one of them at a time, which is what lets a
  // whole lance's fire be resolved from the pilot's view rather than from four separate pages.
  const lance = seated.filter((id) => (play?.sides?.[id] ?? "blue") === "blue");
  const seats = lance.length > 0 ? lance : seated;
  const seat =
    attackerId !== "" && seats.includes(attackerId) ? attackerId : (seats[0] ?? "");
  const seatDesign = seat === "" ? undefined : designOf(seat);
  const seatTrack = seat === "" ? undefined : tracks[seat];

  // Target the other side first: a cockpit that offers a lancemate as the default target is a bug in a seat harness.
  const enemies = seated.filter((id) => id !== seat && (play?.sides?.[id] ?? "blue") !== "blue");
  const rivals = enemies.length > 0 ? enemies : seated.filter((id) => id !== seat);
  const mark = targetId !== "" && rivals.includes(targetId) ? targetId : (rivals[0] ?? "");
  const markDesign = mark === "" ? undefined : designOf(mark);
  const markTrack = mark === "" ? undefined : tracks[mark];

  const scenario = play?.scenarioId === undefined ? undefined : scenarioById(play.scenarioId);
  const hexKm = scenario?.hexKm ?? 1;
  const environment = scenario?.environment ?? "ground";

  const pilot = units.find((unit) => unit.id === seat)?.pilot;
  const gunnery = pilot === undefined ? 4 : effectiveSkills(pilot).gunnery;

  const cockpit =
    seatDesign === undefined || seatTrack === undefined
      ? undefined
      : cockpitFor(seatDesign, seatTrack, { twist, gunnery });

  const weapons = cockpit?.weapons.filter((weapon) => weapon.live) ?? [];
  const mount =
    weapons.find((weapon) => weapon.weaponId === weaponId) ?? weapons[0];

  const engagement =
    seatTrack?.position === undefined ||
    markTrack?.position === undefined ||
    seatTrack === undefined ||
    markTrack === undefined
      ? undefined
      : {
          distanceKm: targetFacing(
            seatTrack.position,
            markTrack.position,
            seatTrack.heading ?? 0,
            0,
            hexKm,
          ).distanceKm,
          presented: targetFacing(
            seatTrack.position,
            markTrack.position,
            seatTrack.heading ?? 0,
            twist,
            hexKm,
          ),
          striking: presentArc(markTrack.heading ?? 0, markTrack.position, seatTrack.position),
          cover:
            scenario === undefined || markTrack.position === undefined
              ? 0
              : (terrainById(scenarioTerrain(scenario, markTrack.position) ?? "countryside")
                  ?.cover ?? 0),
          moved: markTrack.moved === true ? 1 : 0,
          hex: hexLabel(seatTrack.position),
        };

  // A shot past the mount's own reach has no target number to print: the table refuses it, so the MFD says so.
  const reach = mount === undefined ? undefined : weaponById(mount.weaponId)?.rangeKm[environment];
  const outOfRange =
    engagement !== undefined && reach !== undefined && engagement.distanceKm > reach;
  const preview =
    mount === undefined || markDesign === undefined || engagement === undefined || outOfRange
      ? undefined
      : attackTargetNumber(
          bandFor(engagement.distanceKm, environment),
          cockpit?.gunnery ?? gunnery,
          engagement.moved,
          engagement.cover,
        );

  const fire = () => {
    if (
      play === undefined ||
      cockpit === undefined ||
      mount === undefined ||
      mark === undefined ||
      markDesign === undefined ||
      seatDesign === undefined ||
      engagement === undefined
    ) {
      setReport("There is no engagement to fire into.");
      return;
    }
    const result = resolveAttack({
      weaponId: mount.weaponId,
      attackerGunnery: cockpit.gunnery,
      distanceKm: engagement.distanceKm,
      environment,
      target: markDesign,
      facing: engagement.striking,
      targetMovement: engagement.moved,
      cover: engagement.cover,
      rng: defaultRng,
    });
    if (result === undefined) {
      setReport("That mount cannot resolve a shot on this arc.");
      return;
    }
    const shot = applyShot({
      play,
      attackerId: seat,
      attackerDesign: seatDesign,
      targetId: mark,
      targetDesign: markDesign,
      weapon: result.weapon ?? {
        id: mount.weaponId,
        name: mount.name,
        domain: "ground",
        ap: 1,
        damage: 1,
        mass: 0,
        rangeKm: {},
      },
      facing: engagement.striking,
      distanceKm: engagement.distanceKm,
      result,
    });
    setPlay(shot.play);
    void storage?.savePlay(shot.play);
    setReport(shot.text);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "q" || key === "a" || event.key === "ArrowLeft") {
        setTwist((current) => twistBy(current, -TWIST_STEP_DEG));
      } else if (key === "e" || key === "d" || event.key === "ArrowRight") {
        setTwist((current) => twistBy(current, TWIST_STEP_DEG));
      } else if (key === "c") {
        setTwist(0);
      } else if (key === "f") {
        fire();
      } else {
        return;
      }
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  });

  if (storage === undefined || play === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Cockpit</h1>
        <p>Loading your records…</p>
      </div>
    );
  }

  if (cockpit === undefined || seatDesign === undefined || seatTrack === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Cockpit</h1>
        <p className="tkf-lead">
          No battle has a unit seated yet. Load a starter battle in the tracker, then come back: the cockpit reads
          that record rather than a roster of its own.
        </p>
        <p>
          <Link className="tkf-button" to={tkfHref("play")}>
            Open the battle tracker
          </Link>
        </p>
      </div>
    );
  }

  const bearing = engagement?.presented.bearingDeg ?? 0;
  const reticle = {
    x: 50 + Math.max(-1, Math.min(1, bearing / 90)) * 32,
    y: 30,
  };

  return (
    <div className="sr-page tkf tkf-cockpit">
      <h1>Cockpit: {seatDesign.name}</h1>
      <p className="tkf-lead">
        {engagement === undefined
          ? "No target has a position, so nothing is in the glass."
          : `${markDesign?.name ?? "A hostile"} at ${String(engagement.distanceKm.toFixed(1))} km from ${engagement.hex}.`}{" "}
        Twist with Q and E (or the buttons), centre with C, fire with F. Nothing here is a new rule: the armour, the
        batteries, the ammunition and the criticals are the sheet&apos;s.
      </p>

      <div className="tkf-cockpit__frame">
        {webgl ? (
          <div className="tkf-cockpit__viewport">
            <Suspense fallback={<p className="tkf-hint">Loading the canopy…</p>}>
              <Canopy twist={twist} bearing={bearing} />
            </Suspense>
          </div>
        ) : (
        <svg
          className="tkf-cockpit__canopy"
          viewBox="0 0 100 56"
          role="img"
          aria-label={`Canopy view: ${markDesign?.name ?? "no target"} bearing ${String(Math.round(bearing))} degrees`}
        >
          <rect x="0" y="0" width="100" height="56" className="tkf-cockpit__sky" />
          <path d="M0 34 L100 30" className="tkf-cockpit__horizon" />
          <path d="M0 34 L100 30 L100 56 L0 56 Z" className="tkf-cockpit__ground" />
          <path d="M0 0 L12 0 L6 56 L0 56 Z" className="tkf-cockpit__strut" />
          <path d="M100 0 L88 0 L94 56 L100 56 Z" className="tkf-cockpit__strut" />
          <path d="M46 0 L54 0 L52 10 L48 10 Z" className="tkf-cockpit__strut" />
          {engagement !== undefined && (
            <g className="tkf-cockpit__target">
              <rect x={reticle.x - 3} y={reticle.y - 3} width="6" height="6" />
              <path
                d={`M${String(reticle.x - 7)} ${String(reticle.y)} h-3 M${String(reticle.x + 7)} ${String(reticle.y)} h3`}
              />
            </g>
          )}
          <g className="tkf-cockpit__tape">
            <path d={`M30 51 h40`} />
            <path
              d={`M${String(50 + (twist / TWIST_LIMIT_DEG) * 18)} 48 l3 5 h-6 Z`}
            />
          </g>
        </svg>
        )}

        <div className="tkf-cockpit__mfd">
          <section aria-labelledby="tkf-mfd-arcs">
            <h2 id="tkf-mfd-arcs">Armour</h2>
            <svg viewBox="0 0 120 120" className="tkf-cockpit__arcs" role="img"
              aria-label={`Armour: ${cockpit.arcs
                .map((entry) => `${arcLabel(entry.arc)} ${String(entry.defence?.av ?? 0)} of ${String(entry.defence?.integrity ?? 0)}`)
                .join(", ")}`}
            >
              {cockpit.arcs.map((entry, index) => {
                const angle = (index * 360) / Math.max(1, cockpit.arcs.length) - 90;
                const rad = (angle * Math.PI) / 180;
                const x = 60 + Math.cos(rad) * 38;
                const y = 60 + Math.sin(rad) * 38;
                const facing = engagement?.presented.arc === entry.arc;
                return (
                  <g key={entry.arc}>
                    <circle
                      cx={x}
                      cy={y}
                      r="20"
                      className={`tkf-cockpit__arc tkf-cockpit__arc--${arcTone(entry.defence?.av)}${facing ? " tkf-cockpit__arc--facing" : ""}`}
                    />
                    <text x={x} y={y - 2} textAnchor="middle" className="tkf-cockpit__arc-value">
                      {entry.defence?.av ?? 0}
                    </text>
                    <text x={x} y={y + 8} textAnchor="middle" className="tkf-cockpit__arc-integrity">
                      {entry.defence?.integrity ?? 0}
                    </text>
                    <text x={x} y={y + 26} textAnchor="middle" className="tkf-cockpit__arc-label">
                      {arcLabel(entry.arc)}
                    </text>
                  </g>
                );
              })}
              <circle cx="60" cy="60" r="7" className="tkf-cockpit__hull" />
              <text x="60" y="63" textAnchor="middle" className="tkf-cockpit__arc-integrity">
                {String(twist)}°
              </text>
            </svg>
            <p className="tkf-hint">
              You present <strong>{engagement === undefined ? "nothing" : arcLabel(engagement.presented.arc)}</strong>{" "}
              to that hull. Rating over integrity; zero integrity is a dead arc.
            </p>
          </section>

          <section aria-labelledby="tkf-mfd-power">
            <h2 id="tkf-mfd-power">Power</h2>
            <p className="tkf-cockpit__cells">
              {cockpit.batteries.cells.map((charged, index) => (
                <span
                  key={String(index)}
                  className={charged ? "tkf-cockpit__cell" : "tkf-cockpit__cell tkf-cockpit__cell--spent"}
                >
                  {charged ? "▮" : "▯"}
                </span>
              ))}
            </p>
            <p className="tkf-hint">
              {String(cockpit.batteries.charged)} of {String(cockpit.batteries.total)} charge.
            </p>
          </section>
        </div>
      </div>

      <div className="tkf-cockpit__readouts">
        <section className="tkf-section" aria-labelledby="tkf-mfd-weapons">
          <h2 id="tkf-mfd-weapons">Weapons</h2>
          {cockpit.weapons.length === 0 ? (
            <p className="tkf-hint">No mounts on this record.</p>
          ) : (
            <ul className="tkf-cockpit__list">
              {cockpit.weapons.map((weapon) => (
                <li key={weapon.weaponId}>
                  <label>
                    <input
                      type="radio"
                      name="cockpit-weapon"
                      checked={mount?.weaponId === weapon.weaponId}
                      disabled={!weapon.live}
                      onChange={() => {
                        setWeaponId(weapon.weaponId);
                      }}
                    />{" "}
                    {weapon.name}
                  </label>{" "}
                  <span className="tkf-hint">
                    {weapon.live
                      ? weapon.rounds === undefined
                        ? "energy"
                        : `${String(weapon.rounds)} rounds`
                      : "knocked out"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="tkf-section" aria-labelledby="tkf-mfd-damage">
          <h2 id="tkf-mfd-damage">Damage</h2>
          {cockpit.panels.filter((panel) => panel.dead).length === 0 ? (
            <p className="tkf-hint">Every panel is live.</p>
          ) : (
            <ul className="tkf-cockpit__list">
              {cockpit.panels
                .filter((panel) => panel.dead)
                .map((panel) => (
                  <li key={panel.id} className="tkf-cockpit__dead">
                    <strong>{panel.label}</strong>{" "}
                    <span className="tkf-hint">{panel.detail ?? "dead"}</span>
                  </li>
                ))}
            </ul>
          )}
          {cockpit.status.length > 0 && (
            <p className="tkf-hint">{cockpit.status.join(" · ")}</p>
          )}
        </section>

        <section className="tkf-section" aria-labelledby="tkf-mfd-twist">
          <h2 id="tkf-mfd-twist">Torso twist</h2>
          <div className="tkf-cockpit__twist">
            <button
              type="button"
              className="tkf-button tkf-button--quiet"
              aria-label={`Twist ${String(TWIST_STEP_DEG)} degrees left`}
              onClick={() => {
                setTwist((current) => twistBy(current, -TWIST_STEP_DEG));
              }}
            >
              ◀
            </button>
            <span className="tkf-cockpit__twist-value" role="status">
              {twistTape(twist)} · presents {engagement === undefined ? "—" : arcLabel(engagement.presented.arc)}
            </span>
            <button
              type="button"
              className="tkf-button tkf-button--quiet"
              aria-label={`Twist ${String(TWIST_STEP_DEG)} degrees right`}
              onClick={() => {
                setTwist((current) => twistBy(current, TWIST_STEP_DEG));
              }}
            >
              ▶
            </button>
            <button
              type="button"
              className="tkf-button tkf-button--quiet"
              onClick={() => {
                setTwist(0);
              }}
            >
              Centre
            </button>
          </div>
          <p className="tkf-hint">
            ±{TWIST_LIMIT_DEG}° off the hull. Twist changes the arc you present; the table has no twist modifier on
            your own fire, so it does not change your shot.
          </p>
        </section>

        <section className="tkf-section" aria-labelledby="tkf-mfd-fire">
          <h2 id="tkf-mfd-fire">Fire control</h2>
          {engagement === undefined || mount === undefined ? (
            <p className="tkf-hint">Pick a target with a position and a live mount.</p>
          ) : (
            <>
              <dl className="tkf-facts">
                <div>
                  <dt>Range</dt>
                  <dd>{engagement.distanceKm.toFixed(1)} km</dd>
                </div>
                <div>
                  <dt>Strikes</dt>
                  <dd>{arcLabel(engagement.striking)}</dd>
                </div>
                <div>
                  <dt>To hit</dt>
                  <dd>
                    {outOfRange
                      ? `out of range (${String(reach)} km)`
                      : preview === undefined
                        ? "—"
                        : `${String(preview)}+`}
                  </dd>
                </div>
                <div>
                  <dt>Gunnery</dt>
                  <dd>{String(cockpit.gunnery)}</dd>
                </div>
              </dl>
              <button type="button" className="tkf-button" onClick={fire}>
                Fire {mount.name}
              </button>
            </>
          )}
          <p className="tkf-ok" role="status">
            {report}
          </p>
        </section>
      </div>

      <section className="tkf-section" aria-labelledby="tkf-lance">
        <h2 id="tkf-lance">Lance</h2>
        <p className="tkf-hint">
          {lance.length === 0
            ? "No friendly unit in this record."
            : `${String(lance.length)} in the lance. Take a seat to read its instruments and resolve its fire; every seat answers to the same record.`}
        </p>
        <ul className="tkf-cockpit__lance">
          {lance.map((id) => {
            const design = designOf(id);
            const track = tracks[id];
            if (design === undefined || track === undefined) return null;
            const arcs = (design.arcs ?? ["front", "side", "rear"])
              .map((arc) => `${arcLabel(arc)} ${String(track.defence[arc]?.av ?? 0)}/${String(track.defence[arc]?.integrity ?? 0)}`)
              .join(" · ");
            const knockedOut = track.criticals.destroyed;
            return (
              <li key={id} className={knockedOut ? "tkf-cockpit__seat-row tkf-cockpit__seat-row--out" : "tkf-cockpit__seat-row"}>
                <strong>{design.name}</strong> <span className="tkf-hint">{arcs}</span>
                {" "}
                <span className="tkf-hint">
                  {knockedOut ? "destroyed" : track.criticals.effects.length === 0 ? "no damage" : track.criticals.effects.join(", ")}
                </span>{" "}
                <button
                  type="button"
                  className="tkf-button tkf-button--quiet"
                  aria-label={id === seat ? `Seated in ${design.name}` : `Take the seat of ${design.name}`}
                  disabled={id === seat}
                  onClick={() => {
                    setAttackerId(id);
                    setTargetId("");
                    setReport("");
                  }}
                >
                  {id === seat ? "Seated" : "Take the seat"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="tkf-cockpit__seat">
        <label className="tkf-field">
          <span>Seat</span>
          <select
            value={seat}
            onChange={(event) => {
              setAttackerId(event.target.value);
              setTargetId("");
              setReport("");
            }}
          >
            {seats.map((id) => (
              <option key={id} value={id}>
                {designOf(id)?.name ?? id}
              </option>
            ))}
          </select>
        </label>
        <label className="tkf-field">
          <span>Target</span>
          <select
            value={mark}
            onChange={(event) => {
              setTargetId(event.target.value);
              setReport("");
            }}
          >
            {rivals.length === 0 ? <option value="">none</option> : null}
            {rivals.map((id) => (
              <option key={id} value={id}>
                {designOf(id)?.name ?? id}
              </option>
            ))}
          </select>
        </label>
        <Link className="tkf-button tkf-button--quiet" to={tkfHref("play")}>
          Back to the battle
        </Link>
      </div>
      <p className="tkf-hint">
        {scenario === undefined
          ? `Free table: ${String(hexKm)} km a hex.`
          : `${scenario.name}: ${String(hexKm)} km a hex.`}{" "}
        Games started before a battle was set up show the sample sheets; the cockpit never invents a unit.
      </p>
    </div>
  );
}


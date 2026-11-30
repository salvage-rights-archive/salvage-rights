// The table tracker. It holds what a table would mark in pencil: the turn and phase, the armour left on each arc,
// the battery banks, the ammunition and each unit's nerve. It also keeps the two rolls a table makes in the open —
// first contact and a morale check — so nobody has to hunt for the right page mid-turn. The dice for an attack stay
// on the table; this is a record, not a referee.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  playUnitFor,
  withArcDefence,
  withMorale,
  type PlayUnit,
} from "../data/counters";
import {
  STAR_CLASSES,
  TERRAIN,
  starClassById,
  terrainById,
  tileLight,
} from "../data/terrain";
import type { StarClassId, TerrainId } from "../data/terrain";
import { arcsFor, arcLabel } from "../rules/arcs";
import { WEAPONS, weaponById } from "../rules/catalog";
import {
  isClusterWeapon,
  rollCluster,
  type ClusterResult,
} from "../rules/cluster";
import { check, type CheckResult } from "../rules/dice";
import {
  MORALE_EFFECT,
  MORALE_LABEL,
  moraleCheck,
  nextMorale,
  rollReactionWith,
  type MoraleState,
  type ReactionResult,
} from "../rules/morale";
import { layMinefield, mineWeapons, triggerMinefield } from "../rules/mines";
import type { Arc, UnitDesign } from "../rules/types";
import { playFor, type PlayPhase, type PlayState } from "./storage";
import { sheetHref, tkfHref } from "./routes";
import { useLibrary } from "./useLibrary";

const step = (value: number, delta: number): number =>
  Math.max(0, value + delta);

const CLUSTER_WEAPONS = WEAPONS.filter(isClusterWeapon);
const MINE_WEAPONS = mineWeapons();

const PHASES: readonly { id: PlayPhase; name: string; hint: string }[] = [
  {
    id: "command",
    name: "Command",
    hint: "Call artillery, issue orders and settle any reaction before anything moves.",
  },
  {
    id: "movement",
    name: "Movement",
    hint: "Spend MP, declare facing changes, and mark any terrain that costs extra.",
  },
  {
    id: "attack",
    name: "Attack",
    hint: "Resolve each weapon against the arc it bears on; roll on the table.",
  },
  {
    id: "end",
    name: "End",
    hint: "Mark heat, battery and ammunition, then hand the turn over.",
  },
];

interface TableRoll {
  readonly label: string;
  readonly die: number;
  readonly modifier: number;
  readonly total: number;
  readonly target?: number;
  readonly success?: boolean;
  readonly text: string;
}

const signed = (value: number): string =>
  value >= 0 ? `+${String(value)}` : `−${String(Math.abs(value))}`;

export default function PlayPage() {
  const { units, force, storage, problem } = useLibrary();
  const [play, setPlay] = useState<PlayState>();
  const [status, setStatus] = useState("");
  const [modifier, setModifier] = useState(0);
  const [target, setTarget] = useState(8);
  const [pressure, setPressure] = useState(0);
  const [reactionModifier, setReactionModifier] = useState(0);
  const [reaction, setReaction] = useState<ReactionResult>();
  const [roll, setRoll] = useState<TableRoll>();
  const [clusterWeaponId, setClusterWeaponId] = useState(
    CLUSTER_WEAPONS[0]?.id ?? "",
  );
  const [cluster, setCluster] = useState<
    (ClusterResult & { readonly name: string }) | undefined
  >();
  const [mineWeaponId, setMineWeaponId] = useState(
    MINE_WEAPONS[0]?.id ?? "",
  );
  const [mineSide, setMineSide] = useState("Blue");
  const [mineHex, setMineHex] = useState("D4");
  const [mineStrength, setMineStrength] = useState(6);
  const [mineFieldId, setMineFieldId] = useState("");
  const [mineTargetId, setMineTargetId] = useState("");
  const [mineFacing, setMineFacing] = useState<Arc>("front");
  const [mineStatus, setMineStatus] = useState("");

  const forceIds = force?.unitIds;
  const shown = useMemo(() => {
    const ids = forceIds ?? [];
    return ids.length > 0
      ? units.filter((unit) => ids.includes(unit.id))
      : [...units];
  }, [units, forceIds]);

  useEffect(() => {
    if (!storage) return;
    let cancelled = false;
    const ids = forceIds ?? [];
    const list =
      ids.length > 0
        ? units.filter((unit) => ids.includes(unit.id))
        : [...units];
    void storage.getPlay().then((existing) => {
      if (!cancelled) setPlay(playFor(list, existing));
    });
    return () => {
      cancelled = true;
    };
  }, [storage, units, forceIds]);

  if (!storage || play === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Play</h1>
        <p>Loading your records…</p>
      </div>
    );
  }

  if (shown.length === 0) {
    return (
      <div className="sr-page tkf">
        <h1>Play</h1>
        {problem !== "" && <p className="tkf-problem">{problem}</p>}
        <p>
          No units saved yet.{" "}
          <Link to={tkfHref("builder")}>Build one first.</Link>
        </p>
      </div>
    );
  }

  const change = (next: PlayState) => {
    setPlay(next);
    void storage.savePlay(next);
  };

  const setTrack = (id: string, track: PlayUnit) => {
    change({ ...play, units: { ...play.units, [id]: track } });
  };

  const phase = PHASES.find((entry) => entry.id === play.phase) ?? PHASES[0]!;
  const terrain = terrainById(play.terrainId);
  const star = starClassById(play.starClass);
  const minefields = play.minefields ?? [];
  const activeMinefield =
    minefields.find((field) => field.id === mineFieldId) ?? minefields[0];
  const mineTarget =
    shown.find((unit) => unit.id === mineTargetId) ?? shown[0];
  const mineArcs = mineTarget ? arcsFor(mineTarget.design) : [];
  const activeFacing = mineArcs.includes(mineFacing)
    ? mineFacing
    : (mineArcs[0] ?? "front");

  const advancePhase = () => {
    const index = PHASES.findIndex((entry) => entry.id === play.phase);
    if (index === PHASES.length - 1) {
      change({ ...play, turn: play.turn + 1, phase: "command" });
      return;
    }
    change({ ...play, phase: PHASES[index + 1]!.id });
  };

  const rollDice = () => {
    const result = check(target, modifier);
    setRoll({
      label: "2D6",
      die: result.die,
      modifier: result.modifier,
      total: result.total,
      target: result.targetNumber,
      success: result.success,
      text: result.success
        ? `Success by ${String(result.margin)}.`
        : `Failure by ${String(Math.abs(result.margin))}.`,
    });
  };

  const checkMoraleOf = (
    id: string,
    design: UnitDesign,
    track: PlayUnit,
  ) => {
    const result: CheckResult = moraleCheck(design.quality, pressure);
    const next = nextMorale(track.morale, result);
    setTrack(id, withMorale(track, next));
    setRoll({
      label: `${design.name} morale`,
      die: result.die,
      modifier: result.modifier,
      total: result.total,
      target: result.targetNumber,
      success: result.success,
      text: `${MORALE_LABEL[next]} — ${MORALE_EFFECT[next]}`,
    });
  };

  const rollFirstContact = () => {
    const result = rollReactionWith(reactionModifier);
    setReaction(result);
  };

  const rollMissiles = () => {
    const weapon = CLUSTER_WEAPONS.find(
      (entry) => entry.id === clusterWeaponId,
    );
    if (weapon === undefined) return;
    setCluster({ ...rollCluster(weapon), name: weapon.name });
  };

  const layMine = () => {
    const field = layMinefield({
      weaponId: mineWeaponId,
      side: mineSide,
      environment: terrain?.environment ?? "ground",
      hex: mineHex,
      strength: mineStrength,
    });
    if (field === undefined) {
      setMineStatus(
        "That mine is not a mine, belongs to the other environment, or the side, hex or strength is empty.",
      );
      return;
    }
    change({ ...play, minefields: [...minefields, field] });
    setMineFieldId(field.id);
    const weapon = weaponById(field.weaponId);
    setMineStatus(
      `${field.side} lays ${String(field.strength)} ${weapon?.name ?? field.weaponId}${field.strength === 1 ? "" : "s"} at ${field.hex}.`,
    );
  };

  const revealMine = (id: string) => {
    change({
      ...play,
      minefields: minefields.map((field) =>
        field.id === id ? { ...field, revealed: true } : field,
      ),
    });
    setMineFieldId(id);
  };

  const removeMine = (id: string) => {
    change({
      ...play,
      minefields: minefields.filter((field) => field.id !== id),
    });
    if (activeMinefield?.id === id) setMineFieldId("");
    setMineStatus("Minefield removed from the table.");
  };

  const triggerMine = () => {
    if (activeMinefield === undefined || mineTarget === undefined) {
      setMineStatus("Lay a field and choose a unit first.");
      return;
    }
    const result = triggerMinefield({
      minefield: activeMinefield,
      target: mineTarget.design,
      facing: activeFacing,
    });
    if (result === undefined) {
      setMineStatus("That field is spent, or the unit has no defence on that facing.");
      return;
    }
    const track =
      play.units[mineTarget.id] ?? playUnitFor(mineTarget.design);
    change({
      ...play,
      minefields: minefields.map((field) =>
        field.id === result.minefield.id ? result.minefield : field,
      ),
      units: {
        ...play.units,
        [mineTarget.id]: withArcDefence(
          track,
          activeFacing,
          result.defenceAfter,
        ),
      },
    });
    setMineFieldId(result.minefield.id);
    const weapon = result.weapon.name;
    const left = result.minefield.armed
      ? `${String(result.minefield.strength)} mines left.`
      : "The field is spent.";
    if (!result.penetrated) {
      setMineStatus(
        `${weapon} at ${result.minefield.hex} strips one DR from ${mineTarget.design.name} (${arcLabel(activeFacing)}). ${left}`,
      );
      return;
    }
    if (result.destroyed) {
      setMineStatus(
        `${weapon} at ${result.minefield.hex} destroys ${mineTarget.design.name} (${arcLabel(activeFacing)}). ${left}`,
      );
      return;
    }
    setMineStatus(
      `${weapon} at ${result.minefield.hex} penetrates ${mineTarget.design.name} (${arcLabel(activeFacing)}) for ${String(result.damage)} integrity${result.critical === undefined ? "" : ` and a ${result.critical} critical`}. ${left}`,
    );
  };

  return (
    <div className="sr-page tkf">
      <h1>Play</h1>
      <p className="tkf-lead">
        The table tracker marks off what the table marks off: the turn and its
        phases, armour by arc, battery banks, ammunition and each unit&apos;s
        nerve. The attack dice stay on the table; the two rolls that set the
        scene — first contact and a morale check — are here so nobody has to
        hunt for the right page mid-turn.
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}

      <section className="tkf-section" aria-labelledby="tkf-turn">
        <h2 id="tkf-turn">Turn</h2>
        <div className="tkf-turn">
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            aria-label="Previous turn"
            onClick={() => {
              change({ ...play, turn: Math.max(1, play.turn - 1) });
            }}
          >
            −
          </button>
          <output className="tkf-turn__number" aria-label="Turn number">
            {String(play.turn)}
          </output>
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            aria-label="Next turn"
            onClick={() => {
              change({ ...play, turn: play.turn + 1 });
            }}
          >
            +
          </button>
        </div>
        <div className="tkf-phases" role="group" aria-label="Phase">
          {PHASES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={
                entry.id === play.phase
                  ? "tkf-button"
                  : "tkf-button tkf-button--quiet"
              }
              aria-pressed={entry.id === play.phase}
              onClick={() => {
                change({ ...play, phase: entry.id });
              }}
            >
              {entry.name}
            </button>
          ))}
        </div>
        <p className="tkf-hint">
          {phase.hint}{" "}
          <button
            type="button"
            className="tkf-button tkf-button--quiet tkf-button--inline"
            onClick={advancePhase}
          >
            Next phase →
          </button>
        </p>
        <div className="tkf-grid">
          <label className="tkf-field">
            <span>Terrain</span>
            <select
              value={play.terrainId}
              onChange={(event) => {
                const next = TERRAIN.find(
                  (entry) => entry.id === event.target.value,
                );
                if (next) change({ ...play, terrainId: next.id as TerrainId });
              }}
            >
              {(["ground", "space"] as const).map((environment) => (
                <optgroup
                  key={environment}
                  label={environment === "ground" ? "Ground" : "Space"}
                >
                  {TERRAIN.filter(
                    (entry) => entry.environment === environment,
                  ).map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label className="tkf-field">
            <span>Star</span>
            <select
              value={play.starClass}
              onChange={(event) => {
                const next = STAR_CLASSES.find(
                  (entry) => entry.id === event.target.value,
                );
                if (next)
                  change({ ...play, starClass: next.id as StarClassId });
              }}
            >
              {STAR_CLASSES.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        {terrain && (
          <p className="tkf-hint">
            {terrain.name}: cover +{String(terrain.cover)},{" "}
            {String(terrain.moveCost)} MP per hex
            {terrain.blocksLineOfSight ? ", blocks line of sight" : ""}.{" "}
            {tileLight(play.starClass, "day")}
          </p>
        )}
        {star && <p className="tkf-hint">{star.light}</p>}
        <div className="tkf-actions">
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            onClick={() => {
              change(playFor(shown));
              setStatus("Counters reset.");
              setReaction(undefined);
              setRoll(undefined);
            }}
          >
            Reset the game
          </button>
          <span className="tkf-hint">
            {force
              ? `Force: ${force.name}`
              : "No force saved; every unit is shown."}
          </span>
        </div>
        <div role="status">{status}</div>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-rolls">
        <h2 id="tkf-rolls">Table rolls</h2>
        <p className="tkf-hint">
          A check is 2D6 + training against a target number. A natural 2 always
          fails and a natural 12 always succeeds; the margin is how far past the
          target the roll went.
        </p>
        <div className="tkf-rollgrid">
          <label className="tkf-field">
            <span>Modifier</span>
            <input
              type="number"
              min={-5}
              max={5}
              value={modifier}
              onChange={(event) => {
                setModifier(Number(event.target.value));
              }}
            />
          </label>
          <label className="tkf-field">
            <span>Target</span>
            <input
              type="number"
              min={2}
              max={12}
              value={target}
              onChange={(event) => {
                setTarget(Number(event.target.value));
              }}
            />
          </label>
          <button type="button" className="tkf-button" onClick={rollDice}>
            Roll 2D6
          </button>
        </div>

        <h3>First contact</h3>
        <p className="tkf-hint">
          Roll before the first shot. Quality, numbers, wounds and a parley all
          move the modifier: green −1, veteran +1, elite +2, outnumbered −2,
          already hurt −1, talking +2.
        </p>
        <div className="tkf-rollgrid">
          <label className="tkf-field">
            <span>Reaction modifier</span>
            <input
              type="number"
              min={-5}
              max={5}
              value={reactionModifier}
              onChange={(event) => {
                setReactionModifier(Number(event.target.value));
              }}
            />
          </label>
          <button
            type="button"
            className="tkf-button"
            onClick={rollFirstContact}
          >
            Roll reaction
          </button>
        </div>
        {reaction !== undefined && (
          <p className="tkf-ok" role="status">
            {String(reaction.die)} {signed(reaction.modifier)} ={" "}
            {String(reaction.total)} — {reaction.text}
          </p>
        )}

        <h3>Morale</h3>
        <p className="tkf-hint">
          A morale check is 2D6 + quality against 8 + pressure. A success
          steadies a shaken unit; a failure by 1 or 2 shakes it; a failure by 3
          or more breaks it. A suppression weapon&apos;s check uses its damage
          as the pressure.
        </p>
        <label className="tkf-field tkf-field--narrow">
          <span>Pressure</span>
          <input
            type="number"
            min={0}
            max={4}
            value={pressure}
            onChange={(event) => {
              setPressure(Math.max(0, Number(event.target.value)));
            }}
          />
        </label>
        <h3>Missile clusters</h3>
        <p className="tkf-hint">
          After a penetrating missile hit, roll 2D6: the chart says how many of
          the salvo&apos;s clusters land. The listed damage is split across
          them, rounded up, and a hit does at least one point.
        </p>
        <div className="tkf-rollgrid">
          <label className="tkf-field">
            <span>Salvo</span>
            <select
              value={clusterWeaponId}
              onChange={(event) => {
                setClusterWeaponId(event.target.value);
              }}
            >
              {CLUSTER_WEAPONS.map((weapon) => (
                <option key={weapon.id} value={weapon.id}>
                  {weapon.name}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="tkf-button" onClick={rollMissiles}>
            Roll clusters
          </button>
        </div>
        {cluster !== undefined && (
          <p className="tkf-ok" role="status">
            <strong>{cluster.name}</strong>: {String(cluster.die)} —{" "}
            {String(cluster.hits)} of {String(cluster.clusters)} clusters land.{" "}
            Full salvo {String(cluster.fullDamage)}, this hit{" "}
            <strong>{String(cluster.damage)}</strong>.
          </p>
        )}
        {roll !== undefined && (
          <p
            className={roll.success === false ? "tkf-problem" : "tkf-ok"}
            role="status"
          >
            <strong>{roll.label}</strong>: rolled {String(roll.die)}{" "}
            {signed(roll.modifier)} = {String(roll.total)}
            {roll.target === undefined
              ? ""
              : ` against ${String(roll.target)}`}
            {roll.success === undefined
              ? ""
              : roll.success
                ? " — success."
                : " — failure."}{" "}
            {roll.text}
          </p>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="tkf-mines">
        <h2 id="tkf-mines">Minefields</h2>
        <p className="tkf-hint">
          A mine is laid, not fired. Mark its hex; when a unit enters, one mine
          goes off without an attack roll. Compare its WR with the facing&apos;s
          DR exactly as a hit: lower WR strips one DR, equal or higher does the
          damage. Resolve each unit in the hex separately, then reveal the
          field. Ground mines serve infantry; space mines serve naval units.
        </p>
        <div className="tkf-grid">
          <label className="tkf-field">
            <span>Mine</span>
            <select
              value={mineWeaponId}
              onChange={(event) => {
                setMineWeaponId(event.target.value);
              }}
            >
              {MINE_WEAPONS.map((weapon) => (
                <option key={weapon.id} value={weapon.id}>
                  {weapon.name} (
                  {weapon.domain === "naval" ? "space" : "ground"})
                </option>
              ))}
            </select>
          </label>
          <label className="tkf-field tkf-field--narrow">
            <span>Side</span>
            <input
              type="text"
              value={mineSide}
              onChange={(event) => {
                setMineSide(event.target.value);
              }}
            />
          </label>
          <label className="tkf-field tkf-field--narrow">
            <span>Hex</span>
            <input
              type="text"
              value={mineHex}
              onChange={(event) => {
                setMineHex(event.target.value);
              }}
            />
          </label>
          <label className="tkf-field tkf-field--narrow">
            <span>Mines</span>
            <input
              type="number"
              min={1}
              max={50}
              value={mineStrength}
              onChange={(event) => {
                setMineStrength(Math.max(1, Number(event.target.value)));
              }}
            />
          </label>
        </div>
        <div className="tkf-actions">
          <button type="button" className="tkf-button" onClick={layMine}>
            Lay minefield
          </button>
          <span className="tkf-hint">
            Current terrain: {terrain?.name ?? "unknown"}. The mine must match
            it.
          </span>
        </div>
        {minefields.length > 0 ? (
          <ul className="tkf-list">
            {minefields.map((field) => {
              const weapon = weaponById(field.weaponId);
              return (
                <li key={field.id}>
                  <label>
                    <input
                      type="radio"
                      name="tkf-active-minefield"
                      checked={activeMinefield?.id === field.id}
                      onChange={() => {
                        setMineFieldId(field.id);
                      }}
                    />{" "}
                    <strong>{field.side}</strong> {field.hex} —{" "}
                    {weapon?.name ?? field.weaponId} ×
                    {String(field.strength)} (
                    {field.environment === "space" ? "space" : "ground"},{" "}
                    {field.revealed ? "revealed" : "hidden"}
                    {field.armed ? "" : ", spent"})
                  </label>{" "}
                  <button
                    type="button"
                    className="tkf-button tkf-button--quiet"
                    disabled={field.revealed}
                    onClick={() => {
                      revealMine(field.id);
                    }}
                  >
                    Reveal
                  </button>{" "}
                  <button
                    type="button"
                    className="tkf-button tkf-button--quiet"
                    onClick={() => {
                      removeMine(field.id);
                    }}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="tkf-hint">No minefields are on the table.</p>
        )}
        {activeMinefield !== undefined && (
          <>
            <div className="tkf-grid">
              <label className="tkf-field">
                <span>Trigger against</span>
                <select
                  value={mineTarget?.id ?? ""}
                  onChange={(event) => {
                    setMineTargetId(event.target.value);
                  }}
                >
                  {shown.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.design.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="tkf-field">
                <span>Facing</span>
                <select
                  value={activeFacing}
                  onChange={(event) => {
                    setMineFacing(event.target.value as Arc);
                  }}
                >
                  {mineArcs.map((arc) => (
                    <option key={arc} value={arc}>
                      {arcLabel(arc)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="tkf-actions">
              <button
                type="button"
                className="tkf-button"
                onClick={triggerMine}
              >
                Trigger one mine
              </button>
              <span className="tkf-hint">
                {activeMinefield.side} at {activeMinefield.hex}:{" "}
                {String(activeMinefield.strength)} mines left. One is consumed
                per triggering unit.
              </span>
            </div>
          </>
        )}
        {mineStatus !== "" && (
          <p className="tkf-ok" role="status">
            {mineStatus}
          </p>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="tkf-units">
        <h2 id="tkf-units">Units</h2>
        <div className="tkf-tracker">
          {shown.map((saved) => {
            const track = play.units[saved.id] ?? playUnitFor(saved.design);
            const arcs = arcsFor(saved.design);
            return (
              <section
                key={saved.id}
                className="tkf-track"
                aria-label={saved.design.name}
              >
                <header className="tkf-track__head">
                  <h3>
                    <Link to={sheetHref(saved.id)}>{saved.design.name}</Link>
                  </h3>
                  <span className="tkf-hint">{saved.design.class}</span>
                </header>
                <ul className="tkf-track__arcs">
                  {arcs.map((arc) => {
                    const defence = track.defence[arc] ??
                      saved.design.defence[arc] ?? { rating: 0, integrity: 0 };
                    return (
                      <li key={arc} className="tkf-arc tkf-arc--live">
                        <span className="tkf-arc__name">{arcLabel(arc)}</span>
                        <span className="tkf-arc__value">
                          DR {String(defence.rating)}
                        </span>
                        <span className="tkf-stepper">
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} DR down`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  rating: step(defence.rating, -1),
                                }),
                              );
                            }}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} DR up`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  rating: step(defence.rating, 1),
                                }),
                              );
                            }}
                          >
                            +
                          </button>
                        </span>
                        <span className="tkf-arc__value">
                          INT {String(defence.integrity)}
                        </span>
                        <span className="tkf-stepper">
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} integrity down`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  integrity: step(defence.integrity, -1),
                                }),
                              );
                            }}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} integrity up`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  integrity: step(defence.integrity, 1),
                                }),
                              );
                            }}
                          >
                            +
                          </button>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <div className="tkf-nerve">
                  <span
                    className={`tkf-nerve__badge tkf-nerve__badge--${track.morale}`}
                  >
                    {MORALE_LABEL[track.morale]}
                  </span>
                  <select
                    aria-label={`${saved.design.name} nerve`}
                    value={track.morale}
                    onChange={(event) => {
                      setTrack(
                        saved.id,
                        withMorale(
                          track,
                          event.target.value as MoraleState,
                        ),
                      );
                    }}
                  >
                    {(["steady", "shaken", "broken"] as const).map((state) => (
                      <option key={state} value={state}>
                        {MORALE_LABEL[state]}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="tkf-button tkf-button--quiet"
                    onClick={() => {
                      checkMoraleOf(saved.id, saved.design, track);
                    }}
                  >
                    Check
                  </button>
                </div>
                <p className="tkf-hint">{MORALE_EFFECT[track.morale]}</p>
                <div className="tkf-track__counters">
                  <p>
                    <strong>Battery</strong> {String(track.counters.battery)}{" "}
                    banks{" "}
                    <button
                      type="button"
                      className="tkf-button tkf-button--quiet"
                      aria-label={`${saved.design.name} spend one battery bank`}
                      onClick={() => {
                        setTrack(saved.id, {
                          ...track,
                          counters: {
                            ...track.counters,
                            battery: step(track.counters.battery, -1),
                          },
                        });
                      }}
                    >
                      −1
                    </button>
                  </p>
                  {Object.entries(track.counters.ammo).map(
                    ([weaponId, shots]) => (
                      <p key={weaponId}>
                        <strong>
                          {weaponById(weaponId)?.name ?? weaponId}
                        </strong>{" "}
                        {String(shots)} shots{" "}
                        <button
                          type="button"
                          className="tkf-button tkf-button--quiet"
                          aria-label={`${saved.design.name} fire one ${weaponById(weaponId)?.name ?? weaponId}`}
                          onClick={() => {
                            setTrack(saved.id, {
                              ...track,
                              counters: {
                                ...track.counters,
                                ammo: {
                                  ...track.counters.ammo,
                                  [weaponId]: step(shots, -1),
                                },
                              },
                            });
                          }}
                        >
                          −1
                        </button>
                      </p>
                    ),
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </div>
  );
}

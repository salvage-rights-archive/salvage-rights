// The table tracker turned into a playable battle aid. A scenario supplies a map, deployment, objectives and a
// turn limit. The page keeps initiative, MP, facing, armour, criticals, ammunition, morale and a log; the attack
// console rolls the same resolver the rules tests cover. It is still a table aid: the player chooses the target and
// facing, and the app records what happened.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  playUnitFor,
  withArcDefence,
  withMorale,
  type PlayUnit,
} from "../data/counters";
import { effectiveSkills } from "../data/pilots";
import {
  SCENARIOS,
  scenarioById,
  scenarioDeployment,
  scenarioTerrain,
  type Scenario,
} from "../data/scenarios";
import { sampleUnitById } from "../rules/data";
import {
  STAR_CLASSES,
  TERRAIN,
  terrainById,
  tileLight,
} from "../data/terrain";
import type { StarClassId, TerrainId } from "../data/terrain";
import { arcsFor, arcLabel } from "../rules/arcs";
import { resolveAttack, type AttackResult } from "../rules/combat";
import { WEAPONS, weaponById } from "../rules/catalog";
import {
  isClusterWeapon,
  rollCluster,
  type ClusterResult,
} from "../rules/cluster";
import {
  disabledCount,
  gunneryPenalty,
  moralePenalty,
  mpPenalty,
  statusLines,
} from "../rules/critical";
import { defaultRng, check, type CheckResult } from "../rules/dice";
import { hexDistance, hexKey, hexLabel, type Hex } from "../rules/hex";
import {
  HEADING_LABELS,
  headingFromStep,
  headingLabel,
  lineOfSight,
  proposedArc,
  sightCover,
  type SightMap,
} from "../rules/los";
import { initiativeFor } from "../rules/initiative";
import {
  ALTITUDE_MAX,
  altitudeLabel,
  clampAltitude,
  climbCost,
  spaceDistanceKm,
} from "../rules/space3d";
import { baseMp, reachableHexes, type MoveGrid } from "../rules/movement";
import {
  MORALE_EFFECT,
  MORALE_LABEL,
  moraleCheck,
  nextMorale,
  rollReactionWith,
  type MoraleState,
  type ReactionResult,
} from "../rules/morale";
import {
  autoEjectionFor,
  canAct,
  ejectPilot,
  ejectionFor,
  ejectionLine,
  isAbandoned,
  EJECTION_NOTE,
} from "../rules/ejection";
import { layMinefield, mineWeapons, triggerMinefield } from "../rules/mines";
import type { Arc, Side, UnitDesign } from "../rules/types";
import { contactMatches, parseContactResult } from "../contact/contract";
import { contactForBattle, contactPrompt } from "./contactIssue";
import { scenarioDebrief } from "../rules/debrief";
import { applyContactResult, contactSummary } from "./contactResult";
import { HexBoard, type BoardUnit } from "./HexBoard";
import { applyShot } from "./shot";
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
    hint: "Roll initiative, call support and settle any reaction before anything moves.",
  },
  {
    id: "movement",
    name: "Movement",
    hint: "Activate a unit, spend MP, and declare any facing change. Terrain pays on entry.",
  },
  {
    id: "attack",
    name: "Attack",
    hint: "Resolve each weapon against the facing it bears on. The console below does the maths.",
  },
  {
    id: "end",
    name: "End",
    hint: "Mark heat, battery and ammunition, check objectives, then hand the turn over.",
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

const sideLabel = (side: Side): string => (side === "blue" ? "Blue" : "Red");

const addLog = (
  play: PlayState,
  text: string,
  tone: "good" | "bad" | "note" = "note",
): PlayState => ({
  ...play,
  log: [
    {
      id: crypto.randomUUID(),
      turn: play.turn,
      text,
      tone,
    },
    ...(play.log ?? []),
  ].slice(0, 80),
});

export default function PlayPage() {
  const { units, force, storage, problem, reload } = useLibrary();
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
  const [scenarioPick, setScenarioPick] = useState(
    SCENARIOS[0]?.id ?? "",
  );
  const [weaponId, setWeaponId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [facingEdit, setFacingEdit] = useState<Arc>();
  const [distanceEdit, setDistanceEdit] = useState<number>();
  const [coverEdit, setCoverEdit] = useState<number>();
  const [movementEdit, setMovementEdit] = useState<number>();
  const [attackResult, setAttackResult] = useState<AttackResult>();
  const [attackText, setAttackText] = useState("");
  const [startProblem, setStartProblem] = useState("");
  const [ignoreSight, setIgnoreSight] = useState(false);
  const [contactText, setContactText] = useState("");
  const [contactStatus, setContactStatus] = useState("");
  const [contactRefused, setContactRefused] = useState(false);
  const [contactCopied, setContactCopied] = useState(false);

  const forceIds = force?.unitIds;
  const shown =
    play?.scenarioId !== undefined
      ? units.filter((unit) => play.units[unit.id] !== undefined)
      : (forceIds ?? []).length > 0
        ? units.filter((unit) => forceIds?.includes(unit.id))
        : [...units];

  useEffect(() => {
    if (!storage) return;
    let cancelled = false;
    void storage.getPlay().then((existing) => {
      if (cancelled) return;
      const ids = forceIds ?? [];
      const base =
        ids.length > 0
          ? units.filter((unit) => ids.includes(unit.id))
          : [...units];
      const list = [...base];
      // A scenario can save its own starter units. They stay in the play record even when the current force
      // points somewhere else.
      if (existing?.scenarioId !== undefined) {
        for (const id of Object.keys(existing.units)) {
          const found = units.find((unit) => unit.id === id);
          if (found && !list.some((unit) => unit.id === id)) list.push(found);
        }
      }
      setPlay(playFor(list, existing));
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

  const change = (next: PlayState) => {
    setPlay(next);
    void storage.savePlay(next);
  };

  // The hand-off, table side. A contact is issued from the record as it stands; a result only applies to the contact
  // it answers, which is what the battle id and the seed check.
  const contact = play.contact;
  // A contact prompt: an enemy a hex away from the active unit is exactly the case the table has no procedure for, so
  // the console offers the hand-off rather than waiting for the player to remember the panel three screens down.
  const prompt = contactPrompt(play);
  const promptEnemy = units.find((unit) => unit.id === prompt?.enemyId);
  const contactHex =
    play.activeUnitId === undefined
      ? "D4"
      : (() => {
          const track = play.units[play.activeUnitId];
          return track?.position === undefined ? "D4" : hexLabel(track.position);
        })();

  const issueContact = () => {
    const issued = contactForBattle(play, {
      battleId: `battle-${crypto.randomUUID()}`,
      hex: contactHex,
      seed: Math.floor(Math.random() * 1_000_000_000),
      designs: (unitId) => units.find((unit) => unit.id === unitId)?.design,
    });
    if (issued === undefined) {
      setContactRefused(true);
      setContactStatus(
        "There is nothing to hand off: no unit in this record has a sheet saved here.",
      );
      return;
    }
    change({ ...play, contact: issued });
    setContactCopied(false);
    setContactRefused(false);
    setContactStatus(
      `Contact issued at ${contactHex}: ${String(issued.blue.length)} blue and ${String(issued.red.length)} red stands, seed ${String(issued.seed)}.`,
    );
  };

  const copyContact = async () => {
    if (contact === undefined) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(contact, null, 2));
      setContactCopied(true);
    } catch {
      setContactCopied(false);
    }
  };

  const applyContact = () => {
    if (contact === undefined) {
      setContactRefused(true);
      setContactStatus(
        "Issue a contact before pasting a result: the seed is what ties the two together.",
      );
      return;
    }
    const result = parseContactResult(contactText);
    if (result === undefined) {
      setContactRefused(true);
      setContactStatus("That text is not a contact result. Copy the whole object from the contact page.");
      return;
    }
    if (!contactMatches(contact, result)) {
      setContactRefused(true);
      setContactStatus(
        "That result answers a different contact: its battle or seed does not match the one issued here.",
      );
      return;
    }
    const next = applyContactResult(play, result);
    change({ ...next, contact: undefined });
    setContactText("");
    setContactRefused(false);
    setContactStatus(
      `${contactSummary(result)} The arcs, the ammunition and the objectives are marked; the log has the after-action.`,
    );
  };

  const clearAttack = () => {
    setAttackResult(undefined);
    setAttackText("");
  };

  const setTrack = (id: string, track: PlayUnit, log?: string) => {
    const next = {
      ...play,
      units: { ...play.units, [id]: track },
    };
    change(log === undefined ? next : addLog(next, log));
  };

  const scenario = scenarioById(play.scenarioId);
  const terrain = terrainById(play.terrainId);
  const environment = scenario?.environment ?? terrain?.environment ?? "ground";
  const sides = play.sides ?? {};
  const sideOf = (id: string): Side => sides[id] ?? "blue";
  const sightMap: SightMap | undefined =
    scenario === undefined
      ? undefined
      : {
          blocks: (hex) =>
            terrainById(scenarioTerrain(scenario, hex) ?? "countryside")
              ?.blocksLineOfSight ?? false,
          cover: (hex) =>
            terrainById(scenarioTerrain(scenario, hex) ?? "countryside")
              ?.cover ?? 0,
        };
  const headingOf = (id: string, side: Side): number =>
    play.units[id]?.heading ?? (side === "blue" ? 0 : 3);
  const activeSide = play.initiative?.active ?? "blue";
  const active =
    shown.find((unit) => unit.id === play.activeUnitId) ??
    shown.find((unit) => sideOf(unit.id) === activeSide) ??
    shown[0];
  const activeTrack =
    active === undefined
      ? undefined
      : play.units[active.id] ?? playUnitFor(active.design);
  const activeSideForUnit =
    active === undefined ? undefined : sideOf(active.id);
  const activeArcs = active === undefined ? [] : arcsFor(active.design);
  const activeFacing =
    activeTrack?.facing !== undefined && activeArcs.includes(activeTrack.facing)
      ? activeTrack.facing
      : (activeArcs[0] ?? "front");
  const activeMp =
    active === undefined || activeTrack === undefined || !canAct(activeTrack)
      ? 0
      : Math.max(
          0,
          baseMp(active.design) -
            mpPenalty(activeTrack) -
            (activeTrack.mpSpent ?? 0),
        );

  const grid: MoveGrid | undefined =
    scenario === undefined
      ? undefined
      : {
          contains: (hex: Hex) =>
            scenario.map.some(
              (tile) => tile.col === hex.col && tile.row === hex.row,
            ),
          costAt: (hex: Hex) => {
            const tile = scenario.map.find(
              (entry) => entry.col === hex.col && entry.row === hex.row,
            );
            return terrainById(tile?.terrainId ?? "countryside")?.moveCost ?? 1;
          },
          passable: (hex: Hex) => {
            const tile = scenario.map.find(
              (entry) => entry.col === hex.col && entry.row === hex.row,
            );
            if (tile === undefined) return false;
            if (active === undefined) return true;
            if (active.design.class === "air" || active.design.class === "spacecraft")
              return true;
            return tile.terrainId !== "deep-water";
          },
        };

  const reachable =
    activeTrack?.position !== undefined &&
    grid !== undefined &&
    play.phase === "movement"
      ? new Map(
          reachableHexes(activeTrack.position, activeMp, grid).map((entry) => [
            hexKey(entry.hex),
            entry.cost,
          ]),
        )
      : new Map<string, number>();

  const enemies =
    activeSideForUnit === undefined
      ? []
      : shown.filter(
          (unit) =>
            sideOf(unit.id) !== activeSideForUnit &&
            !(play.units[unit.id] ?? playUnitFor(unit.design)).criticals.destroyed,
        );
  const attackTarget =
    enemies.find((unit) => unit.id === targetId) ?? enemies[0];
  const attackTargetTrack =
    attackTarget === undefined
      ? undefined
      : play.units[attackTarget.id] ?? playUnitFor(attackTarget.design);
  const targetArcs =
    attackTarget === undefined ? [] : arcsFor(attackTarget.design);

  const attackerHex = activeTrack?.position;
  const targetHex = attackTargetTrack?.position;
  const altitudeOf = (track: PlayUnit | undefined): number =>
    track?.altitude ?? 0;
  const autoDistance =
    scenario !== undefined && attackerHex !== undefined && targetHex !== undefined
      ? environment === "space"
        ? spaceDistanceKm(
            attackerHex,
            targetHex,
            scenario.hexKm,
            altitudeOf(activeTrack),
            altitudeOf(attackTargetTrack),
          )
        : hexDistance(attackerHex, targetHex) * scenario.hexKm
      : undefined;
  const distanceKm = distanceEdit ?? autoDistance ?? 0;
  const sight =
    sightMap === undefined || attackerHex === undefined || targetHex === undefined
      ? undefined
      : lineOfSight(attackerHex, targetHex, sightMap);
  const targetFacing =
    facingEdit !== undefined && targetArcs.includes(facingEdit)
      ? facingEdit
      : attackTarget !== undefined && targetHex !== undefined && attackerHex !== undefined
        ? proposedArc(
            headingOf(attackTarget.id, sideOf(attackTarget.id)),
            targetHex,
            attackerHex,
            targetArcs,
            {
              space: environment === "space",
              altitudeDelta: altitudeOf(activeTrack) - altitudeOf(attackTargetTrack),
            },
          )
        : (targetArcs[0] ?? "front");
  const weaponMounts =
    active === undefined
      ? []
      : active.design.weapons.filter((mounted) => {
          const weapon = weaponById(mounted.weaponId);
          const ammo =
            activeTrack === undefined
              ? undefined
              : activeTrack.counters.ammo[mounted.weaponId];
          return (
            weapon !== undefined &&
            !weapon.traits?.includes("mine") &&
            weapon.rangeKm[environment] !== undefined &&
            (weapon.ammoPerTon === undefined || (ammo ?? 0) > 0) &&
            activeTrack !== undefined &&
            disabledCount(activeTrack, mounted.weaponId) < mounted.count
          );
        });
  const weaponMount =
    weaponMounts.find((mounted) => mounted.weaponId === weaponId) ??
    weaponMounts.find((mounted) => {
      const reach = weaponById(mounted.weaponId)?.rangeKm[environment];
      return reach !== undefined && reach >= distanceKm;
    }) ??
    weaponMounts[0];
  const weapon =
    weaponMount === undefined ? undefined : weaponById(weaponMount.weaponId);
  const autoCover =
    sight !== undefined
      ? sightCover(sight)
      : scenario !== undefined && attackTargetTrack?.position !== undefined
        ? (terrainById(
            scenarioTerrain(scenario, attackTargetTrack.position) ?? "countryside",
          )?.cover ?? 0)
        : 0;
  const cover = coverEdit ?? autoCover;
  const autoMovement = attackTargetTrack?.moved === true ? 1 : 0;
  const targetMovement = movementEdit ?? autoMovement;
  const baseGunnery =
    active?.pilot === undefined ? 4 : effectiveSkills(active.pilot).gunnery;
  const gunnery =
    activeTrack === undefined
      ? baseGunnery
      : Math.max(
          1,
          baseGunnery -
            gunneryPenalty(activeTrack) -
            (activeTrack.morale === "shaken" ? 1 : 0),
        );

  const minefields = play.minefields ?? [];
  const activeMinefield =
    minefields.find((field) => field.id === mineFieldId) ?? minefields[0];
  const mineTarget =
    shown.find((unit) => unit.id === mineTargetId) ?? shown[0];
  const mineArcs = mineTarget ? arcsFor(mineTarget.design) : [];
  const activeMineFacing = mineArcs.includes(mineFacing)
    ? mineFacing
    : (mineArcs[0] ?? "front");

  const advancePhase = () => {
    const index = PHASES.findIndex((entry) => entry.id === play.phase);
    if (index === PHASES.length - 1) {
      const resetTracks = Object.fromEntries(
        Object.entries(play.units).map(([id, track]) => [
          id,
          {
            ...track,
            mpSpent: 0,
            activated: false,
            moved: false,
            fired: false,
          },
        ]),
      ) as Record<string, PlayUnit>;
      change({
        ...play,
        turn: play.turn + 1,
        phase: "command",
        initiative: undefined,
        activeUnitId: "",
        units: resetTracks,
      });
      setStatus(`Turn ${String(play.turn + 1)}. Roll initiative.`);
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
    const result: CheckResult = moraleCheck(
      design.quality,
      pressure + moralePenalty(track),
    );
    const next = nextMorale(track.morale, result);
    // A pilot whose nerve breaks is taken out of the machine by the automated eject system rather than left in it.
    const seat = autoEjectionFor({ morale: next });
    const updated = withMorale(track, next);
    setTrack(id, seat === undefined ? updated : ejectPilot(updated, seat));
    setRoll({
      label: `${design.name} morale`,
      die: result.die,
      modifier: result.modifier,
      total: result.total,
      target: result.targetNumber,
      success: result.success,
      text:
        seat === undefined
          ? `${MORALE_LABEL[next]} — ${MORALE_EFFECT[next]}`
          : `${MORALE_LABEL[next]} — ${EJECTION_NOTE[seat]}`,
    });
  };

  const rollFirstContact = () => {
    setReaction(rollReactionWith(reactionModifier));
  };

  const rollMissiles = () => {
    const found = CLUSTER_WEAPONS.find(
      (entry) => entry.id === clusterWeaponId,
    );
    if (found === undefined) return;
    setCluster({ ...rollCluster(found), name: found.name });
  };

  const rollInitiative = () => {
    const blue = shown.find((unit) => sideOf(unit.id) === "blue");
    const red = shown.find((unit) => sideOf(unit.id) === "red");
    const result = initiativeFor(
      {
        blue: { quality: blue?.design.quality ?? "regular" },
        red: { quality: red?.design.quality ?? "regular" },
        current: play.initiative?.active,
      },
      defaultRng,
    );
    const first = shown.find((unit) => sideOf(unit.id) === result.active);
    change(
      addLog(
        {
          ...play,
          initiative: result,
          activeUnitId: first?.id ?? "",
        },
        `Initiative: Blue ${String(result.blue)} (${String(result.dieBlue)}), Red ${String(result.red)} (${String(result.dieRed)}). ${sideLabel(result.active)} acts first.`,
        "note",
      ),
    );
    setStatus(`${sideLabel(result.active)} has the initiative.`);
  };

  const startScenario = async (chosen: Scenario, useCurrent: boolean) => {
    setStartProblem("");
    setStatus("");
    try {
      let list = await storage.listUnits();
      if (!useCurrent) {
        for (const id of [...chosen.blue, ...chosen.red]) {
          if (!list.some((unit) => unit.id === id)) {
            // A scenario may seed its own enemies, which is how a threat such as the Na'xir reaches the table.
            const design =
              chosen.designs?.find((entry) => entry.id === id) ??
              sampleUnitById(id);
            if (design) await storage.saveUnit(design);
          }
        }
        list = await storage.listUnits();
      }
      const ids = [...chosen.blue, ...chosen.red];
      const currentIds = forceIds ?? [];
      const candidates = useCurrent
        ? list.filter((unit) =>
            currentIds.length === 0 ? true : currentIds.includes(unit.id),
          )
        : list.filter((unit) => ids.includes(unit.id));
      if (candidates.length < 2) {
        setStartProblem(
          "This scenario needs at least two units. Build one, or use the starter battle.",
        );
        return;
      }
      const forcedSides = force?.sides ?? {};
      const forcedBlue = candidates
        .filter((unit) => forcedSides[unit.id] === "blue")
        .map((unit) => unit.id);
      const forcedRed = candidates
        .filter((unit) => forcedSides[unit.id] === "red")
        .map((unit) => unit.id);
      const useSavedSides = forcedBlue.length > 0 && forcedRed.length > 0;
      const blueIds = useCurrent
        ? useSavedSides
          ? forcedBlue
          : candidates
              .slice(0, Math.max(1, Math.ceil(candidates.length / 2)))
              .map((unit) => unit.id)
        : chosen.blue;
      const redIds = useCurrent
        ? useSavedSides
          ? forcedRed
          : candidates
              .slice(Math.max(1, Math.ceil(candidates.length / 2)))
              .map((unit) => unit.id)
        : chosen.red;
      const tracks: Record<string, PlayUnit> = {};
      const nextSides: Record<string, Side> = {};
      for (const [side, selectedIds] of [
        ["blue", blueIds],
        ["red", redIds],
      ] as const) {
        const positions = scenarioDeployment(chosen, side, selectedIds.length);
        selectedIds.forEach((id, index) => {
          const saved = list.find((unit) => unit.id === id);
          if (saved === undefined) return;
          const fresh = playUnitFor(saved.design);
          tracks[id] = {
            ...fresh,
            position: positions[index],
            facing: "front",
            activated: false,
          };
          nextSides[id] = side;
        });
      }
      const next: PlayState = {
        ...play,
        scenarioId: chosen.id,
        sides: nextSides,
        units: tracks,
        turn: 1,
        phase: "command",
        initiative: undefined,
        activeUnitId: "",
        objectivesDone: {},
        minefields: [],
        log: [
          {
            id: crypto.randomUUID(),
            turn: 1,
            text: `${chosen.name} begins. ${chosen.deployment}`,
            tone: "note",
          },
        ],
      };
      change(next);
      await reload();
      setStatus(`${chosen.name} is set up. Roll initiative.`);
    } catch {
      setStartProblem("This browser did not let us save the starter units.");
    }
  };

  const moveActive = (hex: Hex) => {
    if (
      active === undefined ||
      activeTrack === undefined ||
      activeTrack.position === undefined ||
      play.phase !== "movement"
    ) {
      return;
    }
    if (play.initiative !== undefined && sideOf(active.id) !== activeSide) {
      setStatus(`It is ${sideLabel(activeSide)}'s initiative.`);
      return;
    }
    const cost = reachable.get(hexKey(hex));
    if (cost === undefined) {
      setStatus("That hex is not reachable with the MP left.");
      return;
    }
    if (
      shown.some(
        (unit) =>
          unit.id !== active.id &&
          play.units[unit.id]?.position !== undefined &&
          hexKey(play.units[unit.id]!.position!) === hexKey(hex),
      )
    ) {
      setStatus("Another unit is already in that hex.");
      return;
    }
    const nextTrack: PlayUnit = {
      ...activeTrack,
      position: hex,
      heading: headingFromStep(
        activeTrack.position,
        hex,
        headingOf(active.id, sideOf(active.id)),
      ),
      mpSpent: (activeTrack.mpSpent ?? 0) + cost,
      moved: true,
      activated: true,
    };
    change(
      addLog(
        {
          ...play,
          units: { ...play.units, [active.id]: nextTrack },
        },
        `${active.design.name} moves to ${hexLabel(hex)} (${String(cost)} MP).`,
        "note",
      ),
    );
    setStatus(`${active.design.name} is at ${hexLabel(hex)}.`);
  };

  const passInitiative = () => {
    if (play.initiative === undefined) {
      setStatus("Roll initiative first.");
      return;
    }
    const nextSide: Side = activeSide === "blue" ? "red" : "blue";
    const first = shown.find((unit) => sideOf(unit.id) === nextSide);
    change({
      ...play,
      activeUnitId: first?.id ?? "",
      initiative: { ...play.initiative, active: nextSide },
    });
    setStatus(`${sideLabel(nextSide)} now has the initiative.`);
  };

  const selectUnit = (id: string) => {
    change({ ...play, activeUnitId: id });
    setWeaponId("");
    setTargetId("");
    setFacingEdit(undefined);
    setDistanceEdit(undefined);
    setCoverEdit(undefined);
    setMovementEdit(undefined);
    setAttackResult(undefined);
    setAttackText("");
    setIgnoreSight(false);
  };

  const endActivation = () => {
    if (active === undefined || activeTrack === undefined) return;
    const next = {
      ...play,
      activeUnitId: "",
      units: {
        ...play.units,
        [active.id]: { ...activeTrack, activated: true },
      },
    };
    change(
      addLog(
        next,
        `${active.design.name} ends its activation.`,
        "note",
      ),
    );
  };

  const resolveAttackNow = () => {
    if (
      active === undefined ||
      activeTrack === undefined ||
      attackTarget === undefined ||
      attackTargetTrack === undefined ||
      weapon === undefined
    ) {
      setAttackText("Choose an attacker, a target and a weapon first.");
      return;
    }
    if (play.initiative !== undefined && sideOf(active.id) !== activeSide) {
      setAttackText(`It is ${sideLabel(activeSide)}'s initiative.`);
      return;
    }
    if (sight !== undefined && !sight.clear && !ignoreSight) {
      setAttackText(
        `No line of sight: ${sight.blockedBy === undefined ? "a hex" : hexLabel(sight.blockedBy)} blocks the shot. Change position, or overrule it with the table's own call.`,
      );
      return;
    }
    const result = resolveAttack({
      weaponId: weapon.id,
      attackerGunnery: gunnery,
      distanceKm,
      environment,
      target: attackTarget.design,
      facing: targetFacing,
      targetMovement,
      cover,
    });
    if (result === undefined) {
      setAttackText("That shot cannot be resolved: the arc or weapon is missing.");
      return;
    }
    const shot = applyShot({
      play,
      attackerId: active.id,
      attackerDesign: active.design,
      targetId: attackTarget.id,
      targetDesign: attackTarget.design,
      weapon,
      facing: targetFacing,
      distanceKm,
      result,
    });
    setAttackResult(result);
    setAttackText(shot.text);
    change(shot.play);
  };

  const layMine = () => {
    const field = layMinefield({
      weaponId: mineWeaponId,
      side: mineSide,
      environment,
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
    const found = weaponById(field.weaponId);
    setMineStatus(
      `${field.side} lays ${String(field.strength)} ${found?.name ?? field.weaponId}${field.strength === 1 ? "" : "s"} at ${field.hex}.`,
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
      facing: activeMineFacing,
    });
    if (result === undefined) {
      setMineStatus("That field is spent, or the unit has no defence on that facing.");
      return;
    }
    const track =
      play.units[mineTarget.id] ?? playUnitFor(mineTarget.design);
    const nextTrack = withArcDefence(
      track,
      activeMineFacing,
      result.defenceAfter,
    );
    change({
      ...play,
      minefields: minefields.map((field) =>
        field.id === result.minefield.id ? result.minefield : field,
      ),
      units: { ...play.units, [mineTarget.id]: nextTrack },
    });
    setMineFieldId(result.minefield.id);
    const left = result.minefield.armed
      ? `${String(result.minefield.strength)} mines left.`
      : "The field is spent.";
    if (!result.penetrated) {
      setMineStatus(
        `${result.weapon.name} at ${result.minefield.hex} wears 0.1 AV off ${mineTarget.design.name} (${arcLabel(activeMineFacing)}). ${left}`,
      );
      return;
    }
    setMineStatus(
      `${result.weapon.name} at ${result.minefield.hex} hits ${mineTarget.design.name} for ${String(result.damage)}${result.destroyed ? " and destroys it" : ""}. ${left}`,
    );
  };

  const toggleObjective = (id: string) => {
    change({
      ...play,
      objectivesDone: {
        ...play.objectivesDone,
        [id]: !(play.objectivesDone?.[id] ?? false),
      },
    });
  };

  const resetGame = () => {
    if (scenario !== undefined) {
      void startScenario(scenario, true);
      return;
    }
    change(playFor(shown));
    setStatus("Counters reset. No scenario is loaded.");
    setReaction(undefined);
    setRoll(undefined);
  };

  return (
    <div className="sr-page tkf">
      <h1>Play</h1>
      <p className="tkf-lead">
        A scenario, two sides, initiative, movement on a hex map, and an attack
        console that marks the armour, ammunition, criticals and nerve. The
        table still decides the target and the facing; the app keeps the turn.
      </p>
      {problem !== "" && <p className="tkf-problem">{problem}</p>}
      {startProblem !== "" && <p className="tkf-problem">{startProblem}</p>}

      <section className="tkf-section" aria-labelledby="tkf-scenario">
        <h2 id="tkf-scenario">Scenario</h2>
        <div className="tkf-grid">
          <label className="tkf-field">
            <span>Starter</span>
            <select
              value={scenarioPick}
              onChange={(event) => {
                setScenarioPick(event.target.value);
              }}
            >
              {SCENARIOS.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} · {entry.budget} Requisition
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="tkf-hint">
          “Load starter battle” saves and deploys the sample units. “Use current
          force” splits the saved force into Blue and Red.
        </p>
        <div className="tkf-actions">
          <button
            type="button"
            className="tkf-button"
            onClick={() => {
              const chosen = scenarioById(scenarioPick);
              if (chosen) void startScenario(chosen, false);
            }}
          >
            Load starter battle
          </button>
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            onClick={() => {
              const chosen = scenarioById(scenarioPick);
              if (chosen) void startScenario(chosen, true);
            }}
          >
            Use current force
          </button>
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            onClick={resetGame}
          >
            Reset counters
          </button>
          <Link className="tkf-button tkf-button--quiet" to={tkfHref("force")}>
            Force
          </Link>
        </div>
        {scenario !== undefined ? (
          <div className="tkf-scenario-card">
            <h3>{scenario.name}</h3>
            <p>{scenario.blurb}</p>
            <dl className="tkf-facts">
              <div>
                <dt>Map</dt>
                <dd>
                  {scenario.mapColumns} × {scenario.mapRows} hexes ·{" "}
                  {scenario.hexKm} km
                </dd>
              </div>
              <div>
                <dt>Turn limit</dt>
                <dd>{scenario.turnLimit}</dd>
              </div>
              <div>
                <dt>Budget</dt>
                <dd>{scenario.budget} Requisition</dd>
              </div>
              <div>
                <dt>Deployment</dt>
                <dd>{scenario.deployment}</dd>
              </div>
            </dl>
            <h4>Objectives</h4>
            <ul className="tkf-list">
              {scenario.objectives.map((objective) => (
                <li key={objective.id}>
                  <label className="tkf-check">
                    <input
                      type="checkbox"
                      checked={play.objectivesDone?.[objective.id] ?? false}
                      onChange={() => {
                        toggleObjective(objective.id);
                      }}
                    />
                    <span>{objective.text}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className="tkf-hint">
              {
                scenarioDebrief({
                  objectives: scenario.objectives,
                  done: play.objectivesDone,
                  turn: play.turn,
                  turnLimit: scenario.turnLimit,
                  units: play.units,
                }).line
              }
            </p>
            {play.turn > scenario.turnLimit && (
              <p className="tkf-problem">Time is up. Check the objectives and call the winner.</p>
            )}
          </div>
        ) : (
          <p className="tkf-hint">
            No scenario is loaded. Choose one above, or keep using the free table
            with your saved units.
          </p>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="tkf-turn">
        <h2 id="tkf-turn">Turn and initiative</h2>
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
          {scenario !== undefined && (
            <span className="tkf-hint">
              of {scenario.turnLimit} turns
            </span>
          )}
        </div>
        <div className="tkf-actions">
          <button type="button" className="tkf-button" onClick={rollInitiative}>
            Roll initiative
          </button>
          <button
            type="button"
            className="tkf-button tkf-button--quiet"
            onClick={passInitiative}
          >
            Pass initiative
          </button>
          <span className="tkf-hint">
            {play.initiative === undefined
              ? "No initiative yet: roll 2D6 + the best quality on each side."
              : `Blue ${String(play.initiative.blue)} · Red ${String(play.initiative.red)} · ${sideLabel(activeSide)} acts first`}
          </span>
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
          {PHASES.find((entry) => entry.id === play.phase)?.hint}{" "}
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
              {(["ground", "space"] as const).map((entry) => (
                <optgroup
                  key={entry}
                  label={entry === "ground" ? "Ground" : "Space"}
                >
                  {TERRAIN.filter(
                    (candidate) => candidate.environment === entry,
                  ).map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.name}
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
                if (next) change({ ...play, starClass: next.id as StarClassId });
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
        {terrain !== undefined && (
          <p className="tkf-hint">
            {terrain.name}: cover +{String(terrain.cover)}, {String(terrain.moveCost)}{" "}
            MP per hex{terrain.blocksLineOfSight ? ", blocks line of sight" : ""}.{" "}
            {tileLight(play.starClass, "day")}
          </p>
        )}
        <div role="status">{status}</div>
      </section>

      {scenario !== undefined && (
        <section className="tkf-section" aria-labelledby="tkf-board">
          <h2 id="tkf-board">Battle map</h2>
          <HexBoard
            scenario={scenario}
            units={shown.map(
              (unit): BoardUnit => ({
                id: unit.id,
                name: unit.design.name,
                side: sideOf(unit.id),
                unitClass: unit.design.class,
                position: play.units[unit.id]?.position,
                selected: unit.id === active?.id,
                track: play.units[unit.id] ?? playUnitFor(unit.design),
              }),
            )}
            reachable={reachable}
            sight={
              sight === undefined ||
              attackerHex === undefined ||
              targetHex === undefined
                ? undefined
                : { from: attackerHex, to: targetHex, clear: sight.clear }
            }
            onHex={moveActive}
            onSelect={selectUnit}
          />
          {shown.length > 0 && (
            <div className="tkf-actions">
              <span className="tkf-hint">
                {active === undefined
                  ? "Select a unit on the map or in the roster."
                  : activeTrack !== undefined && isAbandoned(activeTrack)
                    ? `${active.design.name}: abandoned — no pilot, no movement, no fire.`
                    : activeTrack !== undefined && activeTrack.criticals.destroyed
                      ? `${active.design.name}: hull destroyed.`
                      : `${active.design.name}: ${String(activeMp)} MP left, at ${activeTrack?.position === undefined ? "undeployed" : hexLabel(activeTrack.position)}.`}
              </span>
              {active !== undefined && activeTrack !== undefined && (
                <>
                  <label className="tkf-field tkf-field--narrow">
                    <span>Facing</span>
                    <select
                      value={activeFacing}
                      onChange={(event) => {
                        setTrack(active.id, {
                          ...activeTrack,
                          facing: event.target.value as Arc,
                        });
                      }}
                    >
                      {activeArcs.map((arc) => (
                        <option key={arc} value={arc}>
                          {arcLabel(arc)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="tkf-button tkf-button--quiet"
                    onClick={endActivation}
                  >
                    End activation
                  </button>
                </>
              )}
            </div>
          )}
        </section>
      )}

      <section className="tkf-section" aria-labelledby="tkf-attack">
        <h2 id="tkf-attack">Attack</h2>
        {active === undefined ? (
          <p className="tkf-hint">Select an attacker first.</p>
        ) : (
          <>
            <p className="tkf-hint">
              Attacker: <strong>{active.design.name}</strong> · Gunnery{" "}
              {String(gunnery)} · {String(activeMp)} MP left. Range is automatic
              when both units are on the map.
            </p>
            <div className="tkf-grid">
              <label className="tkf-field">
                <span>Weapon</span>
                <select
                  value={weaponMount?.weaponId ?? ""}
                  onChange={(event) => {
                    setWeaponId(event.target.value);
                    clearAttack();
                  }}
                >
                  {weaponMounts.length === 0 ? (
                    <option value="">No direct-fire weapon</option>
                  ) : (
                    weaponMounts.map((mounted) => {
                      const found = weaponById(mounted.weaponId);
                      return (
                        <option key={mounted.weaponId} value={mounted.weaponId}>
                          {found?.name ?? mounted.weaponId} ×{mounted.count}
                        </option>
                      );
                    })
                  )}
                </select>
              </label>
              <label className="tkf-field">
                <span>Target</span>
                <select
                  value={attackTarget?.id ?? ""}
                  onChange={(event) => {
                    setTargetId(event.target.value);
                    setFacingEdit(undefined);
                    clearAttack();
                  }}
                >
                  {enemies.length === 0 ? (
                    <option value="">No enemy in the fight</option>
                  ) : (
                    enemies.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.design.name}
                      </option>
                    ))
                  )}
                </select>
              </label>
              <label className="tkf-field">
                <span>Facing</span>
                <select
                  value={targetFacing}
                  onChange={(event) => {
                    setFacingEdit(event.target.value as Arc);
                    clearAttack();
                  }}
                >
                  {targetArcs.map((arc) => (
                    <option key={arc} value={arc}>
                      {arcLabel(arc)}
                    </option>
                  ))}
                </select>
              </label>
              <label className="tkf-field tkf-field--narrow">
                <span>Distance km</span>
                <input
                  type="number"
                  min={0}
                  step={0.1}
                  value={distanceKm}
                  onChange={(event) => {
                    setDistanceEdit(Math.max(0, Number(event.target.value)));
                    clearAttack();
                  }}
                />
              </label>
              <label className="tkf-field tkf-field--narrow">
                <span>Cover</span>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={cover}
                  onChange={(event) => {
                    setCoverEdit(Math.max(0, Number(event.target.value)));
                    clearAttack();
                  }}
                />
              </label>
              <label className="tkf-field tkf-field--narrow">
                <span>Target move (MP)</span>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={targetMovement}
                  onChange={(event) => {
                    setMovementEdit(Math.max(0, Number(event.target.value)));
                    clearAttack();
                  }}
                />
              </label>
            </div>
            <div className="tkf-actions">
              <button
                type="button"
                className="tkf-button"
                onClick={resolveAttackNow}
                disabled={
                  weapon === undefined ||
                  attackTarget === undefined ||
                  activeTrack === undefined ||
                  !canAct(activeTrack)
                }
              >
                Resolve attack
              </button>
              {autoDistance !== undefined && (
                <button
                  type="button"
                  className="tkf-button tkf-button--quiet"
                  onClick={() => {
                    setDistanceEdit(undefined);
                    clearAttack();
                  }}
                >
                  Use map range
                </button>
              )}
              {sight !== undefined && (
                <label className="tkf-check">
                  <input
                    type="checkbox"
                    checked={ignoreSight}
                    onChange={(event) => {
                      setIgnoreSight(event.target.checked);
                    }}
                  />
                  <span>Ignore line of sight (table call)</span>
                </label>
              )}
              {activeTrack !== undefined && activeTrack.morale === "shaken" && (
                <span className="tkf-hint">Shaken: −1 Gunnery.</span>
              )}
            </div>
            {sight !== undefined && !sight.clear && (
              <p className="tkf-problem">
                Line of sight blocked by{" "}
                {sight.blockedBy === undefined ? "a hex" : hexLabel(sight.blockedBy)}.
                {autoCover > 0 ? ` The line still gives +${String(autoCover)} cover.` : ""}
              </p>
            )}
            {attackText !== "" && (
              <p
                className={attackResult?.penetrated === true ? "tkf-ok" : "tkf-hint"}
                role="status"
              >
                {attackText}
              </p>
            )}
            {attackResult !== undefined && (
              <p className="tkf-hint">
                Target number {String(attackResult.targetNumber)} · rolled{" "}
                {String(attackResult.roll.total)} ·{" "}
                {attackResult.inRange ? attackResult.band : "out of range"} ·{" "}
                {attackResult.cluster === undefined
                  ? ""
                  : `${String(attackResult.cluster.hits)} clusters, `}
                {String(attackResult.damage)} damage.
              </p>
            )}
          </>
        )}
      </section>

      <section className="tkf-section" aria-labelledby="tkf-units">
        <h2 id="tkf-units">Units</h2>
        {shown.length === 0 && (
          <p className="tkf-hint">
            No saved units yet. Load a starter battle above, or{" "}
            <Link to={tkfHref("builder")}>build one first</Link>.
          </p>
        )}
        <div className="tkf-tracker">
          {shown.map((saved) => {
            const track = play.units[saved.id] ?? playUnitFor(saved.design);
            const arcs = arcsFor(saved.design);
            const side = sideOf(saved.id);
            const mpLeft = Math.max(
              0,
              baseMp(saved.design) - mpPenalty(track) - (track.mpSpent ?? 0),
            );
            return (
              <section
                key={saved.id}
                className={`tkf-track${saved.id === active?.id ? " tkf-track--active" : ""}${track.criticals.destroyed ? " tkf-track--destroyed" : ""}`}
                aria-label={saved.design.name}
              >
                <header className="tkf-track__head">
                  <h3>
                    <Link to={sheetHref(saved.id)}>{saved.design.name}</Link>
                  </h3>
                  <span className={`tkf-side tkf-side--${side}`}>
                    {sideLabel(side)}
                  </span>
                </header>
                <p className="tkf-hint">
                  {saved.design.class} · {track.position === undefined ? "undeployed" : hexLabel(track.position)} ·{" "}
                  {String(mpLeft)} MP · {track.activated === true ? "done" : "ready"}
                </p>
                <div className="tkf-actions">
                  <button
                    type="button"
                    className="tkf-button tkf-button--quiet"
                    onClick={() => {
                      selectUnit(saved.id);
                    }}
                  >
                    Select
                  </button>
                  {track.position !== undefined && (
                    <label className="tkf-field tkf-field--narrow">
                      <span>Heading</span>
                      <select
                        aria-label={`${saved.design.name} heading`}
                        value={track.heading ?? (side === "blue" ? 0 : 3)}
                        onChange={(event) => {
                          const next = Number(event.target.value);
                          setTrack(
                            saved.id,
                            { ...track, heading: next },
                            `${saved.design.name} faces ${headingLabel(next)}.`,
                          );
                        }}
                      >
                        {HEADING_LABELS.map((label, index) => (
                          <option key={label} value={index}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {saved.design.class === "spacecraft" && (
                    <label className="tkf-field tkf-field--narrow">
                      <span>Altitude</span>
                      <select
                        aria-label={`${saved.design.name} altitude`}
                        value={track.altitude ?? 0}
                        onChange={(event) => {
                          const next = clampAltitude(Number(event.target.value));
                          const spent = climbCost(track.altitude ?? 0, next);
                          setTrack(
                            saved.id,
                            {
                              ...track,
                              altitude: next,
                              mpSpent: (track.mpSpent ?? 0) + spent,
                            },
                            `${saved.design.name} climbs to ${altitudeLabel(next)} (${String(spent)} MP).`,
                          );
                        }}
                      >
                        {Array.from({ length: ALTITUDE_MAX + 1 }, (_, band) => (
                          <option key={band} value={band}>
                            {altitudeLabel(band)}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {track.position === undefined && scenario !== undefined && (
                    <button
                      type="button"
                      className="tkf-button tkf-button--quiet"
                      onClick={() => {
                        const positions = scenarioDeployment(
                          scenario,
                          side,
                          1,
                        );
                        if (positions[0]) {
                          setTrack(saved.id, {
                            ...track,
                            position: positions[0],
                          });
                        }
                      }}
                    >
                      Deploy
                    </button>
                  )}
                </div>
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
                  <button
                    type="button"
                    className="tkf-button tkf-button--quiet"
                    disabled={
                      !ejectionFor(saved.design.class, track.criticals).available
                    }
                    title={ejectionLine(
                      ejectionFor(saved.design.class, track.criticals),
                      track,
                    )}
                    onClick={() => {
                      setTrack(saved.id, ejectPilot(track, "manual"));
                    }}
                  >
                    Eject
                  </button>
                </div>
                {statusLines(track).length > 0 && (
                  <ul className="tkf-findings">
                    {statusLines(track).map((line, index) => (
                      <li key={`${line}-${String(index)}`}>{line}</li>
                    ))}
                  </ul>
                )}
                <ul className="tkf-track__arcs">
                  {arcs.map((arc) => {
                    const defence = track.defence[arc] ??
                      saved.design.defence[arc] ?? { av: 0, integrity: 0 };
                    return (
                      <li key={arc} className="tkf-arc tkf-arc--live">
                        <span className="tkf-arc__name">{arcLabel(arc)}</span>
                        <span className="tkf-arc__value">
                          AV {String(defence.av)}
                        </span>
                        <span className="tkf-stepper">
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} AV down`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  av: step(defence.av, -1),
                                }),
                              );
                            }}
                          >
                            −
                          </button>
                          <button
                            type="button"
                            className="tkf-button tkf-button--quiet"
                            aria-label={`${saved.design.name} ${arc} AV up`}
                            onClick={() => {
                              setTrack(
                                saved.id,
                                withArcDefence(track, arc, {
                                  ...defence,
                                  av: step(defence.av, 1),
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
                <div className="tkf-track__counters">
                  <p>
                    <strong>Battery</strong> {String(track.counters.battery)}{" "}
                    banks{" "}
                    <button
                      type="button"
                      className="tkf-button tkf-button--quiet"
                      aria-label={`−1 battery bank, ${saved.design.name}`}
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
                    ([ammoId, shots]) => (
                      <p key={ammoId}>
                        <strong>
                          {weaponById(ammoId)?.name ?? ammoId}
                        </strong>{" "}
                        {String(shots)} shots{" "}
                        {disabledCount(track, ammoId) > 0 && (
                          <span className="tkf-badge">
                            {String(disabledCount(track, ammoId))} disabled
                          </span>
                        )}
                        <button
                          type="button"
                          className="tkf-button tkf-button--quiet"
                          aria-label={`−1 ${weaponById(ammoId)?.name ?? ammoId} shot, ${saved.design.name}`}
                          onClick={() => {
                            setTrack(saved.id, {
                              ...track,
                              counters: {
                                ...track.counters,
                                ammo: {
                                  ...track.counters.ammo,
                                  [ammoId]: step(shots, -1),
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

      <section className="tkf-section" aria-labelledby="tkf-mines">
        <h2 id="tkf-mines">Minefields</h2>
        <p className="tkf-hint">
          A mine is laid, not fired. Mark its hex; entering triggers one mine
          without an attack roll. Compare its AP with the facing&apos;s AV:
          lower wears 0.1 AV, equal or higher does the damage. One mine is
          consumed and the field is revealed. Ground mines serve infantry; space
          mines serve naval units.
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
              {MINE_WEAPONS.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} ({entry.domain === "naval" ? "space" : "ground"})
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
          <span className="tkf-hint">Current terrain: {terrain?.name ?? "unknown"}.</span>
        </div>
        {minefields.length > 0 ? (
          <ul className="tkf-list">
            {minefields.map((field) => {
              const found = weaponById(field.weaponId);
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
                    {found?.name ?? field.weaponId} ×{String(field.strength)} (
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
        {activeMinefield !== undefined && mineTarget !== undefined && (
          <>
            <div className="tkf-grid">
              <label className="tkf-field">
                <span>Trigger against</span>
                <select
                  value={mineTarget.id}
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
                  value={activeMineFacing}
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
              <button type="button" className="tkf-button" onClick={triggerMine}>
                Trigger one mine
              </button>
              <span className="tkf-hint">
                {activeMinefield.side} at {activeMinefield.hex}:{" "}
                {String(activeMinefield.strength)} mines left.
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

      <section className="tkf-section" aria-labelledby="tkf-rolls">
        <h2 id="tkf-rolls">Table rolls</h2>
        <div className="tkf-grid">
          <label className="tkf-field tkf-field--narrow">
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
          <label className="tkf-field tkf-field--narrow">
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
          <div className="tkf-field">
            <span>&nbsp;</span>
            <button type="button" className="tkf-button" onClick={rollDice}>
              Roll 2D6
            </button>
          </div>
        </div>
        <div className="tkf-grid">
          <label className="tkf-field tkf-field--narrow">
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
          <div className="tkf-field">
            <span>&nbsp;</span>
            <button
              type="button"
              className="tkf-button tkf-button--quiet"
              onClick={rollFirstContact}
            >
              Roll reaction
            </button>
          </div>
          <label className="tkf-field tkf-field--narrow">
            <span>Morale pressure</span>
            <input
              type="number"
              min={0}
              max={6}
              value={pressure}
              onChange={(event) => {
                setPressure(Math.max(0, Number(event.target.value)));
              }}
            />
          </label>
        </div>
        {reaction !== undefined && (
          <p className="tkf-ok" role="status">
            {String(reaction.die)} {signed(reaction.modifier)} ={" "}
            {String(reaction.total)} — {reaction.text}
          </p>
        )}
        {roll !== undefined && (
          <p
            className={roll.success === false ? "tkf-problem" : "tkf-ok"}
            role="status"
          >
            <strong>{roll.label}</strong>: rolled {String(roll.die)}{" "}
            {signed(roll.modifier)} = {String(roll.total)}
            {roll.target === undefined ? "" : ` against ${String(roll.target)}`}
            {roll.success === undefined
              ? ""
              : roll.success
                ? " — success."
                : " — failure."}{" "}
            {roll.text}
          </p>
        )}
        <h3>Missile clusters</h3>
        <div className="tkf-rollgrid">
          <label className="tkf-field">
            <span>Salvo</span>
            <select
              value={clusterWeaponId}
              onChange={(event) => {
                setClusterWeaponId(event.target.value);
              }}
            >
              {CLUSTER_WEAPONS.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name}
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
      </section>

      <section className="tkf-section" aria-labelledby="tkf-contact">
        <h2 id="tkf-contact">First-person contact</h2>
        {prompt !== undefined && contact === undefined && (
          <p className="tkf-contact__prompt" role="status">
            <strong>Contact.</strong> {promptEnemy?.design.name ?? "A hostile"} is in {prompt.hex}, a hex from the
            active unit. The table has no
            procedure for this one — hand it to the infantry layer and paste the answer back.{" "}
            <button type="button" className="tkf-button--inline" onClick={issueContact}>
              Resolve it in Contact
            </button>
          </p>
        )}
        <p className="tkf-hint">
          Hand a hex to the infantry layer, play it, then paste the result back. A result only applies to the contact
          issued here — the battle and the seed must both match — and it marks the arcs, the ammunition and the
          objectives the fight reported.
        </p>
        {contact === undefined ? (
          <p className="tkf-hint">No contact is out.</p>
        ) : (
          <div className="tkf-contact__issued">
            <p>
              <strong>{contact.contact.hex}</strong> · seed {String(contact.seed)} · turn{" "}
              {String(contact.turn)} · {String(contact.blue.length)} blue and{" "}
              {String(contact.red.length)} red stands · battle {contact.battleId}
            </p>
            <textarea
              className="tkf-contact__json"
              aria-label="Contact JSON"
              readOnly
              rows={3}
              value={JSON.stringify(contact)}
            />
          </div>
        )}
        <div className="tkf-contact__actions">
          <button type="button" className="tkf-button" onClick={issueContact}>
            {contact === undefined ? "Issue a contact here" : "Issue a new contact here"}
          </button>
          {contact !== undefined && (
            <button
              type="button"
              className="tkf-button tkf-button--quiet"
              onClick={() => {
                void copyContact();
              }}
            >
              Copy contact JSON
            </button>
          )}
          {contact !== undefined && (
            <Link className="tkf-button tkf-button--quiet" to={tkfHref("contact")}>
              Play the contact
            </Link>
          )}
        </div>
        {contactCopied && (
          <p className="tkf-ok" role="status">
            Contact JSON copied.
          </p>
        )}
        <label className="tkf-field">
          <span>Contact result JSON</span>
          <textarea
            value={contactText}
            onChange={(event) => {
              setContactText(event.target.value);
            }}
            rows={4}
            aria-describedby="tkf-contact-status"
          />
        </label>
        <button type="button" className="tkf-button" onClick={applyContact}>
          Apply the result
        </button>
        <p
          id="tkf-contact-status"
          role="status"
          className={contactRefused ? "tkf-bad" : "tkf-ok"}
        >
          {contactStatus}
        </p>
      </section>

      <section className="tkf-section" aria-labelledby="tkf-log">
        <h2 id="tkf-log">Battle log</h2>
        {(play.log ?? []).length === 0 ? (
          <p className="tkf-hint">No shots or moves logged yet.</p>
        ) : (
          <ol className="tkf-log">
            {(play.log ?? []).map((entry) => (
              <li
                key={entry.id}
                className={
                  entry.tone === undefined
                    ? undefined
                    : `tkf-log__entry tkf-log__entry--${entry.tone}`
                }
              >
                <span className="tkf-hint">Turn {entry.turn}</span> {entry.text}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

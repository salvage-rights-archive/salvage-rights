// What the tactical app does with a contact result: mark the arcs, the criticals, the ammunition and the objectives
// the fight reported, and write the after-action into the battle log. It never damages anything the result did not
// name, and it never invents a number — the result carries the new ratings the sheet's own steppers write.
import type { ContactResult } from "../contact/contract";
import type { BattleLogEntry, PlayState } from "./storage";

const LOG_LIMIT = 80;

export const contactSummary = (result: ContactResult): string => {
  const winner = result.winner === "blue" ? "Blue" : "Red";
  const lost = result.casualties.reduce(
    (total, casualty) => total + casualty.troopersLost,
    0,
  );
  const minutes = Math.max(1, Math.round(result.durationSeconds / 60));
  const stands = result.damage.length;
  return `Contact at ${result.hex} resolved in the first-person layer: ${winner} held the field in ${String(minutes)} min — ${String(lost)} trooper${lost === 1 ? "" : "s"} lost, ${String(stands)} stand${stands === 1 ? "" : "s"} damaged.`;
};

export const applyContactResult = (
  play: PlayState,
  result: ContactResult,
): PlayState => {
  const units = { ...play.units };

  for (const hit of result.damage) {
    const track = units[hit.unitId];
    if (track === undefined) continue;
    units[hit.unitId] = {
      ...track,
      defence: {
        ...track.defence,
        [hit.arc]: { rating: hit.rating, integrity: hit.integrity },
      },
      criticals: {
        ...track.criticals,
        effects: [...track.criticals.effects, ...hit.criticals],
        destroyed: track.criticals.destroyed || hit.destroyed,
      },
      ...(hit.destroyed ? { morale: "broken" as const } : {}),
    };
  }

  for (const spend of result.ammo) {
    const track = units[spend.unitId];
    if (track === undefined) continue;
    const left = track.counters.ammo[spend.weaponId];
    if (left === undefined) continue;
    units[spend.unitId] = {
      ...track,
      counters: {
        ...track.counters,
        ammo: {
          ...track.counters.ammo,
          [spend.weaponId]: Math.max(0, left - Math.max(0, spend.rounds)),
        },
      },
    };
  }

  const objectivesDone = { ...play.objectivesDone };
  for (const objective of result.objectives) {
    objectivesDone[objective.id] = objective.held;
  }

  const entry: BattleLogEntry = {
    id: crypto.randomUUID(),
    turn: play.turn,
    text: contactSummary(result),
    tone: "note",
  };

  return {
    ...play,
    units,
    objectivesDone,
    log: [entry, ...(play.log ?? [])].slice(0, LOG_LIMIT),
  };
};

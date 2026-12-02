// The seat. A mech's cockpit is in the centre torso (ch. 135: "across the center torso of a Tyro, directly over the
// cockpit"), so the pilot is one centre-torso hit from the end; the automated eject system watches nerve and
// structure both, and fires the seat for pilot safety the moment either gives way (ch. 88 names that system). An
// ejected machine is abandoned: it stays on the table, inert, and its pilot is off the board.
import type { CriticalState, EjectionTrigger, PlayUnit } from "../data/counters";
import type { CriticalEffect } from "./combat";
import { LOCATION_LABEL, locationForCritical, type MechLocation } from "./locations";
import type { MoraleState } from "./morale";
import type { UnitClass } from "./types";

/** Where the pilot sits: the centre torso, by the setting owner's rule. */
export const EJECTION_LOCATION: MechLocation = "centreTorso";

export interface EjectionState {
  readonly available: boolean;
  readonly ejected: boolean;
  readonly location: MechLocation;
  readonly locationLabel: string;
  /** Why the seat cannot be used, when it cannot. */
  readonly reason?: string;
}

/** Whether the seat can be used right now, and why not when it cannot. */
export const ejectionFor = (
  unitClass: UnitClass,
  criticals: CriticalState,
): EjectionState => {
  const base = {
    location: EJECTION_LOCATION,
    locationLabel: LOCATION_LABEL[EJECTION_LOCATION],
  };
  if (criticals.pilotEjected !== undefined)
    return {
      ...base,
      available: false,
      ejected: true,
      reason: "The pilot has already left the machine.",
    };
  if (criticals.destroyed)
    return {
      ...base,
      available: false,
      ejected: false,
      reason: "The hull is destroyed; there is no cockpit left to fire.",
    };
  if (unitClass !== "mech")
    return {
      ...base,
      available: false,
      ejected: false,
      reason: "Only a mech carries its cockpit in the centre torso.",
    };
  return { ...base, available: true, ejected: false };
};

export interface EjectionTriggerInput {
  readonly morale: MoraleState;
  readonly critical?: CriticalEffect;
  /** Where the critical landed, when the caller already knows. */
  readonly criticalLocation?: MechLocation;
}

/**
 * What fires the seat on its own: a pilot whose nerve has broken, or a critical that reaches the cockpit. A
 * catastrophic hit leaves nothing to eject from, so it is deliberately not a trigger.
 */
export const autoEjectionFor = (
  input: EjectionTriggerInput,
): EjectionTrigger | undefined => {
  if (input.critical === "catastrophic") return undefined;
  const location =
    input.criticalLocation ??
    (input.critical === undefined ? undefined : locationForCritical(input.critical));
  if (location === EJECTION_LOCATION) return "cockpit";
  if (input.morale === "broken") return "morale";
  return undefined;
};

/** Mark the pilot as out of the machine. The record itself is otherwise untouched. */
export const ejectPilot = (
  unit: PlayUnit,
  trigger: EjectionTrigger,
): PlayUnit => ({
  ...unit,
  criticals: { ...unit.criticals, pilotEjected: trigger },
});

/** A machine with no pilot in it: it cannot act, but it is not destroyed. */
export const isAbandoned = (unit: PlayUnit): boolean =>
  unit.criticals.pilotEjected !== undefined;

/**
 * Whether the machine can do anything this turn. A hull without a pilot does not move and does not fire: it sits
 * where it stopped and can still be shot at, boarded or recovered. The only machine that fights with nobody
 * aboard is one flown by a control link — a remote 'Mech whose pilot is elsewhere, in a control ship. That pilot
 * is not absent, only distant, so such a machine is not abandoned and is not covered by this predicate.
 */
export const canAct = (unit: PlayUnit): boolean =>
  !unit.criticals.destroyed && !isAbandoned(unit);

// Canon calls the hardware an ejection seat and, in the duel rules of ch. 88, an automated eject system; a Kestrel
// carries a two-person ejection pod (ch. 135). Nothing in the story calls it a lattice, so the wording does not either.
// Ch. 35 shows the other end of it: a Tyro on its back on the academy tarmac, cockpit still sealed while the techs
// saw it open, which Arc reads as the ejection mechanisms having been disabled. A seat can therefore fail, and this
// module does not model that: here it works unless the hull is destroyed outright.
export const EJECTION_NOTE: Readonly<Record<EjectionTrigger, string>> = {
  morale:
    "Nerve broke, and the automated eject system fired the seat for pilot safety. The machine is abandoned.",
  cockpit:
    "A hit reached the cockpit, and the automated eject system fired the seat for pilot safety. The machine is abandoned.",
  manual: "The pilot punched out. The machine is abandoned.",
};

/** The line a panel, a sheet or a log prints for the seat. */
export const ejectionLine = (
  state: EjectionState,
  unit: PlayUnit,
): string => {
  if (state.ejected) {
    const trigger = unit.criticals.pilotEjected;
    return trigger === undefined ? "Pilot out." : EJECTION_NOTE[trigger];
  }
  if (!state.available) return state.reason ?? "No seat.";
  return `Seat armed — cockpit in the ${state.locationLabel.toLowerCase()}.`;
};

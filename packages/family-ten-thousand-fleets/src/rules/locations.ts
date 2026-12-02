// Where the systems that a critical can knock out actually sit. The setting owner is explicit: a mech's cockpit
// is in the centre torso and its head carries the sensor suite, so a crew critical is a centre-torso hit and a
// sensor critical is a head hit. The table game resolves arcs rather than locations, so this mapping is what
// turns an arc-and-critical result into a sentence the table can picture.
import type { CriticalEffect } from "./combat";

export type MechLocation = "head" | "centreTorso";

export interface SystemLocation {
  readonly system: "cockpit" | "sensors";
  readonly location: MechLocation;
  readonly label: string;
  /** The critical that reaches this system, if any. */
  readonly critical?: CriticalEffect;
}

export const MECH_SYSTEMS: readonly SystemLocation[] = [
  {
    system: "cockpit",
    location: "centreTorso",
    label: "Cockpit",
    critical: "crew",
  },
  { system: "sensors", location: "head", label: "Sensors", critical: "sensors" },
];

export const LOCATION_LABEL: Readonly<Record<MechLocation, string>> = {
  head: "Head",
  centreTorso: "Centre torso",
};

/** The location a critical lands in, or undefined for effects that are not tied to one. */
export const locationForCritical = (
  effect: CriticalEffect,
): MechLocation | undefined =>
  MECH_SYSTEMS.find((entry) => entry.critical === effect)?.location;

export const locationOf = (
  system: SystemLocation["system"],
): MechLocation | undefined =>
  MECH_SYSTEMS.find((entry) => entry.system === system)?.location;

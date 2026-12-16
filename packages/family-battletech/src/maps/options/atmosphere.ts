// Atmosphere and rotor flight: the canon pressure rules of Tactical Operations: Advanced Rules (Atmospheric Pressure (Density),
// p. 52 onwards) with the Salvage Rights Archive Team's thin-air floor and tandem rotor (docs/house-rule-thin-atmosphere.md).
// A house rule, so it is Fan-made and offered only in the current editions; the numbers come from rules/atmosphere.ts, which
// Alpha Strike play reads as well.
//
// What the board plays: the Cruising and Flanking MP of every VTOL, WiGE and hovercraft in this air, and a VTOL that thin air
// leaves under 3 Cruising MP, or any of the three in vacuum or trace air, cannot move at all. What it leaves out is in
// `notModelled`.
import type { PlayOption } from "../play-options";
import { walkingMP } from "../move";
import type { BoardUnit } from "../units";
import { classicAtmosphere, type Atmosphere } from "../../rules/atmosphere";

export const ATMOSPHERE_ID = "atmosphere-thin-air";

/** The pressures the option's one setting chooses between, in the order of its choices. */
export const ATMOSPHERE_CHOICES: readonly { id: Atmosphere; label: string }[] = [
  { id: "thin", label: "Thin (about 3,000 to 8,000 m)" },
  { id: "trace", label: "Trace (above about 8,000 m for rotors)" },
  { id: "vacuum", label: "Vacuum" },
  { id: "high", label: "High pressure" },
];

export const atmosphereOfSetting = (value: number | undefined): Atmosphere => ATMOSPHERE_CHOICES[Math.round(value ?? 0)]?.id ?? "thin";

const motiveOf = (unit: BoardUnit): string | undefined => unit.vehicle?.motive ?? (unit.role === "vtol" ? "vtol" : undefined);

function effectOf(unit: BoardUnit, settings: Readonly<Record<string, number>>) {
  return classicAtmosphere(motiveOf(unit), walkingMP(unit), unit.vehicle?.tandemRotor === true, atmosphereOfSetting(settings.air));
}

export const ATMOSPHERE: PlayOption = {
  id: ATMOSPHERE_ID,
  label: "Atmosphere: thin air, trace air and vacuum ground rotors, hovercraft and WiGEs",
  note: "Choose the air. In vacuum or trace air no VTOL, WiGE or hovercraft can move. In thin air each loses 2 Cruising MP (a tandem-rotor VTOL 1), flanking at the new cruise x 1.5 rounded down, and a VTOL left with fewer than 3 Cruising MP cannot take off and lands at once. High pressure adds 1 Cruising MP.",
  book: "Tactical Operations: Advanced Rules, with the Salvage Rights Archive Team's thin-air rule",
  page: 52,
  year: 2020,
  level: "fan-made",
  houseRule: true,
  defaultOn: false,
  roles: ["vtol", "vehicle"],
  settings: [
    {
      id: "air",
      label: "The air of the battlefield",
      min: 0,
      max: ATMOSPHERE_CHOICES.length - 1,
      step: 1,
      default: 0,
      choices: ATMOSPHERE_CHOICES.map((choice) => choice.label),
      hint: "Standard air is the plain game: leave the option off.",
    },
  ],
  tables: [
    {
      id: "air",
      caption: "Cruising MP of VTOLs, WiGEs and hovercraft by the air",
      columns: ["Air", "VTOL", "Tandem-rotor VTOL", "WiGE and hovercraft"],
      rows: [
        ["Vacuum or trace", "cannot move", "cannot move", "cannot move"],
        ["Thin", "-2; under 3 left: grounded", "-1; under 3 left: grounded", "-2"],
        ["Standard", "as rated", "as rated", "as rated"],
        ["High pressure", "+1", "+1", "+1"],
      ],
      cite: "Tactical Operations: Advanced Rules p. 52; team thin-air rule",
    },
  ],
  notModelled:
    "A WiGE's 7 MP to take off in thin air, and the destruction of a unit caught in vacuum, are not played: the board does not track flight elevation, so a grounded unit simply cannot move. Every other unit, and every other effect of the air, plays as usual.",
  effects: {
    grounded(unit, settings) {
      return effectOf(unit, settings).grounded;
    },
    allowance(unit, mode, base, settings) {
      if (mode === "jump" || motiveOf(unit) === undefined || unit.role === "mech") return base;
      const effect = effectOf(unit, settings);
      if (effect.grounded !== null) return 0;
      // A unit that may not flank was given its cruise as the base; it gets its new cruise.
      if (mode === "walk" || base === walkingMP(unit)) return effect.cruise;
      return effect.flankRoundsDown ? Math.floor(effect.cruise * 1.5) : Math.ceil(effect.cruise * 1.5);
    },
  },
};

// Unofficial Alpha Strike and Aces conversion rules for the Fan TROs transformable samples
// (docs/fan-tro-transformables.md section 10). Our own house rules and short notes; nothing here is published wording.
import { FAN_ABILITIES } from "./as-fan-abilities";
import { AS_HEXAPOD } from "./hexapod";
import { TRANSFORMABLE_BOOK } from "./transformable-gear";

export type TransformableClassId = "emplacement" | "vtolam" | "shuttle-lam" | "motive-shift" | "rotor-wing" | "tripod-vehicle" | "dive-boat";

export interface TransformableClassRule {
  name: string;
  /** The modes the class changes between, in card order. */
  modes: readonly string[];
  /** The short line the card notes and the unit page carry. */
  summary: string;
}

/** The custom ability the conversion writes on a card for fan-made Conversion Gear. It is our identifier, not a printed code. */
export const AS_CONVERSION = {
  code: "CONV",
  name: "Conversion Gear (unofficial)",
  because: "the unit mounts fan-made Conversion Gear and uses the unofficial transformable rules",
  cite: { book: TRANSFORMABLE_BOOK.book, page: TRANSFORMABLE_BOOK.page, checked: "text" as const },
} as const;

/** The general tabletop rule shared by every class, for the unit page and the docs. */
export const AS_CONVERSION_GENERAL =
  "Unofficial conversion rules. Choose the mode the unit starts in and use that mode's card. To change mode, the unit stays in place and makes no attack for one full turn, using the old mode's card; at the end of the turn use the other mode's card in the same spot and facing. Carry over the damage marked off, heat, critical and motive results, and forced withdrawal. A critical hit taken during a change fails it and spends the turn. A jammed gear or a destroyed limb, rotor, lift assembly, landing frame or shuttle wing locks the current mode until repaired. Use the mode record you start a sortie with; a scenario that allows changing mode uses the other saved mode card too, by agreement.";

/** The class of each Fan TROs sample, by its Fan TROs unit id. */
export const TRANSFORMABLE_CLASS_OF: Readonly<Record<string, TransformableClassId>> = {
  "gabion-gbn-2s": "emplacement",
  "ravelin-rvl-1": "vtolam",
  "glacis-glc-1": "vtolam",
  "redoubt-rdt-1": "shuttle-lam",
  "palisade-pls-1": "motive-shift",
  "bartizan-btz-1": "rotor-wing",
  "buttress-bts-1": "tripod-vehicle",
  "moat-dvb-1": "dive-boat",
};

export const TRANSFORMABLE_CLASSES: Readonly<Record<TransformableClassId, TransformableClassRule>> = {
  emplacement: {
    name: "Emplacement vehicle",
    modes: ["Mobile mode", "Locked mode"],
    summary:
      "One card covers both modes. Locking or unlocking takes a full turn with no Move and no attack, on the ground. Locked: treat the Gabion as IMMOBILE; direct attacks against it take TN +4, and the Sniper fires as full artillery. Mobile: normal Move, and the Sniper fires as a short charge. A gear critical hit locks the current mode.",
  },
  vtolam: {
    name: "VTOLAM",
    modes: ["VTOL mode", "'Mech mode"],
    summary:
      "Separate VTOL and 'Mech cards. Change mode only on the ground: a full turn with no Move and no attack, using the old mode, ending in the new mode in the same spot and facing. Carry over damage, heat and critical results; rotor hits, the rotor and any jet booster apply only in VTOL mode; a VTOLAM has no jump jets. A destroyed rotor crashes it; a surviving unit may still change to 'Mech mode on the ground but cannot return until the rotor is repaired. A critical hit during a change fails it; a gear hit jams the current mode.",
  },
  "shuttle-lam": {
    name: "Shuttle LAM",
    modes: ["Shuttle mode", "'Mech mode"],
    summary:
      "Separate Shuttle and 'Mech cards. Change mode only on the ground, never in flight: a full turn with no Move and no attack, using the old mode. Carry over damage, heat and critical results. In shuttle mode the Sniper fires only into the nose arc; in 'Mech mode it may traverse as a turret and fire full artillery while standing still. Destroyed landing frame or shuttle wings lock the mode; a crashed shuttle or SI 0 is destroyed. A critical hit during a change fails it; a gear hit jams the current mode.",
  },
  "motive-shift": {
    name: "Motive-shift vehicle",
    modes: ["Hover mode", "WiGE mode"],
    summary:
      "Separate Hover and WiGE cards. Change mode only on the ground, never in flight: a full turn with no Move and no attack, using the old mode, ending in the new mode in the same spot and facing. Carry over damage and critical and motive results. A destroyed lift assembly or motive system locks the current mode. A critical hit during a change fails it; a gear hit jams the current mode.",
  },
  "rotor-wing": {
    name: "Rotor-wing vehicle",
    modes: ["VTOL mode", "WiGE mode"],
    summary:
      "Separate VTOL and WiGE cards. Change mode only on the ground: a full turn with no Move and no attack, using the old mode, ending in the new mode in the same spot and facing. Carry over damage and critical results; rotor hits apply only in VTOL mode, and a destroyed rotor crashes it. The rotor and wing are one shared assembly, so a destroyed rotor or lift grounds it in either mode and locks the mode until repaired. A critical hit during a change fails it; a gear hit jams the current mode.",
  },
  "tripod-vehicle": {
    name: "Tripod vehicle",
    modes: ["'Mech mode", "Vehicle mode"],
    summary:
      "Separate 'Mech and tracked Vehicle cards. Change mode only on the ground: a full turn with no Move and no attack, using the old mode. Carry over damage, heat and critical and motive results; a missing leg or destroyed hip or leg actuator prevents a change. The 360-degree torso twist works only in 'Mech mode; there is no turret in vehicle mode. A destroyed leg immobilises it and prevents a change. A critical hit during a change fails it; a gear hit jams the current mode.",
  },
  "dive-boat": {
    name: "Dive boat",
    modes: ["Hydrofoil mode", "Submarine mode"],
    summary:
      "Separate Hydrofoil and Submarine cards. A dive boat operates only in water Depth 1+: Hydrofoil on the surface or Submarine submerged; it cannot move on land. Change mode only in water Depth 1+: a full turn with no Move and no attack, counting as a surface vessel during the change. Carry over damage and critical results. Submerged, only the turret medium lasers may fire (TUR values); SRM and LRM (and their IF attack) cannot fire underwater. Destroyed lift or dive equipment locks the mode. A critical hit during a change fails it; a gear hit jams the current mode."
  },
};

/** The team's thin-atmosphere house rule (docs/house-rule-thin-atmosphere.md): the card note of every unit that can fly on rotors. */
export const THIN_AIR_RULE = {
  name: "Thin air (house rule)",
  summary:
    "No VTOL flies in vacuum or trace atmosphere (for rotors, ground above about 8,000 m counts as trace). In thin atmosphere (about 3,000 to 8,000 m) a VTOL takes -4\" Move (-2 Cruising MP in Classic). If that leaves under 6\" of Move (3 Cruising MP), it cannot take off, and one in the air lands at once; a VTOLAM cannot change to VTOL mode.",
} as const;

/** The fan-made tandem rotor's edge in thin air (docs/house-rule-thin-atmosphere.md), noted on the card of a unit that mounts one. */
export const TANDEM_ROTOR_RULE = {
  name: "Tandem rotor (house rule)",
  summary: "In thin atmosphere this VTOL takes -2\" Move instead of -4\" (-1 Cruising MP instead of -2 in Classic).",
} as const;

/** Short notes for our own play codes and house-rule conversion cards, shown behind the short-notes switch. */
export const AS_PLAY_NAMES: Readonly<Record<string, string>> = {
  CF: "Construction factor",
  IMMOBILE: "Immobile emplacement",
  CONV: "Conversion Gear (unofficial)",
  TNDM: "Tandem rotor (unofficial)",
  LCT: "Liquid Cargo Transport, Tons (unofficial)",
  HEX: AS_HEXAPOD.name,
  ...Object.fromEntries(FAN_ABILITIES.map((one) => [one.code, one.name])),
};

export const AS_PLAY_GLOSSES: Readonly<Record<string, string>> = {
  CF: "Construction factor of an armed building; use the building rules for its armor, structure and attacks (ASCE p. 72).",
  IMMOBILE: "Never moves; counts as an emplacement (Aces p. 6).",
  CONV: "Unofficial transformable unit: use the card of its current mode. Changing mode takes a full turn with no Move or attack, on the ground (dive boats in water Depth 1+). A dive boat operates only in water Depth 1+, on the surface or submerged, never on land. See its Fan TRO page for the class rule.",
  LCT: "Unofficial Liquid Cargo Transport: tons of liquid cargo space (fuel, water, chemicals), kept apart from CT so the card says what the space holds. On a large craft the -D figure is its doors. Like CT it has no rule of its own; use it for scenarios that move cargo.",
  HEX: AS_HEXAPOD.gloss,
  ...Object.fromEntries(FAN_ABILITIES.map((one) => [one.code, one.gloss])),
  TNDM: "Unofficial tandem rotor: in thin atmosphere this VTOL takes -2\" Move instead of -4\", and it still cannot take off with under 6\" left. See docs/house-rule-thin-atmosphere.md.",
};

/** True when a card carries our unofficial transformable Conversion Gear ability. */
export const isConversionCard = (card: { specials: readonly { code: string }[] }): boolean => card.specials.some((s) => s.code === AS_CONVERSION.code);

export const transformableClassOf = (unitId: string): TransformableClassId | undefined => TRANSFORMABLE_CLASS_OF[unitId];

/** The mode label for a record; the Gabion's one card covers both its modes, so it has none. */
export const transformableModeOf = (_unitId: string, mode: string): string => mode;

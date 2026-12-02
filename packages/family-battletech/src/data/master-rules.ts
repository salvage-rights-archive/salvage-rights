// How BattleTech Master Rules, Revised Edition (FanPro 35000) builds a 'Mech where it differs from TechManual: plain data on the
// edition's ruleset (`Ruleset.rules`, data/rulesets.ts). Every shared rule reads it through `rulesetOf(record.editionId).rules` and
// branches only where the book differs; a ruleset with no `rules` (the current editions, Gothic) takes the existing code untouched.
// Pages are printed pages, read against the page images (.superpowers/master-rules-audit.md). Nothing here quotes the book.

export interface EditionRules {
  /** The book as findings cite it. */
  book: string;
  /** The book as a sentence names it. */
  name: string;
  /** Where the book has a 'Mech built from its own list, each base keeping to its own equipment (the page a "not listed" finding cites). */
  constructionPage: number;
  /** The book marks no rules level on anything (pp. 5-6, 121-123): a thing it lists is allowed, whatever level the record carries. */
  levels: false;
  /** Each base keeps to its own equipment (p. 115): Inner Sphere technology is never a Clan 'Mech's own, Star League era or not. */
  starLeagueLending: false;
  /** Armor points come from tons by rounding to the nearest point (p. 119), not down. */
  armorRounding: "nearest";
  /** A 'Mech's weight "may not fall short" of its tonnage: unused tonnage is an error (the page that says so). */
  underweight: { level: "error"; page: number };
  /** The least ammunition a weapon that uses some must carry: a ton, half a ton for a machine gun (p. 120). */
  minimumAmmo: { tons: number; machineGunTons: number; page: number };
  /** Artemis IV links launchers by class, and a head Artemis may serve a center torso launcher (p. 131). */
  artemis: { perClass: true; headServesCenterTorso: true; page: number };
  /** A hatchet or sword needs the hand actuator only, and the page each is on (pp. 138, 147). */
  bladeNeeds: "hand";
  bladePages: Record<string, number>;
  /** Equipment a unit may carry only one of, by catalog id stem (ECM p. 136, TAG p. 147, targeting computer p. 148); `what` is how a finding names them. */
  onePerUnit: { what: string; stems: string[]; page: number }[];
  /** Check ids that do not apply: what they check is not in the book. */
  checksOff: string[];
}

export const MASTER_RULES_REVISED_RULES: EditionRules = {
  book: "BattleTech Master Rules, Revised Edition",
  name: "Master Rules, Revised",
  constructionPage: 115,
  levels: false,
  starLeagueLending: false,
  armorRounding: "nearest",
  underweight: { level: "error", page: 115 },
  minimumAmmo: { tons: 1, machineGunTons: 0.5, page: 120 },
  artemis: { perClass: true, headServesCenterTorso: true, page: 131 },
  bladeNeeds: "hand",
  bladePages: { hatchet: 138, sword: 147 },
  onePerUnit: [
    { what: "ECM suite", stems: ["guardian-ecm-suite", "ecm-suite"], page: 136 },
    // The audit gives p. 147 one TAG a unit and the Light TAG no limit of its own, so only the TAG is counted.
    { what: "TAG", stems: ["tag"], page: 147 },
    { what: "targeting computer", stems: ["targeting-computer"], page: 148 },
  ],
  checksOff: ["era", "level", "shields", "lam", "superheavy", "primitive", "quadvee"],
};

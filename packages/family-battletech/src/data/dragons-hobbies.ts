// BattleTechnical, the BattleTech pages of the Dragon's Hobbies web site: its one item of equipment and its table rules. The site is still online, so everything
// here is in our words and links to the page it is from; the site's own text and pictures are not kept. The 'Mechs are in data/dragons-hobbies-units.ts.
import type { Cite } from "./chassis";
import type { HexapodRule } from "./hexapod";
import type { EquipmentGroup } from "../rules/catalog";

/** Its id among the recovered sites (data/archaeology-leads.ts). */
export const DRAGONS_HOBBIES_ID = "dragonshobbies";
export const DRAGONS_HOBBIES = "Dragon's Hobbies";
export const DRAGONS_HOBBIES_URL = "http://www.dragonshobbies.com/battletechnical/";
/** The unit files, one digest for the site. */
export const DRAGONS_HOBBIES_DIGEST = "site/dragonshobbies";
/** A design's page on the site. */
export const dragonsHobbiesPage = (page: string): string => `${DRAGONS_HOBBIES_URL}mech/${page}.html`;

export const HEDGEHOG_CITE: Cite = { book: "Dragon's Hobbies: Hedgehog Remote Detonation System, by Dave Wright", page: 1 };
export const HEDGEHOG_CREDIT = "The Hedgehog Remote Detonation System is Dave Wright's idea, published on the Dragon's Hobbies web site; the rules are in the Salvage Rights Archive Team's words.";
export const HEDGEHOG_ID = "hedgehog-remote-detonation-system";
/** The Battle Value of the launcher and of a ton of its pods, worked back from the two designs whose pages print one (the Gentle Ben 101A and the Stone Rhino DW6225). */
export const HEDGEHOG_BV: readonly [bv: number, ammoBv: number] = [49, 6];
export const HEDGEHOG_PRICE = 250_000;

const TECHS = ["is", "clan"] as const;
const base = (tech: (typeof TECHS)[number]): EquipmentGroup["defaults"] => ({ techBase: tech === "is" ? "inner-sphere" : "clan", rulesLevel: "fan-made", checked: "text", units: ["mech"], yearsInferred: true, cite: HEDGEHOG_CITE, credit: HEDGEHOG_CREDIT });
export const DRAGONS_HOBBIES_GEAR: EquipmentGroup[] = TECHS.flatMap((tech): EquipmentGroup[] => [
  {
    defaults: { ...base(tech), kind: "weapon" },
    items: [
      {
        id: `${HEDGEHOG_ID}-${tech}`, name: "Hedgehog Remote Detonation System", aliases: ["HRDS", "Hedgehog"], type: "DB, X", heat: 0, damage: "10", range: [0, 2, 4, 6], tons: 3.5, slots: 2, locations: ["CT", "LL", "RL"], availability: [{ from: 3055 }],
        printedNote: "Rolls to hit with the Piloting Skill, may be sent in any direction, and hits on the Kick table; +1 to hit for each level of hill it crosses (fan-made).",
      },
    ],
  },
  {
    defaults: { ...base(tech), kind: "ammunition", tons: 1, slots: 1 },
    items: [{ id: `ammo-${HEDGEHOG_ID}-${tech}`, name: "Hedgehog Remote Detonation System Ammo", aliases: ["HRDS Ammo"], shotsPerTon: 2, availability: [{ from: 3055 }], reloadCostPerTon: 100_000 }],
  },
]);

export const DRAGONS_HOBBIES_RULES_CREDIT =
  "These are table rules from BattleTechnical on the Dragon's Hobbies web site. The Hedgehog is Dave Wright's; Nathaniel Dragon helped with it and wrote the hit charts and the physical attacks reference. The site is still online, so the wording here is ours and the pages are linked below. You roll these at the table: the map board does not use them.";
/** Each page of rules, on the site. */
export const DRAGONS_HOBBIES_RULE_PAGES: readonly (readonly [name: string, url: string])[] = [
  ["Hedgehog", `${DRAGONS_HOBBIES_URL}variant/hedgehog.html`],
  ["Hit charts", `${DRAGONS_HOBBIES_URL}variant/hitchart.html`],
  ["Physical attacks", `${DRAGONS_HOBBIES_URL}variant/physical.html`],
];
export const DRAGONS_HOBBIES_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "Hedgehog Remote Detonation System",
    text: "A launcher that sends a pod racing over the ground to its target. 3.5 tons, no heat, range 2/4/6, 10 points of damage on the Kick table, 2 pods to a ton. It goes in a leg or the center torso. Roll to hit with the Piloting Skill in place of Gunnery, with the usual modifiers and +1 for each level of hill the pod crosses. The pod may be sent in any direction, so it can hit a target behind its 'Mech.",
    ours: "The page gives no slots, heat or year. The slots (2) and the heat (0) are those of the two designs that carry it. So is the Battle Value, worked back from what their pages print. The year, 3055, is ours.",
  },
  {
    letter: "",
    title: "Hit chart: punches",
    text: "Roll 2D6 for the location. From the left side: 2 or 12 head, 3 to 5 left arm, 6 to 8 left torso, 9 to 11 center torso. From the right side the same, with right for left. From the front or rear: 2 or 12 head, 3 right arm, 4 or 5 right torso, 6 to 8 center torso, 9 or 10 left torso, 11 left arm.",
    ours: "Nothing. Its author went back to the standard table, because this one hits the head too seldom.",
  },
  {
    letter: "",
    title: "Hit chart: kicks",
    text: "Roll 2D6 for the location. From the left side: 2 to 8 or 12 left leg, 9 to 11 left torso. From the right side the same, with right for left. From the front or rear: 2, 5 or 6 right leg, 3 or 4 right torso, 8, 9 or 12 left leg, 10 or 11 left torso, and 7 is rolled again. The charts are not for a Death From Above attack.",
    ours: "Nothing.",
  },
  {
    letter: "",
    title: "Physical attacks by Piloting Skill",
    text: "The attacker's Piloting Skill is the base to-hit number of every physical attack. An Inner Sphere warrior takes -1 for a punch, a club or a push, -2 for a kick, and 0 for a charge or a Death From Above. A Clan warrior takes +1 for a punch, a club or a push, 0 for a kick, and +2 for a charge or a Death From Above. For those last two, also add the attacker's Piloting Skill and take off the target's.",
    ours: "Nothing. The page says its modifiers are based on the optional rules of Maximum Tech.",
  },
];

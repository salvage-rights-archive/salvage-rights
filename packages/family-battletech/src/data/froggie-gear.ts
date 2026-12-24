// The equipment on Froggie's BattleTech Page (ajfroggie.com), most of it written for the rec.games.mecha newsgroup. The site is still online,
// so the wording here is ours and each item links its page; the site's own text is not kept. The figures are the page's: heat, damage, range,
// weight, slots, price and Battle Value. The pages give no year but the Compact LRM's (mid-3060); the others are ours, from what each page says.
//
// What the builders count: the Battle Value and the price as printed, the Compact LRM's own ammunition value, the Athena's 20 percent on the
// launcher it serves, and the spear's damage. The to-hit modifiers, the scribble and dead-eye modes, the jam and the spear's critical roll are
// in the printed note, to be played at the table.
import type { Cite } from "./chassis";
import type { EquipmentGroup, EquipmentRow } from "../rules/catalog";

export const FROGGIE = "Froggie's BattleTech Page";
export const FROGGIE_ID = "ajfroggie";
const PAGES = "http://www.ajfroggie.com/battletech/rgm/";

const cite = (item: string): Cite => ({ book: `Froggie's BattleTech Page: ${item}`, page: 1 });
export const CB_PPC_CITE = cite("Continuous Beam PPC");
export const DEAD_EYE_CITE = cite("Dead Eye Lasers");
export const COMPACT_LRM_CITE = cite("Compact LRMs");
export const ATHENA_CITE = cite("Athena Fire Control System");
export const SPEAR_CITE = cite("Spear");
const credit = (item: string, maker: string): string => `The ${item} is ${maker}, on Froggie's BattleTech Page; the rules are in the Salvage Rights Archive Team's words.`;

export const COMPACT_LRM_SIZES = [5, 10, 15, 20] as const;
/** Battle Value, and a ton of ammunition's, as the pages print them. */
export const FROGGIE_BV: Readonly<Record<string, readonly [bv: number, ammoBv?: number]>> = {
  "continuous-beam-ppc-is": [229],
  "dead-eye-large-laser-is": [210],
  "dead-eye-large-laser-clan": [240],
  "compact-lrm-5-is": [52, 6],
  "compact-lrm-10-is": [104, 13],
  "compact-lrm-15-is": [157, 20],
  "compact-lrm-20-is": [210, 26],
};
/** The Athena raises its launcher's Battle Value by 20 percent, its ammunition's by none. */
export const ATHENA_IDS = ["athena-fcs-is", "athena-fcs-clan"] as const;
export const ATHENA_FACTOR = 1.2;
/** The spear: 1 point of damage for every 10 tons, rounded up, and that damage times 1.8. */
export const SPEAR_FACTOR = 1.8;

type Item = EquipmentGroup["items"][number];
const defaults: EquipmentGroup["defaults"] = { rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech", "vehicle"], yearsInferred: true };
const FROM_3060: EquipmentRow["availability"] = [{ from: 3060 }];
const deadEye = (tech: "is" | "clan", figures: Pick<Item, "range" | "slots">): Item => ({
  id: `dead-eye-large-laser-${tech}`, name: "Dead Eye Large Laser", aliases: ["DE Large Laser", "DE Large"], type: "DE", heat: 8, damage: "8", directFire: true, tons: 6, availability: FROM_3060, ...figures,
  printedNote: "Two modes, changed in the End Phase. Standard: a normal laser. Dead-eye: a shot that misses is not fired and makes 1 heat, not 8; +1 to hit for each hex of woods it passes through or into, +2 against infantry and +1 against battle armor. (fan-made)",
});
const LRM: Readonly<Record<number, readonly [heat: number, tons: number, slots: number]>> = { 5: [4, 1.5, 1], 10: [6, 3.5, 2], 15: [8, 5.5, 2], 20: [10, 7.5, 4] };

export const FROGGIE_GEAR: EquipmentGroup[] = [
  {
    defaults: { ...defaults, kind: "weapon", techBase: "inner-sphere", cite: CB_PPC_CITE, credit: credit("Continuous Beam PPC", "Mike Miller's, from rec.games.mecha") },
    items: [
      {
        id: "continuous-beam-ppc-is", name: "Continuous Beam PPC", aliases: ["CB-PPC"], type: "DE", heat: 15, damage: "10", range: [3, 6, 12, 18], directFire: true, tons: 9, slots: 4, availability: FROM_3060,
        printedNote: "-1 to hit. It may \"scribble\" instead: -3 to hit, and up to four groups of 3 damage; roll on the 4 column of the Cluster Hits Table and a location for each. A scribble takes no aimed shot and no targeting computer. (fan-made)",
      },
    ],
  },
  { defaults: { ...defaults, kind: "weapon", techBase: "inner-sphere", cite: DEAD_EYE_CITE, credit: credit("Dead Eye Large Laser", "Ahab42's, from rec.games.mecha") }, items: [deadEye("is", { range: [0, 5, 10, 15], slots: 3 })] },
  { defaults: { ...defaults, kind: "weapon", techBase: "clan", cite: DEAD_EYE_CITE, credit: credit("Dead Eye Large Laser", "Ahab42's, from rec.games.mecha") }, items: [deadEye("clan", { range: [0, 6, 12, 18], slots: 2 })] },
  {
    defaults: { ...defaults, yearsInferred: false, kind: "weapon", techBase: "inner-sphere", cite: COMPACT_LRM_CITE, credit: credit("Compact LRM", "Froggie's, on an idea by Derrick Reeves") },
    items: COMPACT_LRM_SIZES.map((n): Item => {
      const [heat, tons, slots] = LRM[n] ?? [0, 0, 0];
      return {
        id: `compact-lrm-${String(n)}-is`, name: `Compact LRM ${String(n)}`, aliases: [`C-LRM ${String(n)}`, `Compact LRM-${String(n)}`], type: "M, C, S", heat, damage: "1/Msl", range: [3, 7, 14, 21], tons, slots, availability: FROM_3060,
        printedNote: "Jams on a to-hit roll of 2. Clear it as a jammed Rotary Autocannon; that loses one salvo. A critical hit on a jammed launcher explodes for its size in damage. (fan-made)",
      };
    }),
  },
  {
    // The page: the same rounds as the standard launcher. They are a row of their own because the page gives a ton its own Battle Value.
    defaults: { ...defaults, yearsInferred: false, kind: "ammunition", techBase: "inner-sphere", tons: 1, slots: 1, cite: COMPACT_LRM_CITE, credit: credit("Compact LRM", "Froggie's, on an idea by Derrick Reeves") },
    items: COMPACT_LRM_SIZES.map((n): Item => ({ id: `ammo-compact-lrm-${String(n)}-is`, name: `Compact LRM ${String(n)} Ammo`, aliases: [`C-LRM ${String(n)} Ammo`], shotsPerTon: 120 / n, availability: FROM_3060, reloadCostPerTon: 30_000, printedNote: "The same rounds as a standard LRM's. (fan-made)" })),
  },
  ...(["is", "clan"] as const).map((tech): EquipmentGroup => ({
    defaults: { ...defaults, kind: "other", techBase: tech === "is" ? "inner-sphere" : "clan", cite: ATHENA_CITE, credit: credit("Athena Fire Control System", "Mike Miller's, from rec.games.mecha") },
    items: [
      {
        id: `athena-fcs-${tech}`, name: "Athena Fire Control System", aliases: ["Athena FCS"], tons: 1, slots: 1, needs: "launcher", availability: FROM_3060, by: { vehicle: { slots: 0 } },
        printedNote: "Follows the Artemis IV rules, but its launcher is at -1 to hit in place of the +2 on the Cluster Hits Table. Its ammunition costs twice the standard. (fan-made)",
      },
    ],
  })),
  {
    defaults: { ...defaults, units: ["mech"], kind: "weapon", techBase: "inner-sphere", cite: SPEAR_CITE, credit: credit("spear", "Froggie's") },
    items: [
      {
        id: "spear-is", name: "Spear", tons: "ceil-tons-15", slots: "ceil-tons-15", heat: 0, damage: "Special", locations: ["LA", "RA"], availability: [{ from: 3055 }],
        printedNote: "Follows the hatchet, one to a 'Mech. Base to-hit number 5; 1 damage for every 10 tons. Each hit also rolls once on the Determining Critical Hits Table, at -4 for a light attacker, -3 medium, -2 heavy, -1 assault. (fan-made)",
      },
    ],
  },
];

const PAGE_OF: readonly (readonly [RegExp, string])[] = [[/^continuous-beam/, "cb-ppc"], [/^dead-eye/, "dead-eye-laser"], [/compact-lrm/, "compact-lrm"], [/^athena/, "athena-fcs"], [/^spear/, "spear"]];
/** An item's page on the site. */
export const froggiePage = (id: string): string => `${PAGES}${PAGE_OF.find(([ids]) => ids.test(id))?.[1] ?? "rgm"}.htm`;

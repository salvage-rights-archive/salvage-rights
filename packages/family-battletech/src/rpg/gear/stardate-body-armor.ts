// The three suits of infantry armor in Stardate Vol. 3 No. 4 (1987, pp. 214-216), with the MechWarrior figures each page prints, read on the page images; the wording is ours. The pages give figures for two
// other games as well, with prices in those games' money: those are left out, so `unprinted` names the price. Canon by the year of the issue, as BattleTechnology's gear is (rpg/engine/canon.ts).
import type { ItemDef } from "../engine/module";

const book = "Stardate Vol. 3 No. 4";
const suit = (id: string, name: string, page: string, stats: ItemDef["stats"], note: string, extra: Partial<ItemDef> = {}): ItemDef => ({
  id: `sd3-4-${id}`,
  name,
  list: "equipment",
  category: "armor",
  stats,
  note,
  unprinted: ["cost"],
  source: { book, page, year: 1987 },
  cite: { book, page },
  ...extra,
});

export const STARDATE_BODY_ARMOR: readonly ItemDef[] = [
  suit("nine-lives-mk-iii", "Nine Lives Mk. III Light Personal Armor", "p. 214", { "slug-damage-taken": "1/2", "energy-damage-stopped": 1, "damage-absorbed": 30, protects: "torso and limbs", "weight-kg": 14, "boots-kg": 2.2 },
    "Halves all damage from slug-throwing weapons and stops 1 point of energy weapon damage. It absorbs 30 points in all. The weight is without the helmet and the boots."),
  suit("phoenix-lsa", "Phoenix LSA (Light Scout Armor)", "p. 215", { "slug-damage-taken": "1/2", "energy-damage-stopped": 5, "damage-absorbed": 30, protects: "entire body", "weight-kg": 19.225 },
    "Halves all damage from slug-throwing weapons and stops 5 points of energy weapon damage. It absorbs 30 points of physical damage; energy weapons do not wear it down. A living, vat-grown armor that takes the color of what is around it, except where all is white or all is black. A laser that hits it comes back as a blinding flash, so everyone nearby needs blackout goggles.",
    { slip: "The page says that the suit stops 5 points of energy weapon damage and also that energy weapon damage does not affect it. We read the second as the suit's own wear: the wearer still takes what is over 5 points." }),
  suit("echia", "Empire Class Heavy Infantry Armor (ECHIA)", "p. 216", { "slug-damage-taken": "1/4", "energy-damage-stopped": 3, protects: "entire body", "movement-bonus-mp": 5, "heat-sinks": 4, "weight-kg": 7257 },
    "Takes three quarters off all damage from slug-throwing weapons and stops 3 points of energy weapon damage. Adds 5 MP to any movement on foot. It has 4 heat sinks and uses the BattleTech heat scale. A powered suit from the last 20 years of the Star League; about ten Trooper models are left. It lifts or throws up to 700 pounds. The page prices a working one above most medium 'Mechs and gives no figure.",
    { unprinted: ["cost", "damage-absorbed"], slip: "The page prints the weight as 8 tons and as 16,000 pounds, 7,257 kilograms, and as 500 kilograms in the figures for another game. The pounds are used." }),
];

// The ABER TRO of Cavalier Cavalry Productions: the machines of its own unit's home world, Aberystwyth. Light index only; what each is made of is in the Dig Digests
// (rules/aber-tro.ts). The site is still online, so every design links to the book and none of its story is kept.
export const ABER_TRO = "Cavalier Cavalry Productions";
export const ABER_TRO_URL = "https://battletech.cavaliercavalry.com/documents/systemtest.pdf";
export const ABER_TRO_DIGEST = "site/aber-tro";

/** [id, chassis, model, tons, what a player should know of our build] */
export type AberRow = readonly [id: string, chassis: string, model: string, tons: number, remark?: string];
const LESS = "Its sheet has one point of armor more than its tons buy, so the front has one less here.";
export const ABER_VEHICLES: readonly AberRow[] = [
  ["aber-dove-uh-212", "Dove", "UH-212", 5, "Its medical bay is a ton of cargo space here."],
  ["aber-oldsmobile-cutlass", "Oldsmobile Cutlass", "Police Interceptor", 10, LESS],
  ["aber-dieter-ah-125", "Dieter", "AH-125", 15],
  ["aber-panache", "Panache", "Coast Guard Cutter", 50],
  ["aber-system", "System", "Coastal Patrol Cruiser", 200, `${LESS} By our rounding of its turret, half a ton is left over.`],
];
export const ABER_MECHS: readonly AberRow[] = [["aber-last-rites-lst-47rt", "Last Rites", "LST-47RT", 100, "The sheet does not say where its heat sinks and armor slots are, so that is our choice."]];
export const ABER_SHIPS: readonly AberRow[] = [
  ["aber-indianapolis", "Indianapolis", "", 180_000, "Its sheet gives no LRM ammunition, quarters or cargo. We gave it quarters for the crew it lists, the 1,150.5 tons left over as cargo, and 4 tons for the LRMs of each arc, which gives the Battle Value it prints."],
];

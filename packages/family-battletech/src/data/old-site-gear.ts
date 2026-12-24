// Equipment and table rules of two fan sites that are gone: Damage Inc. (a mercenary unit's page on Angelfire) and The Gauss Bear's Tribute to the
// Church of Munchkin (Clan Ghost Bear's "emerging technologies", abo.fi). Both are read from the Wayback Machine's copies of 2001. The figures (heat,
// damage, range, weight, slots, shots) are the pages'; the wording is ours. The Gauss Bear's page says anyone may use its devices with credit.
//
// Neither page prints a year, a price or a Battle Value, so those are the Salvage Rights Archive Team's:
//   Years: the earliest its parts could be had, or what the page's story says (the Heavy Laser of 3059, the fall of the Smoke Jaguars, Tukayyid).
//   Battle Value, by docs/solaris7-weapons-figures.md: the nearest official weapon's x (damage / its damage) x (long range / its long range) x rate.
//     Ultra Gauss Cannon: Gauss rifle 320 x 1.6, what an Ultra AC/5 has over an AC/5. Ultra Caseless: the Ultra AC's by its range. Streak MRM: the MRM's
//     x 1.5, as Streak SRMs. The pulse PPCs: the large pulse laser's 119. CWLL: the Clan large pulse laser's 265 at the 6.3 points its cluster roll
//     averages. The two anti-missile systems: the official one's and a machine gun's or small laser's, as they also fire at 'Mechs.
//     A ton of ammunition: the weapon's / 8, and / 8.9 under the old system.
//   Price: the same base weapon's x (damage / its damage) x rate, to the nearest 1,000.
import type { Cite } from "./chassis";
import type { HexapodRule } from "./hexapod";
import type { SiteRules } from "./site-rules";
import type { SiteScenario } from "./site-scenarios";
import type { EquipmentGroup, EquipmentRow } from "../rules/catalog";

export const DAMAGE_INC = "Damage Inc.";
export const DAMAGE_INC_ID = "damageinc";
export const GAUSS_BEAR = "The Gauss Bear";
export const GAUSS_BEAR_ID = "gaussbear";
const saved = (url: string): string => `https://web.archive.org/web/2001/${url}`;
export const DAMAGE_INC_PAGE = saved("http://www.angelfire.com/ks/damageinc/rgear.html");
export const GAUSS_BEAR_PAGE = saved("http://www.abo.fi/~jivars/crusader/com.htm");
export const DAMAGE_INC_CITE: Cite = { book: "Damage Inc.: Weapons and gear", page: 1 };
export const GAUSS_BEAR_CITE: Cite = { book: "The Gauss Bear: New Weapons and Equipment", page: 1 };
const ours = "The page is gone from the web; its figures are from the Wayback Machine's copy. The year, the price and the Battle Value are the Salvage Rights Archive Team's.";
const DAMAGE_INC_CREDIT = `From the Damage Inc. page, by its Col. Chuck. ${ours}`;
const GAUSS_BEAR_CREDIT = `From The Gauss Bear's Tribute to the Church of Munchkin, by the Gauss Bear. ${ours}`;

interface Value { readonly bv: number; readonly ammoBv?: number; /** The ammunition's under the old system. */ readonly ammoBv1?: number }
export const DAMAGE_INC_BV: Readonly<Record<string, Value>> = {
  "ultra-gauss-cannon-is": { bv: 512, ammoBv: 64, ammoBv1: 58 },
  "ultra-caseless-ac-2-is": { bv: 54, ammoBv: 7, ammoBv1: 6 },
  "ultra-caseless-ac-5-is": { bv: 101, ammoBv: 13, ammoBv1: 11 },
  "ultra-caseless-ac-10-is": { bv: 175, ammoBv: 22, ammoBv1: 20 },
  "ultra-caseless-ac-20-is": { bv: 253, ammoBv: 32, ammoBv1: 28 },
  "streak-mrm-10-is": { bv: 84, ammoBv: 11, ammoBv1: 9 },
  "streak-mrm-20-is": { bv: 168, ammoBv: 21, ammoBv1: 19 },
  "streak-mrm-30-is": { bv: 252, ammoBv: 32, ammoBv1: 28 },
  "streak-mrm-40-is": { bv: 336, ammoBv: 42, ammoBv1: 38 },
  "pulse-ppc-is": { bv: 238 },
  "er-pulse-ppc-is": { bv: 286 },
  // Defensive, as the official systems are.
  "advanced-ams-is": { bv: 37, ammoBv: 11, ammoBv1: 11 },
  "advanced-laser-ams-is": { bv: 54 },
};
export const GAUSS_BEAR_BV: Readonly<Record<string, Value>> = {
  "continuous-wave-large-laser-clan": { bv: 150 },
  "star-adder-light-ppc-clan": { bv: 176 },
  "anti-personnel-maser-clan": { bv: 5 },
  "improved-a-pods-clan": { bv: 1 },
};
/** These two fire at missiles, and count as defensive equipment. */
export const ADVANCED_AMS_IDS = ["advanced-ams-is", "advanced-laser-ams-is"] as const;
/** Gear that adds no Battle Value of its own: it saves a leg, a location or a turn's walk. */
export const GAUSS_BEAR_NO_BV = ["masc-safety-cut-off-clan", "compressed-air-canister-clan", "disposable-jump-booster-clan"] as const;
export const DAMAGE_INC_PRICES: Readonly<Record<string, number>> = {
  "ultra-gauss-cannon": 480_000,
  "ultra-caseless-ac-2": 120_000, "ultra-caseless-ac-5": 200_000, "ultra-caseless-ac-10": 320_000, "ultra-caseless-ac-20": 480_000,
  "streak-mrm-10": 75_000, "streak-mrm-20": 188_000, "streak-mrm-30": 338_000, "streak-mrm-40": 525_000,
  "pulse-ppc": 233_000, "er-pulse-ppc": 350_000,
  "advanced-ams": 105_000, "advanced-laser-ams": 236_000,
};
export const GAUSS_BEAR_PRICES: Readonly<Record<string, number>> = {
  "continuous-wave-large-laser": 175_000, "star-adder-light-ppc": 200_000, "anti-personnel-maser": 5_000, "improved-a-pods": 1_500,
  "masc-safety-cut-off": 10_000, "compressed-air-canister": 5_000, "disposable-jump-booster": 100_000,
};

type Item = EquipmentGroup["items"][number];
const from = (year: number): EquipmentRow["availability"] => [{ from: year }];
const defaults: EquipmentGroup["defaults"] = { rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech", "vehicle"], yearsInferred: true };
type Gun = readonly [n: number, year: number, heat: number, range: [number, number, number, number], tons: number, slots: number, shots: number, reload: number];
const CASELESS: readonly Gun[] = [
  [2, 3057, 1, [3, 8, 16, 24], 6, 3, 67, 1_000],
  [5, 3056, 1, [3, 6, 12, 18], 8, 5, 30, 9_000],
  [10, 3057, 3, [0, 5, 10, 15], 11, 7, 15, 12_000],
  [20, 3060, 7, [0, 3, 6, 9], 14, 10, 8, 20_000],
];
const STREAK: readonly Gun[] = [
  [10, 3058, 4, [0, 3, 8, 15], 3, 2, 24, 10_000],
  [20, 3058, 6, [0, 3, 8, 15], 7, 3, 12, 10_000],
  [30, 3058, 10, [0, 3, 8, 15], 10, 5, 8, 10_000],
  [40, 3058, 12, [0, 3, 8, 15], 12, 7, 6, 10_000],
];
const round = (id: string, name: string, shotsPerTon: number, year: number, reloadCostPerTon: number, aliases: string[]): Item => ({ id: `ammo-${id}`, name: `${name} Ammo`, aliases: aliases.map((a) => `${a} Ammo`), shotsPerTon, availability: from(year), reloadCostPerTon });

export const DAMAGE_INC_GEAR: EquipmentGroup[] = [
  {
    defaults: { ...defaults, kind: "weapon", techBase: "inner-sphere", cite: DAMAGE_INC_CITE, credit: DAMAGE_INC_CREDIT },
    items: [
      {
        id: "ultra-gauss-cannon-is", name: "Ultra Gauss Cannon", aliases: ["Ultra Gauss"], type: "DB, R/C, X", heat: 1, damage: "15/Shot", range: [2, 7, 15, 22], directFire: true, tons: 17, slots: 8, availability: from(3040),
        printedNote: "Fires once or twice a turn, as an Ultra autocannon. Jams on a to-hit roll of 2. A critical hit on it does 30 points inside its location. (fan-made)",
      },
      ...CASELESS.map(([n, year, heat, range, tons, slots]): Item => ({
        id: `ultra-caseless-ac-${String(n)}-is`, name: `Ultra Caseless AC/${String(n)}`, aliases: [`Ultra Caseless ${String(n)}`], type: "DB, R/C", heat, damage: `${String(n)}/Shot`, range, directFire: true, tons, slots, availability: from(year), ...(n === 20 ? { splittable: true } : {}),
        printedNote: "Fires once or twice a turn, as an Ultra autocannon. On a to-hit roll of 2 it explodes; on a 3 it jams. (fan-made)",
      })),
      ...STREAK.map(([n, year, heat, range, tons, slots]): Item => ({
        id: `streak-mrm-${String(n)}-is`, name: `Streak MRM ${String(n)}`, aliases: [`Streak MRM-${String(n)}`, `SMRM ${String(n)}`], type: "C, M", heat, damage: "1/Msl", range, tons, slots, availability: from(year),
        printedNote: "All of its missiles hit, or none do. (fan-made)",
      })),
      { id: "pulse-ppc-is", name: "Pulse PPC", type: "P", heat: 8, damage: "12", range: [3, 5, 10, 15], directFire: true, tons: 8, slots: 4, availability: from(3037), printedNote: "-2 to hit, as a pulse laser. (fan-made)" },
      { id: "er-pulse-ppc-is", name: "ER Pulse PPC", type: "P", heat: 13, damage: "12", range: [0, 6, 12, 18], directFire: true, tons: 8, slots: 4, availability: from(3037), printedNote: "-2 to hit, as a pulse laser. (fan-made)" },
      {
        id: "advanced-ams-is", name: "Advanced Anti-Missile System", aliases: ["Advanced AMS", "Adv AMS", "Adv. A.M.S."], type: "PB", heat: 1, damage: "2", range: [0, 1, 2, 3], tons: 1, slots: 1, availability: from(3040),
        printedNote: "An anti-missile system that also fires at units, as a machine gun, with no penalty. The page adds \"Tailored use: 1D6 for 20\" and does not explain it. (fan-made)",
      },
      {
        id: "advanced-laser-ams-is", name: "Advanced Laser Anti-Missile System", aliases: ["Advanced Laser AMS", "Adv A.M.L.S."], type: "PB", heat: 7, heatRoll: "2D6", damage: "3", range: [0, 1, 2, 3], tons: 1.5, slots: 2, availability: from(3059),
        printedNote: "A laser anti-missile system that also fires at units, as a small laser, with no penalty. The page prints its heat as \"1D6 2D6\", and adds \"Tailored use: 1D6 for 20\" unexplained. (fan-made)",
      },
    ],
  },
  {
    defaults: { ...defaults, kind: "ammunition", techBase: "inner-sphere", tons: 1, slots: 1, cite: DAMAGE_INC_CITE, credit: DAMAGE_INC_CREDIT },
    items: [
      round("ultra-gauss-cannon-is", "Ultra Gauss Cannon", 8, 3040, 20_000, ["Ultra Gauss"]),
      ...CASELESS.map(([n, year, , , , , shots, reload]) => round(`ultra-caseless-ac-${String(n)}-is`, `Ultra Caseless AC/${String(n)}`, shots, year, reload, [`Ultra Caseless ${String(n)}`])),
      ...STREAK.map(([n, year, , , , , shots, reload]) => round(`streak-mrm-${String(n)}-is`, `Streak MRM ${String(n)}`, shots, year, reload, [`Streak MRM-${String(n)}`, `SMRM ${String(n)}`])),
      round("advanced-ams-is", "Advanced Anti-Missile System", 48, 3040, 2_000, ["Advanced AMS", "Adv AMS"]),
    ],
  },
];

export const GAUSS_BEAR_GEAR: EquipmentGroup[] = [
  {
    defaults: { ...defaults, kind: "weapon", techBase: "clan", cite: GAUSS_BEAR_CITE, credit: GAUSS_BEAR_CREDIT },
    items: [
      {
        id: "continuous-wave-large-laser-clan", name: "Continuous Wave Large Laser", aliases: ["CWLL", "CW Large Laser"], type: "DE, C", heat: 12, damage: "10-C", range: [0, 6, 12, 18], directFire: true, tons: 6, slots: 2, availability: from(3061),
        printedNote: "-3 to hit. Roll its damage on the 10 column of the Cluster Hits Table, each point a hit of its own. A targeting computer does not help the to-hit roll; it adds 2 to the cluster roll. (fan-made)",
      },
      {
        // The page calls it the Light PPC. The Inner Sphere's official weapon has that name and other figures, so ours adds the Clan that made it.
        id: "star-adder-light-ppc-clan", name: "Light PPC (Star Adder)", aliases: ["LPPC", "Star Adder Light PPC"], type: "DE", heat: 10, damage: "10", range: [0, 6, 12, 18], directFire: true, tons: 3.5, slots: 2, availability: from(3060),
        printedNote: "Its page calls it the Light PPC. (fan-made)",
      },
      {
        id: "anti-personnel-maser-clan", name: "Anti-Personnel Maser", aliases: ["APM", "Anti-Personnel MASER"], type: "DE, AI", heat: 1, damage: "Special", range: [0, 1, 2, 3], tons: 0.5, slots: 1, availability: from(3055),
        printedNote: "1D6 damage to conventional infantry, also to clear a swarm off a 'Mech. 2 to a wooden building, 1 to a concrete one. None to 'Mechs, vehicles or battle armor. (fan-made)",
      },
      {
        id: "improved-a-pods-clan", name: "Improved A-Pods", aliases: ["AP(I)", "Anti-Personnel Pod (Improved)", "Improved A-Pod"], type: "AI, OS, PB", heat: 0, damage: "Special", tons: 0.5, slots: 1, availability: from(3056),
        printedNote: "Goes in any location, facing any way, and hits only what is on that side: 1D6 - 1 damage to conventional infantry. One above the waist does not reach infantry attacking the legs. (fan-made)",
      },
    ],
  },
  {
    defaults: { ...defaults, units: ["mech"], kind: "other", techBase: "clan", cite: GAUSS_BEAR_CITE, credit: GAUSS_BEAR_CREDIT },
    items: [
      {
        id: "masc-safety-cut-off-clan", name: "MASC Safety Cut-Off", aliases: ["MaSCO", "MASC Safety Cut Off"], tons: 0.25, slots: 1, availability: from(3061),
        printedNote: "Carry one for each ton of MASC. When a MASC roll fails, the 'Mech stops for the turn with no damage; next turn it must beat the MASC number to start again. The pilot may switch it off first. (fan-made)",
      },
      {
        id: "compressed-air-canister-clan", name: "Compressed Air Canister", aliases: ["CAC"], tons: 0.5, slots: 3, locations: ["LT", "RT"], availability: from(3061),
        printedNote: "10 units of air against flooding or vacuum. Each breached location uses half of 1D6 a turn, rounded up, rolled once for the breach; it works until the air is gone. (fan-made)",
      },
      {
        id: "disposable-jump-booster-clan", name: "Disposable Jump Booster", aliases: ["DJB"], tons: "ceil-tons-10", slots: 0, availability: from(3054),
        printedNote: "One jump of up to a whole mapsheet, with a Piloting roll at +1 to steer and one at +1 to land; a failure is a fall from Level 5. While it is on: -1 Walking and Jumping MP, no rear weapons, and a rear hit before the jump explodes it for 20. Drop it in the physical phase. (fan-made)",
      },
    ],
  },
];

const rule = (title: string, text: string, note?: string): HexapodRule => ({ letter: "", title, text, ...(note === undefined ? {} : { ours: note }) });
const gone = "The site is gone from the web. We read it from the Wayback Machine's copy, linked below; the wording here is ours. You roll these at the table: the map board does not use them.";
export const DAMAGE_INC_RULES: SiteRules = {
  id: DAMAGE_INC_ID,
  maker: DAMAGE_INC,
  name: "Vibro-hatchet, shields, claws and burst fire",
  line: "Melee gear, an energy shield and a faster machine gun, from a mercenary unit's page.",
  credit: `These are house rules of the Damage Inc. page, by its Col. Chuck. ${gone}`,
  pages: [["Weapons and gear", DAMAGE_INC_PAGE]],
  rules: [
    rule("Vibro-hatchet", "It makes the whole 'Mech shake behind its hatchet or sword, and weighs half a ton for each ton of that weapon. A hit does 25 points plus twice the 'Mech's punch, and makes 25 heat. It needs both hands, so no arm weapon fires that turn. +2 to hit. Make a Piloting roll after each swing, at +2 if it missed. Each use, roll 2D6: on a 12 the engine shuts down for 1D6 turns. It does not work with MASC or triple-strength myomer."),
    rule("Gold Shield", "A field that turns energy damage into heat. It weighs 1 ton for every 5 heat sinks the 'Mech has (count doubles twice), rounded up, and takes a slot in every location but the head. Each turn it takes in as much laser and PPC damage as the 'Mech can sink heat, and adds that much heat to the 'Mech's own. The rest gets through. Shells and missiles are not stopped. Losing any of its slots ends it, and it does not adjust when heat sinks are lost."),
    rule("Arthurian Shield", "One a 'Mech, in an arm with all its actuators. Each ton is 1 slot, 3 points of structure and 9 of armor. Carried idle, it covers its arm from that side and every weapon may fire. Held up, it covers the arm and that side torso, and no torso weapon fires. Used to parry, it stops a shot from the front on a Piloting roll at +2, announced before the to-hit roll, and no weapon fires. Damage past its armor and structure goes on to the arm. A punch with it does a kick's damage in two halves.", "The page prices it at 15,000 C-bills, plus 3,200 a ton of structure and 20,000 a ton of armor. The official shields are in the 'Mech builder."),
    rule("Burst-fire machine guns", "A machine gun may fire up to three times in a turn at one target, once in each of three hexes, while the 'Mech moves toward or away from it or it moves past within range. Each shot has its own range, and uses its own ammunition."),
    rule("Claw grab", "A claw may grab, for no damage. While it holds, that arm's weapons hit the location it holds without a location roll, and the attacker needs 2 less to hit. Each movement phase both pilots roll Piloting, changed by 1 for every 5 tons between the 'Mechs; the winner moves both. If either 'Mech falls, roll a die: on half the results the held armor tears off, on the other half the claw arm does. The 'Mech still standing rolls Piloting at +4.", "The page writes it as \"+2 to hit\". We read that as a bonus."),
    rule("Mace", "+1 to hit, not +2. On a hit, roll 2D6 again: on a 12 all the armor left on that location breaks away. Otherwise it does a punch's damage."),
  ],
};
export const GAUSS_BEAR_RULES: SiteRules = {
  id: GAUSS_BEAR_ID,
  maker: GAUSS_BEAR,
  name: "Clan inventions and random Taurian 'Mechs",
  line: "Self-sealing armor, light myomer, naval cluster rounds, and what a Taurian unit drives.",
  credit: `These are the Gauss Bear's, from the Tribute to the Church of Munchkin, whose author lets anyone use them with credit. ${gone}`,
  pages: [["New Weapons and Equipment", GAUSS_BEAR_PAGE], ["Taurian Concordat random 'Mechs", saved("http://www.abo.fi/~jivars/concordat/tcmecgen.htm")]],
  rules: [
    rule("Self-Sealing Armor", "Clan Diamond Shark's. 12 points a ton and 7 slots, alone or with ferro-fibrous. Vacuum does nothing to a location until its armor is gone. Under water, roll for a breach as usual: a breach seals itself after one critical roll in that location. With a working Compressed Air Canister there is no breach roll. A front hit to the cockpit covers the glass, and the pilot sees by camera from then on. Not in a pod."),
    rule("Light Myomer Structure", "Clan Steel Viper's. Internal structure at three quarters of the standard weight, rounded up to the half ton, with no slots. It makes 2 heat every turn. Without that heat the 'Mech moves at half speed and does half physical damage. It does not go with endo steel, MASC or triple-strength myomer, and cannot be fitted in a refit."),
    rule("Naval Cluster Ammunition", "For naval autocannons and naval Gauss rifles, at the weight of their usual rounds. Roll the damage on the cluster table for the weapon's size, and mark it as one hit. -1 to hit against ships. Against fighters and small craft, +2 to hit and -2 on the cluster roll. In a bombardment it lands as an ordinary round."),
    rule("Urban Infantry Railgun", "A silent Clan rifle with no flash, for MechWarrior (second edition). Rifle skill, equipment rating F/D/E, 5 AP, 4D6 damage, ranges 40/75/100/120 meters, 5 shots to a half-kilogram clip, 5 kg. It needs a power pack, and fires one shot at a time."),
    rule("Random Taurian 'Mechs", "For each 'Mech roll 1D6 for its class: 1 to 3 light, 4 medium, 5 or 6 heavy. The Concordat builds no assault 'Mechs. Then roll 2D6 on that class's list below, the one for before 3060 or the one from 3060."),
    rule("Taurian light, before 3060", "2 Wasp WSP-1A; 3 Locust LCT-1V; 4 Valkyrie VLK-QA; 5 Locust LCT-1V; 6 Wasp WSP-1A; 7 Commando COM-2D; 8 Stinger STG-3R; 9 Stinger STG-3R; 10 Stinger STG-3R; 11 Firestarter FS9-H; 12 Javelin JVN-10N."),
    rule("Taurian medium, before 3060", "2 Blackjack BJ-1; 3 Wolverine WVR-6R; 4 Griffin GRF-1N; 5 Shadow Hawk SHD-2H; 6 Griffin GRF-1N; 7 Griffin GRF-1N; 8 Shadow Hawk SHD-2H; 9 Griffin GRF-1N; 10 Centurion CN9-A; 11 Enforcer ENF-4R; 12 Vindicator VND-1R."),
    rule("Taurian heavy, before 3060", "2 JagerMech JM6-S; 3 Archer ARC-2R; 4 Archer ARC-2R; 5 Marauder MAD-3R; 6 Marauder MAD-3R; 7 Thunderbolt TDR-5S; 8 Warhammer WHM-6R; 9 Warhammer WHM-6R; 10 Thunderbolt TDR-5S; 11 Rifleman RFL-3N; 12 Quickdraw QKD-4R."),
    rule("Taurian light, from 3060", "2 Firestarter FS9-H*; 3 Valkyrie VLK-QA*; 4 Wasp WSP-1A*; 5 Commando COM-2D; 6 Wasp WSP-1A; 7 Stinger STG-3R; 8 Locust LCT-1V; 9 Stinger STG-3R*; 10 Locust LCT-1V*; 11 Stinger STG-3R; 12 Garm GRM-01A."),
    rule("Taurian medium, from 3060", "2 Vindicator VND-1R*; 3 Wolverine WVR-6R*; 4 Shadow Hawk SHD-2H*; 5 Marshal MHL-X1; 6 Griffin GRF-1N*; 7 Griffin GRF-1N; 8 Griffin GRF-1N; 9 Marshal MHL-X1; 10 Shadow Hawk SHD-2H; 11 Centurion CN9-A*; 12 Enforcer ENF-4R*."),
    rule("Taurian heavy, from 3060", "2 JagerMech JM6-S*; 3 Rifleman RFL-3N*; 4 Warhammer WHM-6R*; 5 Marauder MAD-3R*; 6 Thunderbolt TDR-5S; 7 Marauder MAD-3R; 8 Warhammer WHM-6R; 9 Archer ARC-2R*; 10 Thunderbolt TDR-5S*; 11 Marauder MAD-3R; 12 Merlin MLN-1A."),
    rule("Taurian refits", "At a *, roll again. If the same 'Mech comes up, it is partly refitted with what the Concordat makes: pulse lasers, Streak SRM 2s, ferro-fibrous armor, an ECM suite or an XL engine. Or take one of its later variants."),
  ],
};

export const GAUSS_BEAR_SCENARIOS: readonly SiteScenario[] = [
  {
    id: "the-last-jaguars", site: GAUSS_BEAR_ID, maker: GAUSS_BEAR, name: "The Last Jaguars", line: "Smoke Jaguar cadets in Star League 'Mechs fight an Ice Hellion Star for their place as warriors.", url: saved("http://www.abo.fi/~jivars/crusader/tlj_scen.htm"),
    parts: [
      ["The story", "Londerholm, 12 May 3060. Clan Smoke Jaguar is destroyed, and its cadets have lost their second chance at a Trial of Position. Five of them have put old Star League 'Mechs back in order. When the Ice Hellions come to take the enclave, the cadets make them their trial."],
      ["Attacker: Alpha Star, Trinary Beta, 53rd Striker Irregulars, Clan Ice Hellion", "Star Commander Iris Rood (3/2), Hellion B. Tibor (3/3), Stormcrow D. Angus (4/3), Grendel A. Sirpa (4/3), Shadow Cat Prime. Aleksic (5/3), Viper A."],
      ["Defender: five Smoke Jaguar cadets", "Erik (4/3), Crockett CRK-5003-1. Ama (4/3), Black Knight BL-6-KNT. Henri (4/3), Champion CHP-1N. Jeanette (4/4), Awesome AWS-8Q. Thomas (5/4), Thunderbolt TDR-5S."],
      ["Board", "Four maps in a square, one of them the standard BattleTech map. The Ice Hellion player picks one of the others and lays it down first. The Jaguar player picks the other two and lays the rest where they like."],
      ["Setting up", "The Jaguars start anywhere within 10 hexes of the north edge. The Ice Hellions enter from the south edge."],
      ["Special rules", "Honor Level 1. The Hellions make no physical attacks; a cadet may, once they have no ranged weapon left. A Hellion stripped of weapons gives that cadet the win. The Hellion player may refuse a challenge by naming another cadet's 'Mech at once, unless no other is free. The Jaguars have -1 to initiative. A cadet whose 'Mech can no longer move before they down a Hellion blows up its engine, if it still runs."],
      ["Winning", "The Hellions win by defeating every cadet. Each cadet wants to down one 'Mech of their own: one who does is taken as a bondsman. If no Hellion is left, bring on another Star and fight until the last Jaguar falls."],
    ],
    ours: "The page lets the Hellions use Delta Galaxy's special abilities from Field Manual: Crusader Clans. It fits any Clan fighting for a Jaguar holding: roll its Star on the medium front-line tables, and leave out 'Mechs with many pulse lasers.",
  },
];

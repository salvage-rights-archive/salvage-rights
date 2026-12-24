// The gear and the one house rule that the players' 'Mechs of the old Solaris7 armories need and no book prints (docs/house-rule-solaris7-mechs.md is this file for
// players). Everything else those 'Mechs carry is in a book, read under the edition each was built for. Each item is credited to where the old site had it; what the
// pages leave open is settled by the Salvage Rights Archive Team and said to be ours.
import type { Cite } from "./chassis";
import type { EquipmentGroup } from "../rules/catalog";
import type { HexapodRule } from "./hexapod";

const book = (what: string): Cite => ({ book: `Solaris7: ${what}; house rule written by the Salvage Rights Archive Team`, page: 1 });
export const CLAN_ROTARY_CITE = book("Clan Rotary AC/10 and AC/20, from the site's own weapon list");
export const ONE_SHOT_THUNDERBOLT_CITE = book("Thunderbolt (OS), as Lonely Coyote used it");
export const RECON_POD_CITE = book("Recon Pod, by the armory Kinnetic Impact Weapons Industries");
export const SCABBARD_CITE = book("Torso Scabbard, from the design file of the IAI-2G");
export const RAIL_GUN_CITE = book("Rail Gun, from Technical Readout: Nuts & Bolts");
export const ANTI_AIR_LRM_CITE = book("Anti-Air LRM, from Technical Readout: Nuts & Bolts");
export const IS_HEAVY_LASER_CITE = book("Inner Sphere Heavy Laser, by Captain");
export const CAPTAIN_RAILGUN_CITE = book("Railgun, by Captain");
export const PENETRATOR_CITE = book("Penetrator Gauss round, by Mark Tsunami");
export const HYPER_VELOCITY_LRM_CITE = book("Hyper-velocity LRM, by Lancehead");
export const FALCON_CITE = book("Falcon anti-air missiles, by DeadFish");
export const SUPPORT_MOUNT_CITE = book("Modular Support Weapon Mount, by Toby");
/** Special munitions of this file that fit launchers of several sizes: each bin counts as the standard rounds of its launcher. */
export const SOLARIS7_ARTICLE_MUNITIONS: readonly string[] = ["ammo-hyper-velocity-lrm"];

const TEAM = "the Salvage Rights Archive Team wrote out the rules and filled the gaps";

export const SOLARIS7_MECH_GEAR_CREDIT =
  "These rules let the players' 'Mechs of the old Solaris7 armories be played as they were designed. The items are the old site's and its members' ideas: the Clan Rotary AC/10 and AC/20 stood in the site's own weapon list, Lonely Coyote put one-shot Thunderbolts on three designs, and the armory Kinnetic Impact Weapons Industries sold the Recon Pod. The Rail Gun and the Anti-Air LRM are from the forum's book of contest designs, Technical Readout: Nuts & Bolts. Captain posted the Inner Sphere Heavy Laser and the Railgun on the forum. Mark Tsunami, Lancehead and DeadFish described the Penetrator round, the hyper-velocity LRM and the Falcon missiles in articles on the site, and Toby the Modular Support Weapon Mount. The Protean is ketsuen ryu's. The wording and everything marked \"Our part\" are ours.";

export const SOLARIS7_MECH_RULES: readonly HexapodRule[] = [
  {
    letter: "",
    title: "As designed",
    text: "A player's old design may be played as its designer made it where it breaks one of these construction rules: it weighs more or less than its tonnage, an item sits in a place its book bars, there are too few slots for its structure, armor or heat sinks, or its body or an item is not in the book it was built by. The check says what is wrong, as a note and not an error. Nothing else about the design changes: its armor, speed and Battle Value are those of its sheet.",
    ours: "All of it. It is for a design by someone else that cannot be put right without redesigning it, so agree on it with your opponent before the game. Each such design lists what is kept. Anything you change beyond that is checked as usual.",
  },
  {
    letter: "",
    title: "Clan Rotary AC/10",
    text: "14 tons, 7 slots, heat 3 and damage 10 for each shot, range 6/12/18, 10 shots to a ton. It fires one to six shots a turn and jams as the other rotary autocannons do.",
    ours: "The figures are the old site's. The price, 400,000 C-bills, is ours.",
  },
  {
    letter: "",
    title: "Clan Rotary AC/20",
    text: "16 tons, 10 slots, heat 7 and damage 20 for each shot, range 4/8/12, 5 shots to a ton. It fires one to six shots a turn and jams as the other rotary autocannons do. It may be split over two adjacent locations, as any ranged weapon of ten or more slots may.",
    ours: "The figures are the old site's. The price, 600,000 C-bills, is ours.",
  },
  {
    letter: "",
    title: "Thunderbolt (OS)",
    text: "1 ton, 1 slot. One Thunderbolt missile in a disposable launcher: heat 3, damage 5 to one location, minimum range 5, range 6/12/18. It fires once in a game and cannot be reloaded.",
    ours: "The pages print the name, the weight and the slot. We gave it the figures of the Thunderbolt 5 launcher (Maximum Tech, Revised, p. 84), a Battle Value of 13 (a fifth of that launcher's 64, as other one-shot launchers are valued) and half its price.",
  },
  {
    letter: "",
    title: "Recon Pod",
    text: "Half a ton, 1 slot. A video camera for all weathers that sees ultraviolet and infrared, with a range of 22/44/66 hexes and its own navigation computer.",
    ours: "The weight, slot, range and description are the armory's. The rest is ours: it works as the Recon Camera of Tactical Operations does, it costs the same, it adds no Battle Value, and on an Alpha Strike card it gives the Recon ability (RCN).",
  },
  {
    letter: "",
    title: "Torso Scabbard",
    text: "Half a ton, 1 slot. A sheath on the torso for a 'Mech's sword, so that its hand is free while there is no fight. It does nothing in play.",
    ours: "The name, the weight and the slot are the design's. The rest is ours: the price, 1,000 C-bills, that it adds no Battle Value, and that drawing the sword takes no time.",
  },
  {
    letter: "",
    title: "Rail Gun",
    text: "15 tons, 7 slots. Heat 1, damage 14, range 5/8/12, 12 shots to a ton. A forerunner of the Gauss rifle, made to go through one tank and into the next. If a vehicle stands in the line of fire, make a to-hit roll for each one in the way as well as for the target. A vehicle hit in the front, the rear or the turret takes 6 points to its armor and 6 to its structure. One hit in a side takes 4 points to both sides and a critical hit on everything in that place. A turret hit on a vehicle with no turret goes on without harm. It does 4 points to conventional infantry. Its critical hits and heat are those of a Gauss rifle.",
    ours: "The figures and the rules are the book's, in our words. The price is ours, a Gauss Rifle's 300,000 C-bills. So is the year, the time of its story: 2437, two years before the Mackie. The app does not play the shot through several vehicles: do that at the table.",
  },
  {
    letter: "",
    title: "Anti-Air LRM",
    text: "The launchers of 5, 10, 15 and 20 missiles have the weight, slots, heat, range and ammunition of the LRMs of their size. They fire only at units that use VTOL or WiGE movement and at aerospace units, with -2 to hit, and never at a target on the ground.",
    ours: "The figures and the rules are the book's, in our words. The price is ours, half as much again as an LRM of the size. So is the year, 2437. They have no Alpha Strike figures: a 'Mech that carries one gets no card.",
  },
  {
    letter: "",
    title: "Inner Sphere Heavy Laser",
    text: "9 tons, 5 slots. Heat 16, damage 16, range 5/10/15. The Word of Blake's copy of the Clans' heavy large laser. Layers of shielding take away the original's penalty to hit and some of its heat, and make it much heavier. When a critical hit strikes it, it melts down: 25 points of damage to its location, and one more critical hit there, rolled at random.",
    ours: "The figures and the rules are Captain's, in our words. The price is ours, 267,000 C-bills, and so is the year, 3068. Its Battle Value of 296 is worked out from the Binary Laser Cannon's by damage, and is that of the Clans' Improved Heavy Large Laser, which does the same damage at the same range. The app does not roll the meltdown: do that at the table.",
  },
  {
    letter: "",
    title: "Railgun",
    text: "30 tons, 22 slots. Heat 5, damage 50, minimum range 10, range 11/22/33, 2 shots to a ton. A critical hit makes it explode for 60 points. When it fires, a 'Mech that is not superheavy rolls Piloting to stay on its feet: at +1 for an assault 'Mech and +2 for a heavy one, twice that if it moved this turn, and a medium one falls without a roll. A superheavy 'Mech rolls only if it moved, with no penalty.",
    ours: "The figures and the rules are Captain's, in our words, after the weapon of that name in MechWarrior 4: Mercenaries. It is far stronger than anything its size, so it is in the list at Unlimited. It may be split over two places side by side, as other weapons too big for one are. The post does not speak of light 'Mechs: they fall as medium ones do. The price is ours, a million C-bills, as are the year, 3067, and the Battle Value of 1,600, worked out from the Gauss Rifle's by damage and range. The app does not roll the explosion or the fall: do that at the table.",
  },
  {
    letter: "",
    title: "Penetrator Gauss rounds",
    text: "Ammunition for the standard Gauss Rifle, not the Light or the Heavy one. A slug around a core of depleted uranium, 4 shots to a ton. Damage 15, minimum range 3, range 7/15/22. Every hit rolls for critical hits with +1 to the roll, even where armor is left. A hit that damages the internal structure rolls with +1 too.",
    ours: "The figures and the rules are Mark Tsunami's, in our words. A ton costs 100,000 C-bills, five times the standard rounds, as the article says. The year, 3067, is ours, and so is the Battle Value, that of a ton of standard rounds. The app does not roll the critical hits: do that at the table.",
  },
  {
    letter: "",
    title: "Hyper-velocity LRMs",
    text: "Ammunition for Inner Sphere LRM launchers. The missiles have a hard nose and no warhead, and weigh twice as much: a ton has half the shots. Each does 1 point of damage. They are so fast that attacks get -1 to hit, and an Anti-Missile System cannot stop them.",
    ours: "The figures and the rules are Lancehead's, in our words, and so is the price of 90,000 C-bills a ton. The year, 3067, is ours, and so is the Battle Value, that of a ton of the launcher's standard rounds. The app does not apply the bonus to hit: do that at the table.",
  },
  {
    letter: "",
    title: "Claws and combustion engines",
    text: "At the Custom levels, Fan-made and Unlimited, a BattleMech of any edition may mount Claws, and under the current rules it may run on an internal combustion engine. The two may be used together. With that engine it has no free heat sinks, and it carries a tenth of its energy weapons' weight in power amplifiers, as an IndustrialMech does.",
    ours: "All of it. The Besshi by Ice Hellion needs it: no edition has both the claw and the engine. Under Master Rules, Revised the engine is Maximum Tech's, and the claw has the weight, damage and Battle Value factor of Tactical Operations.",
  },
  {
    letter: "",
    title: "Narrow Hull",
    text: "A body for a two-legged 'Mech, chosen in the 'Mech editor under Configuration. Each side torso loses its last 3 critical slots and has 9. The center torso gains them and has 18. Shots from the front or the rear, by the way the torso faces, get +1 to hit. The 'Mech costs 20% more. For a critical hit in the center torso the first die picks the group of six slots: 1-2, 3-4 or 5-6.",
    ours: "The rule is Coalition's, in our words. The year is ours: 2612, when the Marauder came out, which the article names as an example. So is the Battle Value: the hull counts as 1 more in the Target Movement Modifier. A side torso takes the usual two dice, and a roll past the ninth slot is made again. The Alpha Strike card does not count the hull.",
  },
  {
    letter: "",
    title: "Narrow Hull, second generation",
    text: "As the Narrow Hull, but each side torso has only 6 critical slots and the center torso has 24. Shots from the front or the rear get +2 to hit, and shots from a side get -1. The 'Mech costs 40% more.",
    ours: "The rule is Coalition's, in our words. The article leaves the critical roll in the center torso to the players: we let the first die pick the group of six slots, 1 to 4, and roll a 5 or 6 again. The year is ours: 3053, when the Bushwacker came out, which the article names as an example. The Battle Value counts the hull as 1 in the Target Movement Modifier, since what it gains from the front and the rear it partly loses from the sides.",
  },
  {
    letter: "",
    title: "Heavier Internal Structure",
    text: "Chosen in the 'Mech editor. A 'Mech gives 1, 2, 3 or 4% more of its tonnage to its internal structure, and the armor maximum of every location but the head grows by 20, 35, 45 or 50%. The armor is bought as usual. The 'Mech gains no structure points, adds 1 to all its Piloting Skill Rolls, and a structure or armor type that takes critical slots takes 2 more. Repairs to the structure take 25% longer.",
    ours: "The rule is Coalition's, in our words. The weight is rounded with the rest of the structure, up to half a ton, and a part point of armor is lost. Stealth armor and other types with a fixed place for each slot take no more slots, and patchwork armor does not either. Each percent adds a tenth to the structure's price. The Battle Value counts the armor and not the piloting penalty. It is not for OmniMechs, FrankenMechs or 'Mechs over 100 tons.",
  },
  {
    letter: "",
    title: "Falcon IV",
    text: "A round for an Arrow IV launcher that was made to fire it, 5 shots to a ton, against aircraft. Its range is that of the Arrow IV and a fifth more, up to 20 km high. Roll percentage dice to lock on: 75%, and 0.2% more for each ton of the target. Take 10% off for ECM and 10% for stealth armor on the target; a target with an active probe adds 10% instead, and neither counts. A DropShip is always locked on. A targeting computer and Artemis do not help. Then roll to destroy the engines: 100% less 0.5% for each ton, or 0.25% for an XL engine and 0.35% for a light one; 120% less 0.5% for a turbine. If that fails, every side but the nose takes 2 points and the aircraft loses 2 from its speed. Against a DropShip the chance is 20%, and 10% more for each earlier missile that failed; each failure takes a tenth off its speed. Fired at a 'Mech it flies unguided and does half the Arrow IV's damage.",
    ours: "The rule is DeadFish's, in our words. The shots, the year (3067), the price (45,000 C-bills a ton) and the Battle Value, a ton of Arrow IV rounds, are ours. The Falcon rounds are rolled at the table; the app only carries them.",
  },
  {
    letter: "",
    title: "Falcon 5",
    text: "A round for any Thunderbolt 5 launcher, 12 shots to a ton, against aircraft up to 5,000 feet high. Roll percentage dice to hit: 60%, and 0.3% more for each ton of the target. The launcher's targeting computer, Artemis IV and active probe add 10% each; ECM on the target cancels all three and takes 10% off. Stealth armor on the target takes 10% off. An active probe on the target adds 10% and cancels its own ECM and stealth armor, but the launcher's bonuses stay lost to ECM. Then roll to destroy the engines: 80% less 0.5% for each ton, and 10% more for each earlier missile that failed. For an XL engine that is 0.25% and 20%, for a light one 0.35% and 15%; a turbine starts from 100%. If it fails, every side but the nose takes 1 point and the aircraft loses 1 from its speed. It does nothing to a DropShip's engines.",
    ours: "The rule is DeadFish's, in our words. The year 3080 is the article's. The shots are the Thunderbolt 5's, and so is the Battle Value. The price, 75,000 C-bills a ton, is ours.",
  },
  {
    letter: "",
    title: "Modular Support Weapon Mount",
    text: "A quarter of a ton of aiming gear in 1 slot, with modules that change to suit the gun. It holds one ballistic infantry support weapon of up to 250 kg: a support machine gun, a grenade launcher, a recoilless rifle, a sniper rifle. A ton of ammunition is 200 shots.",
    ours: "The weight, the slot, the 250 kg and the 200 shots are Toby's; the page gives no figures for play. Mount and gun count as half a ton together, and whatever gun is in the mount plays the same: no heat, damage 1, range 1/2/3, and extra damage to conventional infantry as a machine gun. The price is a machine gun's, 5,000 C-bills, and the Battle Value is 3, with 1 for a ton of ammunition. The page would also allow the Magshot, but that has a row of its own at its own weight.",
  },
  {
    letter: "",
    title: "Protean Space Land-Air 'Mech: movement",
    text: "A Land-Air 'Mech that can fight in space. It has two forms, 'Mech and fighter, and none between. Changing costs 2 movement points and happens at the end of the turn; it may be done every turn, but once a turn at most. In each form it moves by that form's rules. As a fighter its safe thrust is its Walking MP + 1 and its maximum thrust half as much again, rounded up. As a 'Mech it jumps its Walking MP without jump jets; without gravity it goes one hex forward at most and turns with the MP left. It burns fuel only in vacuum, and enters and leaves an atmosphere as a fighter does. When it changes and lands in one turn, its legs take the hexes it moved forward times one less than the levels it came down, in groups of 5 on the kick table. In any hex where it is level with the ground it rolls against a crash: 2 if it is changing to a 'Mech, 10 if not, with the usual changes for piloting, terrain and damage.",
    ours: "The rule is ketsuen ryu's, in our words. The article counts a BattleTech turn as 15 seconds and lets only two weapons fire in a turn of change, but all of them in the minute turns of AeroTech; we keep that. The app does not build or move a Protean: this is for the table.",
  },
  {
    letter: "",
    title: "Protean Space Land-Air 'Mech: damage",
    text: "Its parts are sealed one by one. A breach, or damage to the structure, puts nothing out of action: only a critical hit on the item itself does. It ignores the fighter's rule for a hit of a tenth of the armor, but every shot whose two dice show 12 to hit also makes a critical hit. As a 'Mech it uses the 'Mech's hit tables. As a fighter it has its own, by 2D6 from 2 to 12 (2 is also a critical hit). Nose: center torso, right arm, right torso, right torso, center torso, center torso, center torso, left torso, left torso, left arm, head. Aft: center rear, right arm, right arm, right rear, right leg, center rear, left leg, left rear, left arm, left arm, head. Side: that side's torso, the other torso, near arm, center torso, near torso, near torso, near leg, center torso, near arm, the other torso, head. Above or below: center torso, right torso, right arm or leg, right torso, right arm or leg, center torso, left arm or leg, left torso, left arm or leg, left torso, head.",
    ours: "The rule is ketsuen ryu's, in our words. The article breaks off at a critical hit to the fuel tank: we treat it as a fighter's fuel hit in AeroTech 2. For \"arm or leg\" we take the arm from above and the leg from below. The article calls its weapons slightly less accurate on the ground and gives no figure, so we give no penalty.",
  },
  {
    letter: "",
    title: "Protean Space Land-Air 'Mech: construction",
    text: "Build a 'Mech of 20 to 100 tons with any engine, structure and armor, then add conversion gear of a tenth of its tonnage. Fuel comes in cells of 1 ton and 1 slot, each a ton of AeroTech 2 fuel. It must carry a long-range or an anti-air targeting system, or a targeting computer. Torso weapons fire forward, arm weapons to the side and rear torso weapons to the rear, in both forms. Over 55 tons it pays in an atmosphere as a fighter: each turn both arms, both legs and both side torsos take 1 point of structure damage, with rolls for critical hits; 2 thrust go to staying up; and its safe thrust must be a tenth of its tonnage, or it cannot fly. The article's example is the VLF-1P Valkyrie II of 50 tons: XL 300 engine 9.5, cockpit and gyro 6, Endo Steel 2.5, conversion gear 5, fuel 4, Light Ferro-Fibrous armor 8.5, ER PPC with a capacitor 8, two Small X-Pulse Lasers 2, Targeting Computer 3, Guardian ECM 1.5. It walks 6, jumps 6 and flies at 7/11.",
    ours: "The rule is ketsuen ryu's, in our words. The conversion gear takes no critical slots, since the article names none. The article gives the example's parts and not where they go; we added up the weights, and they come to 50 tons to the half ton.",
  },
];

/** The items' Battle Value and that of a ton of their ammunition, under the old system and the new alike. The rotaries' are worked back from the Battle Values printed for the designs that carry them. */
export const SOLARIS7_MECH_GEAR_BV: Readonly<Record<string, readonly [bv: number, ammoBv?: number]>> = {
  "rotary-ac-10-clan": [778, 97],
  "rotary-ac-20-clan": [878, 110],
  "thunderbolt-5-one-shot-is": [13],
  "recon-pod-is": [0],
  "torso-scabbard-is": [0],
  "rail-gun-is": [145, 18],
  "anti-air-lrm-5-is": [64, 8],
  "anti-air-lrm-10-is": [128, 16],
  "anti-air-lrm-15-is": [193, 24],
  "anti-air-lrm-20-is": [258, 32],
  "inner-sphere-heavy-laser-is": [296],
  "captain-railgun-is": [1600, 200],
  "support-weapon-mount-is": [3, 1],
};

const ROTARY_CREDIT = `The Clan Rotary AC/10 and AC/20 are from the old Solaris7 site's weapon list; ${TEAM}.`;

const NB_CREDIT = (item: string) => `The ${item} is from Technical Readout: Nuts & Bolts, which collects the design contests of the Solaris7 forum; ${TEAM}.`;

const CAPTAIN_CREDIT = (item: string) => `The ${item} is by Captain, from the Solaris7 forum; ${TEAM}.`;

const ARTICLE_CREDIT = (item: string, by: string) => `The ${item} is by ${by}, from an article on the old Solaris7 site; ${TEAM}.`;

const FALCON_IV_NOTE = "Fires at aircraft and DropShips, from an Arrow IV launcher made for it. Roll percentage dice to lock on, then to destroy the engines; see the rules (fan-made).";

export const SOLARIS7_MECH_GEAR: EquipmentGroup[] = [
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech"], yearsInferred: true, cite: SUPPORT_MOUNT_CITE, credit: ARTICLE_CREDIT("Modular Support Weapon Mount", "Toby") },
    items: [
      {
        id: "support-weapon-mount-is", name: "Support Weapon Mount", aliases: ["Modular Support Weapon Mount"], type: "AI, DB", heat: 0, damage: "1", range: [0, 1, 2, 3], directFire: true, tons: 0.5, slots: 1, availability: [{ from: 3067 }],
        printedNote: "Holds one ballistic infantry support weapon of up to 250 kg; the mount and its gun weigh half a ton together (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: SUPPORT_MOUNT_CITE, credit: ARTICLE_CREDIT("Modular Support Weapon Mount", "Toby") },
    items: [{ id: "ammo-support-weapon-mount-is", name: "Support Weapon Mount Ammo", shotsPerTon: 200, availability: [{ from: 3067 }], reloadCostPerTon: 1_000 }],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech"], yearsInferred: true, cite: IS_HEAVY_LASER_CITE, credit: CAPTAIN_CREDIT("Inner Sphere Heavy Laser") },
    items: [
      {
        id: "inner-sphere-heavy-laser-is", name: "Inner Sphere Heavy Laser", aliases: ["IS Heavy Laser"], type: "DE, X", heat: 16, damage: "16", range: [0, 5, 10, 15], directFire: true, tons: 9, slots: 5, availability: [{ from: 3068 }],
        printedNote: "No penalty to hit. A critical hit does 25 points to its location and one more critical hit there (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "unlimited", checked: "text", units: ["mech", "industrialmech"], yearsInferred: true, cite: CAPTAIN_RAILGUN_CITE, credit: CAPTAIN_CREDIT("Railgun") },
    // The forum called it plain Railgun: the contest book's Rail Gun has that name in the list.
    items: [
      {
        id: "captain-railgun-is", name: "Captain's Railgun", aliases: [], type: "DB, X", heat: 5, damage: "50", range: [10, 11, 22, 33], directFire: true, tons: 30, slots: 22, splittable: true, availability: [{ from: 3067 }],
        printedNote: "Explodes for 60 points on a critical hit. A 'Mech that is not superheavy rolls Piloting to stay up when it fires (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "unlimited", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: CAPTAIN_RAILGUN_CITE, credit: CAPTAIN_CREDIT("Railgun") },
    items: [{ id: "ammo-captain-railgun-is", name: "Captain's Railgun Ammo", shotsPerTon: 2, availability: [{ from: 3067 }], reloadCostPerTon: 20_000 }],
  },
  {
    defaults: { kind: "weapon", techBase: "clan", type: "DB, R/C", directFire: true, bayClass: "Autocannon", rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech"], yearsInferred: true, cite: CLAN_ROTARY_CITE, credit: ROTARY_CREDIT },
    items: [
      { id: "rotary-ac-10-clan", name: "Rotary AC/10", aliases: ["RAC/10"], tons: 14, slots: 7, heat: 3, damage: "10/Shot", range: [0, 6, 12, 18], availability: [{ from: 3067 }] },
      { id: "rotary-ac-20-clan", name: "Rotary AC/20", aliases: ["RAC/20"], tons: 16, slots: 10, heat: 7, damage: "20/Shot", range: [0, 4, 8, 12], availability: [{ from: 3067 }], splittable: true },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "clan", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: CLAN_ROTARY_CITE, credit: ROTARY_CREDIT },
    items: [
      { id: "ammo-rotary-ac-10-clan", name: "Rotary AC/10 Ammo", aliases: ["RAC/10 Ammo"], shotsPerTon: 10, availability: [{ from: 3067 }], reloadCostPerTon: 18_000 },
      { id: "ammo-rotary-ac-20-clan", name: "Rotary AC/20 Ammo", aliases: ["RAC/20 Ammo"], shotsPerTon: 5, availability: [{ from: 3067 }], reloadCostPerTon: 30_000 },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: ONE_SHOT_THUNDERBOLT_CITE },
    items: [
      {
        id: "thunderbolt-5-one-shot-is", name: "Thunderbolt (OS)", aliases: ["Thunderbolt 5 (Disposable)"], type: "M, OS", heat: 3, damage: "5", range: [5, 6, 12, 18], availability: [{ from: 3055 }],
        credit: `The one-shot Thunderbolt is from Lonely Coyote's designs on the old Solaris7 site; ${TEAM}.`,
        printedNote: "Fires once in a game; it carries its missile and takes no ammunition (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 0.5, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: RECON_POD_CITE },
    items: [
      {
        id: "recon-pod-is", name: "Recon Pod", aliases: [], type: "E", availability: [{ from: 2750 }],
        credit: `The Recon Pod is from the armory Kinnetic Impact Weapons Industries of the old Solaris7 site; ${TEAM}.`,
        printedNote: "A camera with a range of 22/44/66 hexes, in any weather and light; works as a Recon Camera (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "other", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 0.5, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: SCABBARD_CITE },
    items: [
      {
        id: "torso-scabbard-is", name: "Torso Scabbard", aliases: ["Orochi Teppo Torso Scabbard"], type: "E", availability: [{ from: 3062 }],
        credit: `The Torso Scabbard is from the design file of the IAI-2G, which does not name its designer; ${TEAM}.`,
        printedNote: "Holds a 'Mech's sword; does nothing in play (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "weapon", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech"], yearsInferred: true, cite: RAIL_GUN_CITE, credit: NB_CREDIT("Rail Gun") },
    items: [
      {
        id: "rail-gun-is", name: "Rail Gun", aliases: [], type: "DB, X", heat: 1, damage: "14", range: [0, 5, 8, 12], directFire: true, tons: 15, slots: 7, availability: [{ from: 2437 }],
        printedNote: "Goes through a vehicle in its line of fire and on to the target; 4 damage to conventional infantry; critical hits as a Gauss rifle (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: RAIL_GUN_CITE, credit: NB_CREDIT("Rail Gun") },
    items: [{ id: "ammo-rail-gun-is", name: "Rail Gun Ammo", shotsPerTon: 12, availability: [{ from: 2437 }], reloadCostPerTon: 20_000 }],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech", "vehicle"], yearsInferred: true, cite: PENETRATOR_CITE, credit: ARTICLE_CREDIT("Penetrator Gauss round", "Mark Tsunami") },
    items: [
      {
        id: "ammo-gauss-rifle-penetrator-is", name: "Penetrator Gauss Rifle Ammo", aliases: ["Gauss Rifle Penetrator Ammo"], shotsPerTon: 4, availability: [{ from: 3067 }], reloadCostPerTon: 100_000,
        printedNote: "Damage 15, minimum range 3, range 7/15/22. Every hit rolls for critical hits at +1, even where armor is left (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech", "vehicle"], yearsInferred: true, cite: HYPER_VELOCITY_LRM_CITE, credit: ARTICLE_CREDIT("hyper-velocity LRM", "Lancehead") },
    items: [
      {
        id: "ammo-hyper-velocity-lrm-is", name: "Hyper-Velocity LRM Ammo", aliases: ["HVM LRM Ammo"], feeds: ["lrm"], shotsFactor: 0.5, availability: [{ from: 3067 }], reloadCostPerTon: 90_000,
        printedNote: "Damage 1 a missile, -1 to hit. An Anti-Missile System cannot stop them (fan-made).",
      },
    ],
  },
  {
    defaults: { kind: "ammunition", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech", "vehicle"], yearsInferred: true, cite: FALCON_CITE, credit: ARTICLE_CREDIT("Falcon missiles", "DeadFish") },
    items: [
      { id: "ammo-arrow-iv-falcon-is", name: "Falcon IV Ammo", aliases: ["Falcon IV Anti-Air Missile"], techBase: "inner-sphere", shotsPerTon: 5, availability: [{ from: 3067 }], reloadCostPerTon: 45_000, printedNote: FALCON_IV_NOTE },
      { id: "ammo-arrow-iv-falcon-clan", name: "Falcon IV Ammo", aliases: ["Falcon IV Anti-Air Missile"], techBase: "clan", shotsPerTon: 5, availability: [{ from: 3067 }], reloadCostPerTon: 45_000, printedNote: FALCON_IV_NOTE },
      { id: "ammo-thunderbolt-5-falcon-is", name: "Falcon 5 Ammo", aliases: ["Falcon 5 Anti-Air Missile"], techBase: "inner-sphere", shotsPerTon: 12, availability: [{ from: 3080 }], reloadCostPerTon: 75_000, printedNote: "Fires only at aircraft, from a Thunderbolt 5 launcher. Roll percentage dice to hit, then to destroy the engines; see the rules (fan-made)." },
    ],
  },
  {
    defaults: {
      kind: "weapon", techBase: "inner-sphere", type: "M, C, S, F", rulesLevel: "fan-made", checked: "text", units: ["mech", "industrialmech"], yearsInferred: true, cite: ANTI_AIR_LRM_CITE, credit: NB_CREDIT("Anti-Air LRM"),
      printedNote: "Fires only at units that use VTOL or WiGE movement and at aerospace units, with -2 to hit; never at a target on the ground (fan-made).",
    },
    items: [
      { id: "anti-air-lrm-5-is", name: "Anti-Air LRM 5", aliases: ["AA LRM 5"], tons: 2, slots: 1, heat: 2, damage: "1/Msl", range: [6, 7, 14, 21], availability: [{ from: 2437 }] },
      { id: "anti-air-lrm-10-is", name: "Anti-Air LRM 10", aliases: ["AA LRM 10"], tons: 5, slots: 2, heat: 4, damage: "1/Msl", range: [6, 7, 14, 21], availability: [{ from: 2437 }] },
      { id: "anti-air-lrm-15-is", name: "Anti-Air LRM 15", aliases: ["AA LRM 15"], tons: 7, slots: 3, heat: 5, damage: "1/Msl", range: [6, 7, 14, 21], availability: [{ from: 2437 }] },
      { id: "anti-air-lrm-20-is", name: "Anti-Air LRM 20", aliases: ["AA LRM 20"], tons: 10, slots: 5, heat: 6, damage: "1/Msl", range: [6, 7, 14, 21], availability: [{ from: 2437 }] },
    ],
  },
  {
    defaults: { kind: "ammunition", techBase: "inner-sphere", rulesLevel: "fan-made", checked: "text", tons: 1, slots: 1, units: ["mech", "industrialmech"], yearsInferred: true, cite: ANTI_AIR_LRM_CITE, credit: NB_CREDIT("Anti-Air LRM") },
    items: [
      { id: "ammo-anti-air-lrm-5-is", name: "Anti-Air LRM 5 Ammo", aliases: ["AA LRM 5 Ammo"], shotsPerTon: 24, availability: [{ from: 2437 }], reloadCostPerTon: 45_000 },
      { id: "ammo-anti-air-lrm-10-is", name: "Anti-Air LRM 10 Ammo", aliases: ["AA LRM 10 Ammo"], shotsPerTon: 12, availability: [{ from: 2437 }], reloadCostPerTon: 45_000 },
      { id: "ammo-anti-air-lrm-15-is", name: "Anti-Air LRM 15 Ammo", aliases: ["AA LRM 15 Ammo"], shotsPerTon: 8, availability: [{ from: 2437 }], reloadCostPerTon: 45_000 },
      { id: "ammo-anti-air-lrm-20-is", name: "Anti-Air LRM 20 Ammo", aliases: ["AA LRM 20 Ammo"], shotsPerTon: 6, availability: [{ from: 2437 }], reloadCostPerTon: 45_000 },
    ],
  },
];

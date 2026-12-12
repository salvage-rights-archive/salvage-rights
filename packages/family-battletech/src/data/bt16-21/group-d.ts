// Slice D of the BattleTechnology issues 16-21 and the Special Editions (see data/battletechnology-16-21.ts): The Early Years ("EY") and The Lost Issues ("LI").
// The Early Years carries a copyright line of 1995 (cited as printed, per the hub); its material was laid out about 1992 (ads for it ran in issues 18 to 20 that year).
// The Lost Issues is copyright 1992. Every design here is original to its book (the book's 0101 reprint pages stay with issue 0101).
import type { EquipmentGroup } from "../../rules/catalog";
import type { MagazineSpec } from "../battletechnology-designs";
import { battletechnologyBook } from "../battletechnology-books";
import { corrected, undetermined } from "../print-correction";

/** The designs of this slice, as the stat blocks print them. */
export const DESIGNS: readonly MagazineSpec[] = [
  // ---- The Early Years (1995) ------------------------------------------------------------------------------------------------------------------------------------------
  {
    // EY p. 62 (text pp. 60-61). The three-headed quad: a Gauss rifle with its rounds in the right torso; an LRM 15 with Artemis IV, a bin of rounds and a large pulse laser in the left torso; a second bin
    // in the head; one jump jet in each leg. Ten double sinks, all in the engine. The page has no picture and no record sheet.
    family: "mech", issue: "EY", page: 62, chassis: "Chimera", model: "CH-1M", configuration: "quad", tons: 75, engine: 300, engineType: "xl", heatSinkType: "double", heatSinks: 10, armorFactor: 224,
    armor: { HD: 9, CT: { front: 32, rear: 11 }, LT: { front: 22, rear: 10 }, RT: { front: 22, rear: 10 }, FLL: 24, FRL: 24, RLL: 30, RRL: 30 },
    mounts: [
      ["gauss-rifle-is", "RT"], ["ammo-gauss-rifle-is", "RT", 2], ["lrm-15-is", "LT"], ["artemis-iv-is", "LT"], ["ammo-lrm-15-is", "LT"], ["ammo-lrm-15-is", "HD"], ["large-pulse-laser-is", "LT"],
      ["jump-jet-is", "FLL"], ["jump-jet-is", "FRL"], ["jump-jet-is", "RLL"], ["jump-jet-is", "RRL"],
    ],
    slips: [
      corrected("the stat block prints 12 points of structure in each front leg (listed as the arms) and 16 in each hind leg; the rules give every leg of a 75-ton four-legged Mech the same structure, 16, which the record carries"),
    ],
  },
  {
    // EY p. 65 (sheet p. 66). The 35-ton Land-Air Mech: no weapons, a rescue pod in each arm, seven jump jets (two in each leg, one in each torso).
    family: "mech", issue: "EY", page: 65, chassis: "Sandman", model: "SND-01", configuration: "lam", tons: 35, engine: 245, heatSinks: 10, armorFactor: 88,
    armor: { HD: 8, CT: { front: 12, rear: 4 }, LT: { front: 8, rear: 4 }, RT: { front: 8, rear: 4 }, LA: 8, RA: 8, LL: 12, RL: 12 },
    mounts: [["rescue-pod-is", "RA"], ["rescue-pod-is", "LA"], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2], ["jump-jet-is", "RT"], ["jump-jet-is", "LT"], ["jump-jet-is", "CT"]],
    slips: [
      "The sheet shows a heat sink in a centre torso slot, but its weights (35.0 tons in all) hold only with all ten sinks in the engine, where a fusion engine carries them free. The record keeps the ten in the engine and leaves that slot empty; the rules do not say which of the two readings the print meant, so it is undetermined.",
      "No FASA-era book printed in or after the book's year builds a Land-Air 'Mech, so the Compendium of 1990, the last FASA-era book that does, offers the design as canon (the owner's ruling of 2026-12-11), and Total Warfare and the Core Rulebook, which build one, offer it at Licensed non-canon. Those two weigh and slot the conversion equipment differently, and their checks report it; the print is kept.",
    ],
  },
  {
    // EY p. 65 (sheet p. 67). The 45-ton Land-Air Mech: a medium laser in the right arm, a small laser in the head, three rescue pods in the left arm, six jump jets (two in each leg and in the centre torso).
    family: "mech", issue: "EY", page: 65, chassis: "Sandman", model: "SND-02", configuration: "lam", tons: 45, engine: 270, heatSinks: 10, armorFactor: 152,
    armor: { HD: 8, CT: { front: 20, rear: 8 }, LT: { front: 14, rear: 8 }, RT: { front: 14, rear: 8 }, LA: 14, RA: 14, LL: 22, RL: 22 },
    mounts: [["medium-laser-is", "RA"], ["small-laser-is", "HD"], ["rescue-pod-is", "LA", 3], ["jump-jet-is", "RL", 2], ["jump-jet-is", "LL", 2], ["jump-jet-is", "CT", 2]],
    slips: [
      "The armament line names a light laser; the weapon table and the sheet both name a small laser, which weighs and takes the same half ton and slot, so the table's is taken. The rules do not say which the print meant, so it is undetermined.",
      "No FASA-era book printed in or after the book's year builds a Land-Air 'Mech, so the Compendium of 1990, the last FASA-era book that does, offers the design as canon (the owner's ruling of 2026-12-11), and Total Warfare and the Core Rulebook, which build one, offer it at Licensed non-canon. Those two weigh and slot the conversion equipment differently, and their checks report it; the print is kept.",
    ],
  },
  {
    // EY p. 70 (sheet p. 71). The ten-ton recon Mech: endo steel, a 100 XL engine with MASC, a medium laser and the MASC in the centre torso.
    family: "mech", issue: "EY", page: 70, chassis: "Wisp", model: "WS-2P", tons: 10, engine: 100, engineType: "xl", structure: "endo-steel", myomer: "masc", heatSinks: 10, armorFactor: 31,
    armor: { HD: 5, CT: { front: 4, rear: 2 }, LT: { front: 2, rear: 2 }, RT: { front: 2, rear: 2 }, LA: 2, RA: 2, LL: 4, RL: 4 },
    mounts: [["medium-laser-is", "CT"], ["masc-is", "CT"]],
    slips: [
      corrected("the sheet leaves the second half of the left torso blank, so the endo steel and extralight engine slots it shows come to 12 and 5 of the 14 and 6 the parts need; the record carries all of them"),
      "A ten-ton design is a very light Mech, Level Three in the 1998 Master Rules, whose check says so; the print is kept.",
    ],
  },
  {
    // EY p. 75 (text p. 74). The hover tank: three medium lasers and two SRM 6 in the turret, two Artemis IV in the body, ferro-fibrous armor, an extralight engine.
    family: "vehicle", issue: "EY", page: 75, chassis: "Sylph", model: "SYH-A5", tons: 35, motive: "hover", cruise: 9, engine: "xl", turret: true,
    armor: { f: 20, l: 25, r: 25, b: 20, t: 20 }, armorTons: 6.5, armorType: "ferro-fibrous", heatSinks: 10,
    mounts: [["medium-laser-is", "t"], ["medium-laser-is", "t"], ["medium-laser-is", "t"], ["srm-6-is", "t"], ["srm-6-is", "t"], ["ammo-srm-6-is", "body", 4], ["artemis-iv-is", "body"], ["artemis-iv-is", "body"]],
    slips: [
      corrected("the record sheet ticks the internal combustion engine box; the stat block, the engine's name and its weight say an extralight fusion engine, which the record carries (a combustion engine has no extralight kind)"),
      corrected("the sheet prints no heat sinks; a fusion engine carries ten free, which the record carries"),
      corrected("the sheet prints an engine rating of 140 with a cruising speed of 9 (97 kph) and a flank of 14, and the rating is right: 9 MP of a 35-ton hover vehicle need 9 x 35 less the hover suspension factor of 175, which is 140, and the record derives it. The sheet weighs that extralight fusion engine at 3.75 tons; the rules give a hover vehicle an engine of at least a fifth of its weight, 7.0 tons, which the record carries"),
      undetermined("with the rules' engine the parts come to over the 35 tons the sheet prints (its own lines add to 34.4). The rules do not say which other part is the slip, so no figure is invented to make up the weight, and the weight check reports it."),
      undetermined("the sheet prints an armor factor of 104 (116) for 6.5 tons of armor: 104 is what 6.5 tons of standard armor hold and 116 what the same tons of ferro-fibrous armor hold, so the pair is the rules' own. Its locations add to 110, six short of the 116. The rules do not say where the six points go, so the printed locations are kept."),
    ],
  },
  {
    // EY p. 76. The same chassis with a Narc beacon and TAG in place of the second SRM 6 and the Artemis.
    family: "vehicle", issue: "EY", page: 76, chassis: "Sylph", model: "SYH-B2", tons: 35, motive: "hover", cruise: 9, engine: "xl", turret: true,
    armor: { f: 20, l: 25, r: 25, b: 20, t: 20 }, armorTons: 6.5, armorType: "ferro-fibrous", heatSinks: 10,
    mounts: [["medium-laser-is", "t"], ["medium-laser-is", "t"], ["medium-laser-is", "t"], ["srm-6-is", "t"], ["ammo-srm-6-is", "body", 2], ["narc-missile-beacon-is", "t"], ["ammo-narc-missile-beacon-is", "body", 2], ["tag-is", "f"]],
    slips: [
      "The record sheet's movement type reads Track while its lift equipment (3.0 tons), the text and the A5 say hover; the rules do not say which is the slip, so it is undetermined and hover is taken.",
      corrected("the record sheet ticks the internal combustion engine box; the stat block, the engine's name and its weight say an extralight fusion engine, which the record carries"),
      corrected("the sheet prints no heat sinks; a fusion engine carries ten free, which the record carries"),
      corrected("the sheet prints an engine rating of 140 with a cruising speed of 9 and a flank of 14, and the rating is right: 9 MP of a 35-ton hover vehicle need 9 x 35 less the hover suspension factor of 175, which is 140, and the record derives it. The sheet weighs that extralight fusion engine at 3.75 tons; the rules give a hover vehicle an engine of at least a fifth of its weight, 7.0 tons, which the record carries"),
      undetermined("with the rules' engine the parts come to over the 35 tons the sheet prints (its own lines add to 33.4). The rules do not say which other part is the slip, so no figure is invented to make up the weight, and the weight check reports it."),
      undetermined("the sheet prints an armor factor of 104 (116) for 6.5 tons of armor: 104 is what 6.5 tons of standard armor hold and 116 what the same tons of ferro-fibrous armor hold, so the pair is the rules' own. Its locations add to 110, six short of the 116. The rules do not say where the six points go, so the printed locations are kept."),
    ],
  },
  {
    // EY p. 78. Avalon Arms Support System, Apocalypse: three LRM 20 in the turret ring, four tons of rounds in the body.
    family: "vehicle", issue: "EY", page: 78, chassis: "Apocalypse", model: "APL-01", tons: 70, motive: "tracked", cruise: 3, engine: "ice", turret: true,
    armor: { f: 20, l: 20, r: 20, b: 20, t: 16 }, armorTons: 6, heatSinks: 0,
    mounts: [["lrm-20-is", "t"], ["lrm-20-is", "t"], ["lrm-20-is", "t"], ["ammo-lrm-20-is", "body", 4]],
    slips: [
      corrected("the record sheet gives the turret 20 points of armor; the stat block's 16 make the 96 points and the 6 tons both print (the sheet's locations add to 100), which the record carries"),
      corrected("the sheet prints a turret ring of 1.5 tons; the rules weigh a turret at a tenth of what it holds, 3.0 tons for the 30 tons of launchers, which the record carries"),
      "With that turret the parts come to 71.5 tons against the 70 the sheet prints, and the weight check reports it. The text calls the mount a variable top mount rather than a turret, so the rules may not apply; they do not say which other part is the slip, so it is undetermined.",
    ],
  },
  {
    // EY p. 79. Ragnarok: ten SRM 6 in the turret ring and four tons of rounds.
    family: "vehicle", issue: "EY", page: 79, chassis: "Ragnarok", model: "RGN-02", tons: 70, motive: "tracked", cruise: 3, engine: "ice", turret: true,
    armor: { f: 20, l: 20, r: 20, b: 20, t: 16 }, armorTons: 6, heatSinks: 0,
    mounts: [...Array.from({ length: 10 }, () => ["srm-6-is", "t"] as const), ["ammo-srm-6-is", "body", 4]],
    slips: [
      corrected("the record sheet names the ten launchers SRM 2-packs and gives the turret no weight; the stat block names SRM 6 packs, and its 30 tons of launchers and 60 rounds in 4 tons (15 a ton) are SRM 6s', which the record carries, with the turret the rules weigh at a tenth of them"),
      corrected("the sheet prints a turret ring of 1.5 tons; the rules weigh a turret at a tenth of what it holds, 3.0 tons for the 30 tons of launchers, which the record carries"),
      "With that turret the parts come to 71.5 tons against the 70 the sheet prints, and the weight check reports it. The text calls the mount a variable top mount rather than a turret, so the rules may not apply; they do not say which other part is the slip, so it is undetermined.",
    ],
  },
  {
    // EY p. 80. Hellfire: eight medium lasers in the turret ring, 24 heat sinks and a power amplifier.
    family: "vehicle", issue: "EY", page: 80, chassis: "Hellfire", model: "HLF-M5", tons: 70, motive: "tracked", cruise: 3, engine: "ice", turret: true,
    armor: { f: 24, l: 24, r: 24, b: 24, t: 24 }, armorTons: 7.5, heatSinks: 24,
    mounts: Array.from({ length: 8 }, () => ["medium-laser-is", "t"] as const),
    slips: [
      corrected("the stat block prints the turret's armor as 124; the sheet says 24, and 24 on each of the five locations makes the 120 points and 7.5 tons both print, which the record carries"),
      "The sheet weighs the power amplifier at 1 ton, a tenth of the lasers' 8 tons taken up to the half ton, as the current books do; the Revised and 1998 Master Rules take it at 0.8, and their weight checks report 0.2 tons unused. The rules do not say which the print meant, so it is undetermined and the print stands.",
    ],
  },
  // ---- The Lost Issues (1992): "The 'Mechs That Never Were", pp. 70-73 ----------------------------------------------------------------------------------------------------
  {
    // LI p. 70. The fire-support Mech: two LRM 15 with a ton of rounds each, four medium lasers and two machine guns (half a ton of rounds), no jump jets.
    family: "mech", issue: "LI", page: 70, chassis: "New Gladiator", model: "", tons: 50, engine: 200, heatSinks: 12, armorFactor: 128,
    armor: { HD: 6, CT: { front: 16, rear: 6 }, LT: { front: 15, rear: 5 }, RT: { front: 15, rear: 5 }, LA: 15, RA: 15, LL: 15, RL: 15 },
    mounts: [
      ["lrm-15-is", "RT"], ["ammo-lrm-15-is", "RT"], ["lrm-15-is", "LT"], ["ammo-lrm-15-is", "LT"], ["medium-laser-is", "RA", 2], ["medium-laser-is", "LA", 2], ["machine-gun-is", "RA"],
      ["machine-gun-is", "LA"], ["ammo-machine-gun-half-is", "LT"],
    ],
    slips: [corrected("the weapon table gives each LRM 15 two slots; the rules give it three, which the record carries (the torso has room for them)")],
  },
  {
    // LI p. 71. Built from scrap: an AC/5 with a ton of rounds, medium lasers (two in the left arm, one facing the rear), an SRM 4 with a ton of rounds, five jump jets whose places the sheet does not give.
    family: "mech", issue: "LI", page: 71, chassis: "Trooper", model: "", tons: 55, engine: 275, heatSinks: 10, armorFactor: 168,
    armor: { HD: 9, CT: { front: 24, rear: 7 }, LT: { front: 20, rear: 6 }, RT: { front: 20, rear: 6 }, LA: 18, RA: 18, LL: 20, RL: 20 },
    mounts: [["ac-5-is", "RA"], ["ammo-ac-5-is", "RT"], ["medium-laser-is", "LA", 2], ["medium-laser-is", "CT", 1, true], ["srm-4-is", "CT"], ["ammo-srm-4-is", "LT"]],
    unplaced: [["jump-jet-is", null, 5]],
    slips: [
      "The sheet gives its five jump jets (the jumping 5) no location, slots or weight; the 2.5 tons of jets the rules weigh are what bring its parts to the 55 tons it prints (without them they add to 52.5). The five stay on the record unplaced, and the slot check reports them; no place is invented.",
    ],
  },
  {
    // LI p. 72. The old Locust-hunter: two medium lasers in the centre torso and two small lasers in each arm.
    family: "mech", issue: "LI", page: 72, chassis: "Cobra", model: "", tons: 20, engine: 140, heatSinks: 10, armorFactor: 64,
    armor: { HD: 6, CT: { front: 7, rear: 5 }, LT: { front: 6, rear: 5 }, RT: { front: 6, rear: 5 }, LA: 5, RA: 5, LL: 7, RL: 7 },
    mounts: [["medium-laser-is", "CT", 2], ["small-laser-is", "RA", 2], ["small-laser-is", "LA", 2]],
    slips: [
      corrected("the heading prints the power plant as a Magna 170; the table, the speeds (7 walking, 11 running, 75.6 and 118.8 kph) and the text's smaller engine all say 140, and the weights add to the 20 tons with it, which the record carries"),
      "The sheet prints each side torso's armor as 6 front and 5 rear, 11 points over 5 structure boxes; the limit of twice the structure is 10. The armor factor of 64 adds up with them and the rules do not say which points are the slip, so it is undetermined and the print is kept (the armor check reports it). The page is original to The Lost Issues of 1992, not a reprint of the 1987 issue, so it was written under the books of its own day, and the Compendium of 1990 (p. 113) already caps a torso's front and rear together, as the Third Edition (p. 43) does.",
    ],
  },
  {
    // LI p. 73. The assault Mech made of scrap: two LRM 10 with a ton of rounds each, a PPC, a large laser, four medium lasers (two facing the rear), three jump jets whose places the sheet does not give.
    family: "mech", issue: "LI", page: 73, chassis: "Lumberer", model: "", tons: 80, engine: 240, heatSinks: 15, armorFactor: 248,
    armor: { HD: 9, CT: { front: 30, rear: 21 }, LT: { front: 22, rear: 16 }, RT: { front: 22, rear: 16 }, LA: 26, RA: 26, LL: 30, RL: 30 },
    mounts: [
      ["lrm-10-is", "RT"], ["ammo-lrm-10-is", "RT"], ["lrm-10-is", "LT"], ["ammo-lrm-10-is", "LT"], ["ppc-is", "RA"], ["large-laser-is", "LA"], ["medium-laser-is", "RT", 1, true],
      ["medium-laser-is", "LT", 1, true], ["medium-laser-is", "CT"], ["medium-laser-is", "LT"],
    ],
    unplaced: [["jump-jet-is", null, 3]],
    slips: [
      "The sheet gives its three jump jets (the jumping 3) no location, slots or weight. They stay on the record unplaced and weigh a ton each at 80 tons, and the slot check reports them; no place is invented.",
      "The sheet's printed masses add to 74 tons of the 80 it prints; with the three tons of jets the record weighs 77, and the weight check reports 3 tons unused (a book that bars a total under the tonnage says so). The rules do not say which part is the slip, so it is undetermined and no figure is invented to fill the tons.",
      "The sheet prints the centre torso's armor as 30 front and 21 rear, 51 points over 25 structure boxes (the limit is 50), and each side torso as 22 and 16, 38 over 17 (the limit is 34). The armor factor of 248 adds up with them and the rules do not say which points are the slip, so it is undetermined and the print is kept (the armor check reports it). The page is original to The Lost Issues of 1992, not a reprint of the 1987 issue, so it was written under the books of its own day, and the Compendium of 1990 (p. 113) already caps a torso's front and rear together, as the Third Edition (p. 43) does.",
    ],
  },
];

/** New catalog rows this slice needs (rows already in the catalog are reused, never repeated). */
export const ROWS: EquipmentGroup[] = [
  // The Sandman's rescue pod (The Early Years p. 65): half a ton and one slot in an arm. The book prints no year; the floor is the masthead's, inferred.
  {
    defaults: { kind: "other", techBase: "inner-sphere", checked: "page", units: ["mech"], yearsInferred: true, cite: { book: battletechnologyBook("EY"), page: 65 } },
    items: [{ id: "rescue-pod-is", name: "Rescue Pod", tons: 0.5, slots: 1, availability: [{ from: 3050 }] }],
  },
];
/** The new rows' listing by the books: [catalog id, printed page, issue id, the issue's year]; a book printed in or after the year lists the row. */
export const ITEMS: readonly (readonly [id: string, page: number, issue: string, year: number])[] = [["rescue-pod-is", 65, "EY", 1995]];

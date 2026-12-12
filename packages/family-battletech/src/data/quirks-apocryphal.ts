// Apocryphal quirks: published under licence in BattleTechnology magazine and never part of the rules. Every effect is in our own
// words. Two sources: "Medium BattleMechs: The Quirks in the Machine" and the CH-1M Chimera's special rules (The Early Years,
// pp. 56-61), and the lecture "Targeting and Tracking Systems: Strengths and Weaknesses" (The Lost Issues, pp. 60-68). A design
// quirk names the models it was written for; one that rests on a piece of hardware also names it, so a variant without it is told.
// A targeting system's quirk belongs to the system, so any unit that mounts it may take it. They score no points and no unit file
// holds them.
import type { Apocryphal, QuirkNeed, QuirkRow } from "./quirks";

const EARLY = "BattleTechnology, The Early Years";
const LOST = "BattleTechnology, The Lost Issues";

type Design = NonNullable<Apocryphal["designs"]>[number];
const D = {
  locust: { chassis: "Locust", model: "LCT-1V" },
  wasp: { chassis: "Wasp", model: "WSP-1A" },
  stinger: { chassis: "Stinger", model: "STG-3R" },
  commando: { chassis: "Commando", model: "COM-2D" },
  javelin: { chassis: "Javelin", model: "JVN-10N" },
  spider: { chassis: "Spider", model: "SDR-5V" },
  urbanmech: { chassis: "UrbanMech", model: "UM-R60" },
  firestarter: { chassis: "Firestarter", model: "FS9-H" },
  jenner: { chassis: "Jenner", model: "JR7-D" },
  ostscout: { chassis: "Ostscout", model: "OTT-7J" },
  panther: { chassis: "Panther", model: "PNT-9R" },
  assassin: { chassis: "Assassin", model: "ASN-21" },
  cicada: { chassis: "Cicada", model: "CDA-2A" },
  clint: { chassis: "Clint", model: "CLNT-2-3T" },
  hermes: { chassis: "Hermes II", model: "HER-2S" },
  vulcan: { chassis: "Vulcan", model: "VL-2T" },
  whitworth: { chassis: "Whitworth", model: "WTH-1" },
  blackjack: { chassis: "Blackjack", model: "BJ-1" },
  hatchetman: { chassis: "Hatchetman", model: "HCT-3F" },
  phoenixhawk: { chassis: "Phoenix Hawk", model: "PXH-1" },
  vindicator: { chassis: "Vindicator", model: "VND-1R" },
  centurion: { chassis: "Centurion", model: "CN9-A" },
  chimera: { chassis: "Chimera", model: "CH-1M" },
} satisfies Record<string, Design>;

const row = (id: string, name: string, kind: QuirkRow["kind"], book: string, page: number, effect: string, apocryphal: Apocryphal): QuirkRow => ({ id: `apo_${id}`, name, kind, scope: "unit", points: {}, units: ["mech"], cite: { book, page }, effect, noFile: true, apocryphal });
const good = (id: string, name: string, page: number, designs: Design[], effect: string, needs?: QuirkNeed) => row(id, name, "positive", EARLY, page, effect, { designs, ...(needs ? { needs } : {}) });
const bad = (id: string, name: string, page: number, designs: Design[], effect: string, needs?: QuirkNeed) => row(id, name, "negative", EARLY, page, effect, { designs, ...(needs ? { needs } : {}) });
// A targeting system is equipment: any kind of unit that carries it has the quirk.
const system = (id: string, name: string, kind: QuirkRow["kind"], page: number, effect: string, carriedBy?: string): QuirkRow => ({ ...row(`tts_${id}`, `Targeting system: ${name}`, kind, LOST, page, effect, { equipment: true, ...(carriedBy ? { carriedBy } : {}) }), units: ["mech", "industrialmech", "vehicle", "fixed-wing", "airship"] });

const ARM_WEAPONS: QuirkNeed = { text: "a weapon in an arm", weapon: "", in: ["LA", "RA"] };
const JUMP_JETS: QuirkNeed = { text: "jump jets", jump: true };

export const APOCRYPHAL: QuirkRow[] = [
  good("rear_swivel_arms", "Rear-Swivelling Arms", 56, [D.locust], "Weapons in the arms can swing round to fire to the rear.", ARM_WEAPONS),
  good("squat", "Squatting Legs", 56, [D.locust], "Can squat from two levels high to one, so a level 1 hill hides it fully; going down or getting up costs 1 MP."),
  bad("sharp_torso", "Triangular Torso", 56, [D.locust, D.jenner, D.cicada], "+4 to hit with its punches, and the damage it takes from its own charge is placed on the Punch table."),
  bad("leg_launcher", "Leg-Mounted Launcher", 57, [D.wasp], "The leg-mounted SRM cannot fire over a level 1 obstruction that is within 2 hexes.", { text: "an SRM launcher in a leg", weapon: "(^|-)srm-", in: ["LL", "RL"] }),
  bad("long_haul_cockpit", "Tiring Cockpit", 57, [D.stinger, D.assassin], "After six hours in the cockpit, +1 to all the pilot's rolls until an hour's rest outside. Printed on p. 57 for the Stinger and on p. 58 for the Assassin."),
  bad("rebuilt_cockpit", "Restructured Cockpit", 58, [D.assassin], "A cockpit restructured to cure the tiring one brings maintenance trouble, and ejection rolls are at +2."),
  good("small_signature", "Small Sensor Profile", 57, [D.commando], "Harder to spot from the air and better at reconnaissance in a campaign; the gamemaster sets the modifiers."),
  bad("top_heavy_racks", "Top-Heavy Racks", 57, [D.javelin], "+1 to piloting rolls when running through woods, rough ground or rubble.", { text: "two SRM launchers", weapon: "(^|-)srm-", count: 2 }),
  good("rugged_build", "Rugged Build", 57, [D.spider], "-1 to repair rolls, and monthly upkeep of 12 support points instead of 15."),
  good("pivot_jets_dodge", "Pivoting Jets: Evasive", 57, [D.spider], "+2 instead of +1 to hit it when it has jumped.", JUMP_JETS),
  good("pivot_jets_turn", "Pivoting Jets: Course Change", 57, [D.spider], "May change course in mid-jump; the straight-line rule for jumping does not apply.", JUMP_JETS),
  good("low_cover", "Squat Behind Cover", 57, [D.urbanmech], "Behind level 1 cover it is +4 to hit in all, instead of +3."),
  bad("exposed_head", "Head Within Reach", 57, [D.urbanmech], "A left arm hit on the Punch table also hits the head."),
  good("hot_flamer", "Fusion-Fed Flamer", 57, [D.firestarter], "The flamer burns hotter than standard ones but does not cling as Inferno fuel does. The article gives no figures.", { text: "a flamer", weapon: "flamer" }),
  good("long_sensors", "Long-Range Sensors", 58, [D.ostscout], "Finds any active vehicle at long range and a shielded one on 8+ within 13 hexes; a Guardian ECM shows as a blank spot, and a Beagle probe within 6 km is found."),
  bad("sensor_flood", "Flood of Sensor Data", 58, [D.ostscout], "On a sensor sweep a contact can go unnoticed: 7+ to notice one and 11+ for a shielded one, easier by 1 each turn."),
  bad("pinched_cooling", "Pinched PPC Cooling", 58, [D.panther], "After a right arm punch, on 8+ the PPC's cooling is pinched: it makes 13 heat until a field workshop or better repairs it.", { text: "a PPC in the right arm", weapon: "(^|-)ppc-", in: ["RA"] }),
  bad("jamming_srm", "Jam-Prone SRM", 58, [D.assassin], "Before play, 10+ on 2D6 makes the SRM prone to jam: after the first left torso hit, and on each later hit there or firing, 7+ jams it for the game.", { text: "an SRM launcher in the left torso", weapon: "(^|-)srm-", in: ["LT"] }),
  bad("old_sinks", "Temperamental Heat Sinks", 58, [D.cicada], "With the original heat sinks, 10+ on 2D6 before play means only 6 heat is shed after the first turn it fires all its weapons."),
  bad("odd_sized_parts", "Odd-Sized Parts", 58, [D.clint], "Monthly upkeep of 29 support points, or 69 for a salvaged one."),
  good("ear_radio", "E.A.R. Radio", 58, [D.hermes], "Gets through ordinary jamming on 6+ and a Guardian ECM on 9+; on 7+ its signal goes unnoticed by sensors, and on 11+ even by a Beagle probe."),
  bad("handless_punch", "Handless Arms", 58, [D.vulcan], "+1 to hit with punches for want of hands.", { text: "an arm without a hand", noHands: true }),
  good("slim_torso", "Slim Torso", 58, [D.vulcan], "+1 to hit it beyond 6 hexes, and -1 on the missile hits roll against it."),
  bad("fragile_legs", "Fragile Legs", 58, [D.whitworth], "+2 on rolls for critical hits to the legs."),
  bad("hard_landing", "Hard Landing", 58, [D.whitworth], "Takes 5 more points of damage itself when it makes a death from above."),
  bad("bulky_arm_guns", "Bulky Arm Weapons", 58, [D.blackjack], "+2 to hit with punches instead of +1.", ARM_WEAPONS),
  good("swivel_conversion", "Swivel Conversion", 58, [D.blackjack], "With the lower arm actuators removed the arms can fire to the rear, at +3 to punch and with only one target a turn.", ARM_WEAPONS),
  bad("exposed_shoulders", "Exposed Shoulders", 58, [D.blackjack], "Take 1 from the die when rolling a critical hit on an arm."),
  good("air_tactical", "Air Tactical Programs", 58, [D.hatchetman], "Against an aerospace fighter, either -1 to hit with the AC/10 (or main weapon), or the fighter is +1 to hit it."),
  good("battlecom_radio", "BattleCom Radio", 59, [D.phoenixhawk], "Gets through ordinary jamming on 7+ and a Guardian ECM on 9+."),
  good("pushed_jump", "Pushed Jump", 59, [D.phoenixhawk], "With a piloting roll at +3 it jumps 8 hexes instead of 6, making 9 heat.", JUMP_JETS),
  good("cooling_sleeve", "PPC Cooling Sleeve", 59, [D.vindicator], "Kneeling by water, or standing in depth 1, for a turn without firing the PPC sheds 4 more heat.", { text: "a PPC", weapon: "(^|-)ppc-" }),
  good("tough_rack", "Tough LRM Rack", 59, [D.vindicator], "The LRM rack keeps working after one critical hit and is knocked out by the second.", { text: "an LRM launcher", weapon: "(^|-)lrm-" }),
  bad("head_laser_bulk", "Crowded Head", 59, [D.vindicator], "+2 to ejection rolls for the laser equipment in the head.", { text: "a medium laser in the head", weapon: "medium-(pulse-)?laser", in: ["HD"] }),
  // The magazine's sentence stops after "6 points of damage"; a 50-ton punch is 5, so 6 is read as one more than usual.
  bad("autocannon_punch", "Autocannon Punch", 59, [D.centurion], "A right arm punch is +1 to hit (+3 with an AC/20) and does 6 damage, one more than a 50-ton punch. The printed entry breaks off there.", { text: "an autocannon in the right arm", weapon: "(^|-)ac-\\d", in: ["RA"] }),
  good("squash", "Squash Attack", 61, [D.chimera], "Can drive its torso down to the ground to crush infantry under it, without going prone."),
  good("bronco_kick", "Bronco Kick", 61, [D.chimera], "Braced on its front legs it can kick into the hex behind, using the full-body hit table."),

  system("allet_t11", "Allet-T11", "positive", 61, "Anti-missile targeting built in.", "Grasshopper"),
  system("corean_calcmaster", "Corean Calcmaster", "positive", 61, "Aerospace targeting built in."),
  system("dlk_phased_array", "DLK Phased Array", "positive", 61, "-1 to hit; anti-missile targeting built in."),
  system("dynatec_150a", "Dynatec 150A", "positive", 61, "Anti-missile targeting built in."),
  system("dalban_hirez_ii", "Dalban HiRez-II", "positive", 61, "Anti-missile targeting built in."),
  // The table prints "+2" with two targeting modules among its built-in parts; read as a bonus of 2.
  system("faust_shinji", "Faust/Shinji AT/TS", "positive", 61, "-2 to hit with energy weapons only."),
  system("garret_d2j", "Garret D2j", "positive", 61, "Aerospace targeting built in, with -1 to hit when used against aerospace targets.", "Rifleman, JagerMech, Whitworth"),
  system("garret_grndtrk_9", "Garret GRNDTRK 9", "positive", 61, "-1 to hit, and every weapon's ranges reach 5 hexes farther.", "Scorpion"),
  system("kbc_starsight", "KBC Starsight", "positive", 61, "Warns of incoming missiles and ranks targets without a battle computer."),
  system("radcom_txx", "Radcom TXX", "positive", 62, "Anti-missile targeting built in.", "Wasp"),
  system("ranger_laf_2a", "Ranger LAF-2A", "positive", 62, "-1 to hit with all its fire."),
  system("skyhunter_iv", "Skyhunter IV", "positive", 62, "A Beagle active probe built in."),
  system("sloane_220", "Sloane 220 Lockover", "positive", 62, "-2 to hit with working sensors and an unhurt pilot; battle computer, aerospace targeting, fire support, volley fire and a spare set of modules. Fitting it to another unit is at +6, and failing by more than 2 loses the bonus.", "Clint"),
  system("spar_3c", "Spar 3C Tightband", "positive", 62, "-1 to hit; a complete battle computer built in.", "Stalker"),
  system("standus_20", "Standus 20", "negative", 62, "Each turn, on 4+, it shows targets, identifications or missile warnings that are not there. Nothing corrects it."),
  system("sync_tracker", "Sync Tracker (39-42071)", "negative", 62, "+1 to all weapon fire, though anti-missile targeting is built in. A line of sight range finder in its place removes the +1 but raises upkeep to 17 support points and breaks down more.", "Valkyrie"),
  system("targo_7", "Targo 7/Vid Cam 17", "positive", 62, "Every weapon's ranges reach 5 hexes farther."),
  system("tek_tru_trak", "Tek Tru-Trak", "positive", 62, "-2 to hit, from the system itself, as The Lost Issues prints it (p. 62). The Early Years (p. 59) prints a smaller bonus for this system; the larger is kept.", "Phoenix Hawk"),
  system("tharhes_ares_80", "TharHes Ares-80", "positive", 62, "Aerospace and anti-missile targeting built in."),
  system("tharhes_star_shark", "TharHes Star Shark", "positive", 62, "Takes three targets at the modifier for one.", "Commando"),
  system("trss_2l3", "TRSS.2L3", "positive", 62, "Scans out to several kilometres.", "Ostscout, Ostsol"),
  system("wasat_type_5", "Wasat Aggressor Type 5", "positive", 62, "Aerospace targeting, with a battle computer that works against aircraft only.", "Orion"),
];

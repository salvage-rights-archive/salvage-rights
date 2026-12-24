// The item numbers Heavy Metal Aero (.hma) writes for weapons and equipment, with our own name for each. The program shares its numbers for the items a 'Mech can
// carry with Heavy Metal Pro (51 to 291; MegaMek's old loader for .hmp files, HmpFile.java, lists the same ones) and has its own for capital weapons (221 to 320).
// Only a number that was proven is here: by the stat block an old armory page prints for the file, or by MegaMek's list together with the weights of the designs
// that carry it. A number that is missing is reported to the player as unknown and is never guessed. codes.ts holds the numbers proven for 'Mechs.
import type { Tech } from "./mech";

export interface HmaItem {
  name: string;
  tech: Tech;
}
type Names = Readonly<Record<number, string>>;

const INNER_SPHERE: Names = {
  51: "ER Large Laser",
  52: "ER PPC",
  53: "Flamer",
  55: "Large Laser",
  56: "Medium Laser",
  57: "Small Laser",
  58: "PPC",
  59: "Large Pulse Laser",
  60: "Medium Pulse Laser",
  61: "Small Pulse Laser",
  63: "Autocannon/5",
  64: "Autocannon/10",
  65: "Autocannon/20",
  66: "Anti-Missile System",
  70: "Light Gauss Rifle",
  71: "Gauss Rifle",
  72: "Large X-Pulse Laser",
  73: "Medium X-Pulse Laser",
  75: "LB 2-X AC",
  77: "LB 10-X AC",
  78: "LB 20-X AC",
  79: "Machine Gun",
  85: "Ultra AC/5",
  86: "Ultra AC/10",
  87: "Ultra AC/20",
  90: "ER Medium Laser",
  97: "LRM 10",
  98: "LRM 15",
  99: "LRM 20",
  102: "Improved Narc Launcher",
  103: "SRM 2",
  105: "SRM 6",
  106: "Streak SRM 2",
  108: "Streak SRM 6",
  112: "Thunderbolt 20",
  114: "Angel ECM",
  115: "Beagle Active Probe",
  120: "Guardian ECM Suite",
  134: "Long Tom Artillery",
  140: "MRM 40",
  290: "Rotary AC/5",
  291: "Heavy Gauss Rifle",
};

const CLAN: Names = {
  51: "ER Large Laser",
  52: "ER Medium Laser",
  54: "ER PPC",
  59: "Laser Anti-Missile System",
  60: "Large Pulse Laser",
  61: "Medium Pulse Laser",
  65: "Gauss Rifle",
  66: "LB 2-X AC",
  73: "Ultra AC/10",
  74: "Ultra AC/20",
  77: "LRM 15",
  78: "LRM 20",
  84: "Streak SRM 6",
  128: "Heavy Large Laser",
  129: "Heavy Medium Laser",
};

/** Capital weapons keep one number whatever the tech base. */
const CAPITAL: Names = {
  221: "Killer Whale",
  222: "White Shark",
  223: "Barracuda",
  224: "Kraken-T",
  225: "Killer Whale-T",
  227: "Barracuda-T",
  228: "AR-10 Launcher",
  247: "NL35",
  248: "NL45",
  249: "NL55",
  250: "Screen Launcher",
  306: "Light N-PPC",
  307: "Medium N-PPC",
  308: "Heavy N-PPC",
  309: "NAC/10",
  310: "NAC/20",
  311: "NAC/25",
  312: "NAC/30",
  313: "NAC/35",
  314: "NAC/40",
  315: "Light N-Gauss",
  316: "Medium N-Gauss",
  317: "Heavy N-Gauss",
};
/** So does the ATM 12, which only the Clans build. */
const ATM_12 = 255;

/** The missiles of an AR-10 launcher are entries of their own: the count is the missiles, not launchers. */
export const HMA_MISSILES: Names = { 318: "AR10 Killer Whale Ammo", 319: "AR10 White Shark Ammo", 320: "AR10 Barracuda Ammo" };

/** Added to a Clan item's number on an Inner Sphere craft with mixed tech, as in the 'Mech files. */
const CLAN_ON_MIXED = 116;
/** The first number of the items the designer made up; the file holds their names and weights. */
export const HMA_CUSTOM = 0x213;

/** The item a number stands for on a craft of the given tech base. */
export function hmaItem(code: number, base: Tech, mixed: boolean): HmaItem | undefined {
  const shared = CAPITAL[code] ?? HMA_MISSILES[code];
  if (shared) return { name: shared, tech: base };
  if (code === ATM_12) return { name: "ATM 12", tech: "clan" };
  // We found no file of a Clan craft that carries Inner Sphere items, so on one a number that is not a Clan item's stays unknown.
  const own = (base === "clan" ? CLAN : INNER_SPHERE)[code];
  if (own) return { name: own, tech: base };
  const other = mixed && base !== "clan" ? CLAN[code - CLAN_ON_MIXED] : undefined;
  return other ? { name: other, tech: "clan" } : undefined;
}

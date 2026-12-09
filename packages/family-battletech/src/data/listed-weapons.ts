// Which of the listed platoon types (data/master-rules-units.ts) each infantry weapon counts as, for a platoon read from a MegaMek file. The books that list
// platoons name only rifle, machine gun, flamer, laser, SRM and (Level Three) LRM platoons; every other weapon is counted as the nearest of those. The
// owner ruled (2026-12-09) that every weapon gets a type. The sorting is our reading, not a printed rule.
//
// What was compared: each weapon's damage a trooper, range and class as the catalog holds them (data/equipment/other.ts, from the infantry weapon tables,
// TechManual pp. 349-352, and for the rows cited there to them, A Time of War p. 275, its Companion p. 195 and Handbook: House Liao p. 147), against what
// the listed types deal and reach (Master Rules, Revised: platoon table p. 61, damage and range tables p. 62; LRMs, Maximum Tech, Revised p. 40).
// A rifle platoon deals the least and reaches 2 hexes; machine gun and flamer platoons deal more, reaching 3 and 2; laser and SRM platoons deal the most,
// reaching 3 and 6.
//   rifle: what one soldier carries to shoot or strike with (rifles, submachine guns, pistols, shotguns, needlers, gyrojets, rifle-sized Gauss weapons,
//          hand grenades, blades, bows, clubs, whips, stunners) and the single-shot light AA weapon. Laser pistols are here, not under laser: they deal
//          no more than a rifle.
//   machine gun: crewed weapons that spray or burst to about 3 hexes (machine guns, autocannons, grenade launchers, the light mortar).
//   flamer: weapons that burn (flamers, the flamer pistol, the incendiary Firedrake needler).
//   laser: other energy weapons carried as rifles or support weapons (lasers, particle cannons, PPCs, the plasma rifle).
//   SRM: missiles and heavy long-reaching shells (SRMs, MRMs, rocket and wire-guided launchers, recoilless rifles, support Gauss weapons, the AA weapon,
//        the heavy mortar).
import type { PlatoonEntry } from "./master-rules-units";

export type ListedArm = PlatoonEntry["weapon"];

/** In order: the first row whose pattern fits a weapon's id (without "inf-" and the tech base) decides. `own`: the weapon is the listed type itself, not a stand-in for it. */
const LISTED_WEAPONS: { weapons: RegExp; arm: ListedArm; own?: true }[] = [
  // The listed weapons themselves.
  { weapons: /^(auto-rifle|rifle-(?!radium))/, arm: "rifle", own: true },
  { weapons: /^machine-gun-/, arm: "machine-gun", own: true },
  { weapons: /^flamer-/, arm: "flamer", own: true },
  { weapons: /^((pulse-)?laser-rifle|support-(pulse-)?laser)/, arm: "laser", own: true },
  { weapons: /^srm-/, arm: "srm", own: true },
  { weapons: /^lrm-/, arm: "lrm", own: true },
  // The others, by the nearest listed type.
  { weapons: /^(pistol-flamer|needler-support-firedrake)/, arm: "flamer" },
  { weapons: /^(rifle-radium|laser-hellbore|particle-cannon|support-ppc|plasma-rifle|pulse-laser-dragonsbane)/, arm: "laser" },
  { weapons: /^(mrm-|wire-guided|rocket-launcher|recoilless-rifle|mortar-heavy|aa-weapon-mk-2|gauss-cannon|gauss-rifle-(gungnir|light|magshot|tsunami))/, arm: "srm" },
  { weapons: /^(autocannon|mortar-light|grenade-launcher(?!-compact))/, arm: "machine-gun" },
  { weapons: /^(gauss|gyrojet|gyroslug|elephant-gun|submachine-gun|smg-|machine-pistol|auto-pistol|revolver|pistol|laser-pistol|pulse-laser-pistol|auto-shotgun|shotgun|needler|grenade|aa-weapon-mk-1)/, arm: "rifle" },
  { weapons: /^(blade|bow|crossbow|club|staff|stunstick|whip|nunchaku)/, arm: "rifle" },
  { weapons: /^(sonic-stunner|ceres-arms-crowdbuster|tranq-gun|dart-gun|paint-gun|gel-gun|flare-pistol)/, arm: "rifle" },
];

/** The listed type an infantry weapon's row counts as, and whether it is that type itself; undefined for a row that is no infantry weapon we sort. */
export function listedArmOf(id: string | null): { arm: ListedArm; own: boolean } | undefined {
  if (id === null || !id.startsWith("inf-")) return undefined;
  const stem = id.slice(4).replace(/-(is|clan)$/, "");
  const row = LISTED_WEAPONS.find((each) => each.weapons.test(stem));
  return row && { arm: row.arm, own: row.own === true };
}

// The tables each book prints for the Land-Air 'Mech, read on the page images: the Manual (pp. 74-75), the Compendium (pp. 104-105) and Interstellar Operations:
// Alternate Eras (pp. 100-106). Cells are the book's figures and labels; the words around them are our own. A table the older books do not print is listed in
// `notPrinted` for that book, so the page says so rather than leaving it out.
import type { EditionLamTable } from "./master-rules";

const SAME = (text: string): string[] => [text, text, text];

/** The Manual's tables (pp. 74-75). */
export const MANUAL_LAM_TABLES: EditionLamTable[] = [
  {
    title: "Conversion Restriction Table",
    page: 74,
    head: ["Conversion", "Movement while converting", "Combat while converting"],
    rows: [
      ["BattleMech to AirMech, and AirMech to BattleMech", "1/2 normal movement", "+3 To-Hit modifier"],
      ["AirMech to Fighter, and Fighter to AirMech", "Normal AirMech movement", "Not allowed"],
    ],
  },
  {
    title: "Critical Hit Conversion Limitation Table",
    page: 74,
    head: ["Critical hit", "Conversion disallowed"],
    rows: [
      ["Gyro", "BattleMech to AirMech and AirMech to BattleMech"],
      ["Shoulder", "AirMech to Fighter"],
      ["Upper Arm Actuator", "AirMech to Fighter"],
      ["Hip", "BattleMech to AirMech and AirMech to BattleMech"],
      ["Upper Leg Actuator", "No conversions allowed"],
      ["Lower Leg Actuator", "No conversions allowed"],
    ],
  },
  {
    title: "Damage Locations (fighter mode)",
    page: 75,
    head: ["Fighter location", "LAM BattleMech location"],
    rows: [
      ["Cockpit", "Head"],
      ["Nose", "Arms"],
      ["Wings", "Side Torso"],
      ["Fuselage", "Center Torso"],
      ["Engine", "Legs"],
    ],
    notes: ["Arm weapons become wing weapons, leg weapons fire aft and torso weapons fire forward (p. 75)."],
  },
];

/** What the Manual does not print for a Land-Air 'Mech. */
export const MANUAL_LAM_NOT_PRINTED: string[] = [
  "A critical hit table by mode: only the conversion limits above",
  "A fighter hit location table or firing arc table: only the damage locations above and the arc sentence",
  "Bomb bays and bomb ordnance: a LAM may not carry bombs",
  "A second set of pilot skills",
  "Extra record sheet boxes beyond the 'Mech record sheet",
];

/** The Compendium's tables (pp. 104-105). */
export const COMPENDIUM_LAM_TABLES: EditionLamTable[] = [
  {
    title: "Restrictions While Converting",
    page: 104,
    head: ["Conversion type", "Movement restriction", "Combat restriction"],
    rows: [
      ["BattleMech to AirMech", "1/2 normal BattleMech movement", "+3 To-Hit modifier"],
      ["AirMech to BattleMech", "1/2 normal AirMech movement", "+3 To-Hit modifier"],
      ["AirMech to Fighter", "Normal AirMech movement", "Not allowed"],
      ["Fighter to AirMech", "Normal Fighter movement", "Not allowed"],
    ],
  },
  {
    title: "Critical Hit Conversion Restrictions",
    page: 104,
    head: ["Critical hit", "Conversion disallowed"],
    rows: [
      ["Gyro or Hip", "BattleMech to AirMech; AirMech to BattleMech"],
      ["Shoulder or Upper Arm Actuator", "AirMech to Fighter"],
      ["Upper or Lower Leg Actuator", "No conversions allowed"],
    ],
  },
  {
    title: "Damage Locations (fighter mode)",
    page: 105,
    head: ["Fighter location", "BattleMech location"],
    rows: [
      ["Cockpit", "Head"],
      ["Nose", "Arms"],
      ["Wings", "Side Torsos"],
      ["Fuselage", "Center Torso"],
      ["Engine", "Legs"],
    ],
    notes: ["Arm weapons become wing weapons, leg weapons fire to the rear and torso weapons fire forward (p. 105)."],
  },
];

export const COMPENDIUM_LAM_NOT_PRINTED: string[] = MANUAL_LAM_NOT_PRINTED.filter((line) => !line.startsWith("A critical hit table")).concat(
  "A critical hit table by mode: only the conversion restrictions above",
);

/** Interstellar Operations: Alternate Eras' tables (pp. 100-106). */
export const IO_AE_LAM_TABLES: EditionLamTable[] = [
  {
    title: "LAM Skill Table",
    page: 100,
    head: ["Configuration and movement mode", "Piloting", "Gunnery"],
    rows: [
      ["Aerospace Fighter", "Aerospace", "Aerospace"],
      ["AirMech Expending BattleMech MP", "BattleMech", "BattleMech"],
      ["AirMech Expending AirMech MP", "Aerospace", "BattleMech"],
      ["BattleMech", "BattleMech", "BattleMech"],
    ],
    notes: ["A converting LAM uses the skills of the configuration it started the turn in (p. 100)."],
  },
  {
    title: "LAM Critical Hit Table",
    page: 104,
    head: ["Critical hit", "BattleMech Mode", "AirMech Mode", "Fighter Mode"],
    rows: [
      ["Avionics, first hit", ...["No Effect", "+1 Piloting Modifier", "+1 Piloting Modifier"]],
      ["Avionics, second hit", ...["No Effect", "+2 Piloting Modifier", "+2 Piloting Modifier"]],
      ["Avionics, third hit", ...["No Effect", "+5 Piloting Modifier", "+5 Piloting Modifier"]],
      ["Cockpit", ...SAME("Pilot Killed")],
      ["Engine, first hit", ...["+5 Heat per turn", "+5 Heat per turn", "+2 Heat per turn"]],
      ["Engine, second hit", ...["+10 Heat per turn", "+10 Heat per turn", "+4 Heat per turn"]],
      ["Engine, third hit", ...SAME("Engine Destroyed (††)")],
      ["Jump Jets", ...["-1 Jump MP (each hit)", "-1 AirMech Cruise MP* (each hit)", "-1 Safe Thrust* (each hit)"]],
      ["Landing Gear, first hit", ...["No Effect", "No Effect", "+1 Piloting to Land"]],
      ["Landing Gear, second hit", ...["No Effect", "No Effect", "+2 Piloting to Land"]],
      ["Landing Gear, third hit", ...["No Effect", "No Effect", "+5 Piloting to Land"]],
      ["Gyro, first hit", ...SAME("+3 Piloting Modifier")],
      ["Gyro, second hit", ...["Gyro Destroyed (‡)", "Gyro Destroyed (‡)", "+6 Piloting Modifier"]],
      ["Sensors, first hit", ...SAME("+2 To-Hit")],
      ["Sensors, second hit", ...SAME("Weapon attacks impossible, regardless of current movement mode")],
      ["Shoulder", ...SAME("+4 To-Hit (†)")],
      ["Upper Arm", ...SAME("+1 To-Hit (†)")],
      ["Lower Arm", ...SAME("+1 To-Hit (†)")],
      ["Hand", ...["+1 to Punch", "+1 to Punch", "No Effect"]],
      ["Hip", ...["Half Walk MP* and +2 Piloting Modifier", "+2 Piloting to Land", "No Effect"]],
      ["Upper Leg", ...["-1 Walk MP** and +1 Piloting Modifier", "+1 Piloting to Land", "No Effect"]],
      ["Lower Leg", ...["-1 Walk MP* and +1 Piloting Modifier", "+1 Piloting to Land", "No Effect"]],
      ["Foot", ...["-1 Walk MP* and +1 Piloting Modifier", "+1 Piloting to Land", "No Effect"]],
      ["Other Equipment", ...SAME("Per normal rules")],
    ],
    notes: [
      "* Recalculate AirMech Flank and Maximum Thrust MPs normally (x 1.5), always rounding up.",
      "** Recalculate Run MP normally (x 1.5), always rounding up.",
      "† Affects weapons in that arm only.",
      "†† The third engine hit destroys the engine and the LAM shuts down, which may mean a no-thrust landing attempt (p. 86, TW).",
      "‡ In BattleMech and AirMech Modes the LAM automatically falls and may not stand.",
      "Gyro: the first critical hit to the gyro disables the LAM's ability to convert between modes, whatever the movement mode. With a heavy-duty gyro the first hit is a +1 Piloting modifier instead and conversion still works; the loss of conversion comes with the second hit, and a third hit destroys the gyro.",
      "Actuators: a critical hit to any arm actuator other than the hand disables the ability to convert to or from Fighter mode. A critical hit to any leg actuator other than the foot disables the ability to convert to or from Fighter mode.",
      "Critical hits follow the BattleMech rules, not the aerospace ones, including a check whenever a location's internal structure is damaged (p. 104).",
    ],
  },
  {
    title: "LAM Bomb Bay Ordnance Table",
    page: 105,
    head: ["Bomb type", "What it provides"],
    rows: [
      ["Air-to-Air Arrow", "20-point air-to-air missile (p. 169, TO:AUE)"],
      ["Anti-Ship Missile", "30-point anti-ship missile (p. 170, TO:AUE)"],
      ["Anti-ship EW Missile", "Capital-scale electronic-warfare missile (p. 170, TO:AUE)"],
      ["Arrow IV Missile", "20-point air-to-ground missile, homing or unguided (pp. 170-171, TO:AUE)"],
      ["Cluster", "5-point-per-hex air-to-ground cluster bomb (pp. 249-250, TW)"],
      ["Fuel", "Provides 40 additional fuel points"],
      ["High Explosive", "10-point standard air-to-ground bomb (pp. 249-250, TW)"],
      ["Inferno", "Incendiary air-to-ground bomb, generates 10 heat or damage (p. 171, TO:AUE)"],
      ["Laser Guided", "10-point TAG-guidable air-to-ground bomb (pp. 249-250, TW)"],
      ["Light Air-to-Air Missile", "6-point air-to-air missile (p. 171, TO:AUE)"],
      ["Rocket Launcher", "Provides single-shot Rocket Launcher 10 to unit"],
      ["TAG", "Provides TAG weapon to unit (p. 250, TW)"],
      ["Thunder", "Delivers 20-point standard minefield to target area (p. 172, TO:AUE)"],
      ["Thunder Active", "Delivers 20-point active minefield to target area (p. 172, TO:AUE)"],
      ["Thunder Vibrabomb", "Delivers 20-point vibrabomb minefield to target area (p. 172, TO:AUE)"],
      ["Torpedo", "10-point air-to-water bomb (p. 172, TO:AUE)"],
    ],
    notes: ["The LAM Construction page cites this table as p. 106; it is printed on p. 105."],
  },
  {
    title: "LAM Bomb Bay Critical Hit Table",
    page: 105,
    head: ["Bomb type", "Critical hit effect"],
    rows: [
      ["Air-to-Air Arrow", "Explodes for 20 points of damage"],
      ["Anti-Ship Missile", "Explodes for 30 points of damage"],
      ["Anti-ship EW Missile", "Explodes for 5 points of damage"],
      ["Arrow IV Missile", "Explodes for 20 points of damage"],
      ["Cluster", "Explodes for 5 points of damage"],
      ["Fuel", "Explodes on 2D6 roll 10+; 1 point of damage per point of fuel remaining"],
      ["High Explosive", "Explodes for 10 points of damage"],
      ["Inferno", "LAM adds 10 heat points in the current turn"],
      ["Laser Guided", "Explodes for 10 points of damage"],
      ["Light Air-to-Air Missile", "Explodes for 6 points of damage"],
      ["Rocket Launcher", "Explodes for 10 points of damage"],
      ["TAG", "Destroys TAG"],
      ["Thunder", "Explodes for 20 points of damage"],
      ["Thunder Active", "Explodes for 20 points of damage"],
      ["Thunder Vibrabomb", "Explodes for 20 points of damage"],
      ["Torpedo", "Explodes for 10 points of damage"],
    ],
    notes: [
      "A bomb the table does not list is taken to explode for 10 points of damage.",
      "An exploding bomb is treated as an internal ammunition explosion, including 2 points of damage to the pilot. CASE or CASE II in the same location as the bay affects it as it affects an ammunition explosion.",
      "A critical hit to an empty bay destroys the bay and does nothing more.",
      "A LAM that overheats with bombs in its bays checks for an ammunition explosion as a 'Mech carrying Inferno munitions does (p. 141, TW).",
      "Repairing a bomb bay takes 60 minutes with a -1 Skill modifier on the Repair Check; a bay cannot be partly repaired.",
    ],
  },
  {
    title: "LAM Fighter Hit Location Table",
    page: 106,
    head: ["Die roll", "Nose", "Aft", "Side", "Above/Below"],
    rows: [
      ["2", "Center Torso", "Center Torso §", "Head", "Right Torso"],
      ["3", "Right Torso", "Right Torso §", "Arm ‡", "Arm †"],
      ["4", "Right Arm", "Right Torso §", "Center Torso", "Arm †"],
      ["5", "Right Arm", "Right Arm", "Center Torso", "Leg †"],
      ["6", "Right Torso", "Right Leg", "Torso ‡", "Right Torso"],
      ["7", "Center Torso *", "Leg † *", "Arm ‡", "Center Torso"],
      ["8", "Left Torso", "Left Leg", "Torso ‡", "Left Torso"],
      ["9", "Left Arm", "Left Arm", "Leg ‡", "Leg †"],
      ["10", "Left Arm", "Left Torso §", "Leg ‡", "Arm †"],
      ["11", "Left Torso", "Left Torso §", "Arm ‡", "Arm †"],
      ["12", "Center Torso", "Center Torso §", "Leg ‡", "Left Torso"],
    ],
    notes: [
      "* A Control Roll is required if the damage exceeds the LAM's Damage Threshold.",
      "† Roll 1D6: 1-3 Right, 4-6 Left.",
      "§ Roll 1D6: 1-4 apply the damage to the front torso, 5-6 to the rear torso.",
      "‡ Hits the corresponding arm, leg or torso, for example an attack from the left side hits the left arm, left torso or left leg.",
    ],
  },
  {
    title: "LAM Fighter Firing Arcs Table",
    page: 106,
    head: ["BattleMech location", "Fighter firing arc"],
    rows: [
      ["Head", "Nose"],
      ["Center Torso", "Nose"],
      ["Center Torso (Rear)", "Aft"],
      ["Left Torso", "Left Wing"],
      ["Left Torso (Rear)", "Left Wing (Aft)"],
      ["Right Torso", "Right Wing"],
      ["Right Torso (Rear)", "Right Wing (Aft)"],
      ["Left Arm", "Left Wing"],
      ["Right Arm", "Right Wing"],
      ["Left Leg", "Aft"],
      ["Right Leg", "Aft"],
    ],
  },
  {
    title: "AirMech Attacker Modifiers Table",
    page: 106,
    head: ["Attacker movement mode", "Modifier"],
    rows: [
      ["Walking", "+1"],
      ["Running", "+2"],
      ["AirMech Cruise", "+3"],
      ["AirMech Flank", "+4"],
    ],
  },
];

/** The fighter firing arc of a weapon at a sheet location ("LT", "LT(R)"), by the LAM Fighter Firing Arcs Table (IO:AE p. 106). A split weapon or an unknown place gives "".
 * The front legs of a fan-made quad Land-Air 'Mech read as arms (data/quad-lam.ts). */
export function fighterArc(location: string): string {
  const rear = location.endsWith("(R)");
  const code = rear ? location.slice(0, -3) : location;
  const row = IO_AE_LAM_TABLES.find((t) => t.title === "LAM Fighter Firing Arcs Table")?.rows;
  const name: Record<string, string> = { HD: "Head", CT: "Center Torso", LT: "Left Torso", RT: "Right Torso", LA: "Left Arm", RA: "Right Arm", LL: "Left Leg", RL: "Right Leg", FLL: "Left Arm", FRL: "Right Arm", RLL: "Left Leg", RRL: "Right Leg" };
  const place = name[code];
  if (place === undefined || row === undefined) return "";
  const wanted = rear && ["CT", "LT", "RT"].includes(code) ? `${place} (Rear)` : place;
  return row.find((r) => r[0] === wanted)?.[1] ?? "";
}

/** The bomb types a bay may carry, with what each does when the bay takes a critical hit (p. 105). `explodes` is the points of damage, absent where the bomb does something else. */
export const LAM_ORDNANCE: { id: string; name: string; explodes?: number; fuelPoints?: number; heat?: number }[] = [
  { id: "air-to-air-arrow", name: "Air-to-Air Arrow", explodes: 20 },
  { id: "anti-ship-missile", name: "Anti-Ship Missile", explodes: 30 },
  { id: "anti-ship-ew", name: "Anti-ship EW Missile", explodes: 5 },
  { id: "arrow-iv", name: "Arrow IV Missile", explodes: 20 },
  { id: "cluster", name: "Cluster", explodes: 5 },
  { id: "fuel", name: "Fuel", fuelPoints: 40 },
  { id: "high-explosive", name: "High Explosive", explodes: 10 },
  { id: "inferno", name: "Inferno", heat: 10 },
  { id: "laser-guided", name: "Laser Guided", explodes: 10 },
  { id: "light-aa", name: "Light Air-to-Air Missile", explodes: 6 },
  { id: "rocket-launcher", name: "Rocket Launcher", explodes: 10 },
  { id: "tag", name: "TAG" },
  { id: "thunder", name: "Thunder", explodes: 20 },
  { id: "thunder-active", name: "Thunder Active", explodes: 20 },
  { id: "thunder-vibrabomb", name: "Thunder Vibrabomb", explodes: 20 },
  { id: "torpedo", name: "Torpedo", explodes: 10 },
];

/** Where a book's own Land-Air 'Mech pages sit, for the page map of an edition declaration: the lam block's page, cost page, modes, movement and tables. */
export function lamPagePaths(pages: { page: number; costPage: number; modes: readonly number[]; movement: number; tables: readonly number[] }): Record<string, number> {
  const out: Record<string, number> = {
    "lam.page": pages.page,
    "lam.costPage": pages.costPage,
    "lam.movement.page": pages.movement,
  };
  pages.modes.forEach((page, i) => {
    out[`lam.modes.${String(i)}.page`] = page;
  });
  pages.tables.forEach((page, i) => {
    out[`lam.tables.${String(i)}.page`] = page;
  });
  return out;
}

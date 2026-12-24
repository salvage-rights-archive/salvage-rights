// Other tools' names and ids for our equipment rows, by the tool that writes them. One table for every converter (MegaMek's .mtf and .blk
// files today; others as they come), kept by hand: what a tool calls an item where our row's own name, its aliases and the reader's spelling
// rules do not reach it. MegaMek's own equipment list gives the generated table in data/megamek-names.ts; this one holds what that list does
// not tie, each entry checked against the files that use it. `rules/alt-names.ts` reads both, for matching and for showing.
//
// Names are labels, not text: nothing here is copied from another tool beyond the name itself.

import type { LocationCode } from "../rules/mech";

/** The tools whose names we keep. */
export type AltSource = "megamek";

export const ALT_SOURCE_NAMES: Record<AltSource, string> = { megamek: "MegaMek and MegaMekLab" };

export interface AltName {
  /** The tool's name or id for the item, as its files write it (case, spaces, dashes, slashes and dots do not matter when matched). A tech prefix
   * the tool puts first ("IS", "CL", "Clan") is not part of it: the reader takes that off and reads the tech base from it. */
  name: string;
  /** Our row: a full id, or an id without its `-is`/`-clan` ending for an item both tech bases have under the one name. */
  id: string;
  /** The row stands for the name whichever side the unit or the line names: the tool has one item for both, and we have it for one. */
  bothSides?: true;
  /** Read only for a unit of these years: one name of theirs that covers two of our rows told apart by date. */
  from?: number;
  to?: number;
  /** "id" for the tool's internal key (what its files write), "name" for the name it shows a user. Default "id". */
  kind?: "id" | "name";
  /** Why the name is this row, where that is not plain. */
  note?: string;
  /** For an item the tool names by the way its parts face: the locations whose part faces the rear (the others face the front). Read, it sets each
   * mount's `rear`; written, the name whose locations match the mounts' is the one written. */
  rear?: LocationCode[];
  /** A name written for the row but not read as it: the tool's one item stands for two of our rows, told apart another way (MegaMek's one AES item
   * is the arm or the leg one by its location, rules/mordel.ts). */
  writeOnly?: true;
  /** Written as it stands, with no tech prefix: the tool's one item for both tech bases, as its files write it. */
  bare?: true;
}

/** A special munition a tool names by the launcher's ammunition and a word after it ("IS Ammo LRM-15 Artemis-capable", "Clan Ammo ATM-12 ER"): one
 * row of ours for every launcher it feeds, one name of theirs for each. rules/megamek/munitions.ts reads and writes these. */
export interface MunitionWord {
  /** The word after the ammunition's name. */
  word: string;
  /** Our row: a full id, or an id without its `-is`/`-clan` ending. */
  id: string;
  /** A Clan bin has "(Clan)" between the ammunition's name and the word ("Clan Ammo LRM-20 (Clan) Artemis V-capable"). */
  clanTag?: true;
  /** The standard ammunition (its id's stem, "lrt") whose Clan bins the tool writes without the tag all the same. */
  untagged?: string[];
}

export const MUNITION_WORDS: Record<AltSource, MunitionWord[]> = {
  megamek: [
    { word: "Artemis-capable", id: "ammo-artemis-capable", clanTag: true, untagged: ["lrt"] },
    { word: "Artemis V-capable", id: "ammo-artemis-v-capable", clanTag: true },
    { word: "Narc-capable", id: "ammo-narc-capable", clanTag: true },
    { word: "Inferno", id: "ammo-inferno", clanTag: true },
    { word: "Swarm-I", id: "ammo-swarm-i", clanTag: true },
    { word: "Semi-Guided", id: "ammo-semi-guided", clanTag: true },
    { word: "ER", id: "ammo-er-atm" },
    { word: "HE", id: "ammo-he-atm" },
  ],
};

export const ALT_NAMES: Record<AltSource, AltName[]> = {
  megamek: [
    // MegaMek's hand-held searchlight (TechManual p. 237), which the generated table ties to the half-ton mounted one. Its files write it with no
    // tech prefix.
    { name: "HHSearchlight", id: "searchlight-handheld", bare: true },
    { name: "Searchlight (Handheld)", id: "searchlight-handheld", kind: "name" },
    // Machine gun arrays: MegaMek has one item for each machine gun size; TechManual's array is one item whatever size it links (its row in other.ts).
    { name: "MGA", id: "machine-gun-array" },
    { name: "LMGA", id: "machine-gun-array", note: "the array of light machine guns" },
    { name: "HMGA", id: "machine-gun-array", note: "the array of heavy machine guns" },
    { name: "Light Machine Gun Array", id: "machine-gun-array", kind: "name" },
    { name: "Heavy Machine Gun Array", id: "machine-gun-array", kind: "name" },
    // Electronics and LAM parts.
    { name: "C3MasterBoostedSystemUnit", id: "c3-boosted-master-is" },
    // The Direct Tactical Analysis Control system of a large craft (IO p. 140), written with no tech prefix and a drone count as its size.
    { name: "AutoTacticalAnalysisComputer", id: "autonomous-tactical-analysis-computer-is", bare: true },
    { name: "DirectTacticalAnalysisSystem", id: "direct-tactical-analysis-control-system-is", bare: true },
    { name: "C3Sensors", id: "ammo-c3-remote-sensor-launcher-is", note: "the C3 remote sensor launcher's sensors" },
    { name: "Bomb Bay", id: "lam-bomb-bay-is", note: "on a LAM" },
    { name: "LAM Fuel Tank", id: "lam-fuel-tanks-is" },
    // IndustrialMech equipment. MegaMek writes a dumper's facing after it; our row has none.
    { name: "Dumper (Front)", id: "dumper" },
    { name: "Dumper (Rear)", id: "dumper" },
    { name: "Dumper (Left)", id: "dumper" },
    { name: "Dumper (Right)", id: "dumper" },
    { name: "Fluid Suction System (Light - Mech)", id: "light-fluid-suction-system" },
    // Vehicle fittings and infantry weapons of Support Vehicle files, one name for both tech bases.
    { name: "External Stores Hardpoint", id: "external-stores-hardpoint", bare: true },
    { name: "Manipulator (Non-Mech/Non-Battle Armor)", id: "manipulator", bare: true },
    { name: "RefuelingDrogue", id: "refueling-drogue", bare: true },
    { name: "Fluid Suction System (Standard)", id: "fluid-suction-system", bare: true },
    { name: "InfantryTAG", id: "inf-tag", bare: true },
    { name: "InfantryStandardSRM", id: "inf-srm-launcher-standard-two-shot", bare: true },
    { name: "InfantryAutoGL", id: "inf-grenade-launcher-automatic", bare: true },
    { name: "Plasma Rifle (Man-Portable)", id: "inf-plasma-rifle-man-portable-is", bare: true },
    { name: "Laser Rifle (Mauser IIC IAS)", id: "inf-laser-rifle-mauser-iic-clan", bare: true },
    { name: "Rifle (Striker Carbine)", id: "inf-rifle-striker-carbine-is", bare: true },
    { name: "Gauss Rifle (Gungnir Heavy Support)", id: "inf-gauss-rifle-gungnir-heavy-support-is", bare: true },
    { name: "Support PPC (Snub-Nose)", id: "inf-support-ppc-snub-nose-is", bare: true },
    { name: "Wire-Guided Missile Launcher", id: "inf-wire-guided-missile-launcher", bare: true },
    // Vehicle equipment (TO:AUE pp. 160, 162).
    { name: "SponsonTurret", id: "sponson-turret", bare: true },
    { name: "MastMount", id: "vtol-mast-mount" },
    { name: "ISMastMount", id: "vtol-mast-mount" },
    { name: "Hitch", id: "trailer-hitch", bare: true },
    { name: "FlotationHull", id: "flotation-hull" },
    { name: "LimitedAmphibiousChassis", id: "limited-amphibious" },
    { name: "FullyAmphibiousChassis", id: "fully-amphibious" },
    { name: "Dune Buggy", id: "dune-buggy", bare: true },
    { name: "Environmental Sealed Chassis", id: "vacuum-sealing", bare: true },
    { name: "DroneCarrierControlSystem", id: "drone-carrier-control-system" },
    { name: "CombatVehicleEscapePod", id: "combat-vehicle-escape-pod" },
    { name: "SmartRoboticControlSystem", id: "smart-robotic-control-system", bare: true },
    { name: "ImprovedSmartRoboticControlSystem", id: "improved-smart-robotic-control-system", bare: true },
    { name: "ImprovedShieldedAeroSRCS", id: "improved-shielded-aerospace-srcs", bare: true },
    { name: "CasparDroneControlSystem", id: "sds-drone-control-system", bare: true },
    { name: "ImprovedCasparDroneControlSystem", id: "improved-sds-drone-control-system", bare: true },
    { name: "CasparIIDroneControlSystem", id: "caspar-ii-control-system", bare: true },
    { name: "ImprovedCasparIIDroneControlSystem", id: "improved-caspar-ii-control-system", bare: true },
    { name: "SDSSelfDestructSystem", id: "sds-self-destruct-system", bare: true },
    { name: "OffRoadChassis", id: "off-road-chassis" },
    { name: "Armored Chassis", id: "armored-chassis", bare: true },
    { name: "Advanced Fire Control", id: "advanced-fire-control", bare: true },
    { name: "VehicleJumpJet", id: "vehicular-jump-jets", writeOnly: true, bare: true, note: "one line a jet; read by its spelling" },
    { name: "SRT2OS", id: "srt-2-os" },
    { name: "SRT4OS", id: "srt-4-os" },
    { name: "SRT6OS", id: "srt-6-os" },
    // Weapons.
    { name: "VehicularGrenadeLauncher", id: "vehicular-grenade-launcher" },
    { name: "Hyper Velocity Auto Cannon/2", id: "hyper-velocity-ac-2-is", kind: "name" },
    { name: "Hyper Velocity Auto Cannon/5", id: "hyper-velocity-ac-5-is", kind: "name" },
    { name: "Hyper Velocity Auto Cannon/10", id: "hyper-velocity-ac-10-is", kind: "name" },
    { name: "TSEMP Repeating Cannon", id: "risc-repeating-tsemp-cannon-is", kind: "name", note: "7 slots, Interstellar Operations' RISC Repeating TSEMP" },
    { name: "TSEMPREPEATING", id: "risc-repeating-tsemp-cannon-is" },
    // The chain drape (UrbanFest p. 16): MegaMek has an item for each way its two groups face; ours is one item, each group's facing its mount's.
    { name: "ChainDrapeCape", id: "chain-drape-is", rear: ["LT", "RT"], note: "both groups face the rear" },
    { name: "ChainDrapeApron", id: "chain-drape-is", rear: [], note: "both groups face the front" },
    { name: "ChainDrapePoncho", id: "chain-drape-is", rear: ["RT"], note: "one group of each facing; MegaMek does not say which, so the right torso's faces the rear" },
    // MegaMek's "Sniper" and "Thumper" are the artillery pieces; a record sheet's "Sniper" or "Thumper" is the cannon (data/equipment/names.ts).
    { name: "Sniper", id: "sniper-artillery", note: "the artillery piece, not the cannon" },
    { name: "SniperArtillery", id: "sniper-artillery" },
    { name: "Thumper", id: "thumper-artillery", note: "the artillery piece, not the cannon" },
    { name: "ThumperArtillery", id: "thumper-artillery" },
    // Capital, sub-capital and screen ammunition: MegaMek writes one name for both tech bases, with no prefix.
    { name: "Ammo NAC/10", id: "ammo-nac-10", bare: true },
    { name: "Ammo NAC/20", id: "ammo-nac-20", bare: true },
    { name: "Ammo NAC/25", id: "ammo-nac-25", bare: true },
    { name: "Ammo NAC/30", id: "ammo-nac-30", bare: true },
    { name: "Ammo NAC/35", id: "ammo-nac-35", bare: true },
    { name: "Ammo NAC/40", id: "ammo-nac-40", bare: true },
    { name: "Ammo Light N-Gauss", id: "ammo-light-n-gauss", bare: true },
    { name: "Ammo Medium N-Gauss", id: "ammo-medium-n-gauss", bare: true },
    { name: "Ammo Heavy N-Gauss", id: "ammo-heavy-n-gauss", bare: true },
    { name: "Ammo Light Mass Driver", id: "ammo-light-mass-driver", bare: true },
    { name: "Ammo Medium Mass Driver", id: "ammo-medium-mass-driver", bare: true },
    { name: "Ammo Heavy Mass Driver", id: "ammo-heavy-mass-driver", bare: true },
    { name: "Ammo Light SCC", id: "ammo-light-scc", bare: true },
    { name: "Ammo Medium SCC", id: "ammo-medium-scc", bare: true },
    { name: "Ammo Heavy SCC", id: "ammo-heavy-scc", bare: true },
    { name: "Ammo Piranha", id: "ammo-piranha", bare: true },
    { name: "Ammo Stingray", id: "ammo-stingray", bare: true },
    { name: "Ammo Swordfish", id: "ammo-swordfish", bare: true },
    { name: "Ammo Manta Ray", id: "ammo-manta-ray", bare: true },
    { name: "Ammo Killer Whale", id: "ammo-killer-whale", bare: true },
    { name: "Ammo White Shark", id: "ammo-white-shark", bare: true },
    { name: "Ammo Barracuda", id: "ammo-barracuda", bare: true },
    { name: "Ammo KrakenT", id: "ammo-kraken-t", bare: true },
    { name: "Ammo Killer Whale-T", id: "ammo-killer-whale-t", bare: true },
    { name: "Ammo White Shark-T", id: "ammo-white-shark-t", bare: true },
    { name: "Ammo Barracuda-T", id: "ammo-barracuda-t", bare: true },
    { name: "Ammo Screen", id: "ammo-screen-launcher", bare: true },
    { name: "Ammo AR10 Killer Whale", id: "ammo-ar-10-killer-whale", bare: true },
    { name: "Ammo AR10 White Shark", id: "ammo-ar-10-white-shark", bare: true },
    { name: "Ammo AR10 Barracuda", id: "ammo-ar-10-barracuda", bare: true },
    // Two items of the aerospace files that the generated list does not tie to our rows.
    { name: "Capital Missile Launcher (AR10 Launcher)", id: "ar-10-launcher", bare: true },
    { name: "SpaceMineDispenser", id: "space-mine-dispenser-is" },
    // Ammunition.
    { name: "Taser Ammo", id: "ammo-taser-is" },
    { name: "APDS Ammo", id: "ammo-risc-advanced-pds-is" },
    { name: "Ammo iATM-3", id: "ammo-improved-atm-3-clan" },
    { name: "Ammo iATM-6", id: "ammo-improved-atm-6-clan" },
    { name: "Ammo iATM-9", id: "ammo-improved-atm-9-clan" },
    { name: "Ammo iATM-12", id: "ammo-improved-atm-12-clan" },
    { name: "SniperAmmo", id: "ammo-sniper-artillery" },
    { name: "ThumperAmmo", id: "ammo-thumper-artillery" },
    { name: "ArrowIVClusterAmmo", id: "ammo-arrow-iv-cluster" },
    { name: "ArrowIVFuel-AirAmmo", id: "ammo-fuel-air-arrow-iv" },
    { name: "ArrowIVInferno-IVAmmo", id: "ammo-inferno-iv" },
    { name: "ArrowIVThunder (FASCAM)Ammo", id: "ammo-thunder-fascam-artillery" },
    // Older MegaMek files name the launcher or autocannon a special round is for; we have one row for every size.
    ...[2, 4, 6].flatMap((tubes): AltName[] => [
      { name: `Ammo SRM-${String(tubes)} Inferno`, id: "ammo-inferno", kind: "name" },
      { name: `Ammo SRM-${String(tubes)} (Clan) Inferno`, id: "ammo-inferno-clan", bothSides: true, kind: "name" },
    ]),
    ...[5, 10, 15, 20].flatMap((tubes): AltName[] => [
      { name: `Ammo LRM-${String(tubes)} Thunder`, id: "ammo-thunder", kind: "name" },
      { name: `Ammo LRM-${String(tubes)} (Clan) Thunder`, id: "ammo-thunder-clan", bothSides: true, kind: "name" },
    ]),
    ...[2, 5, 10, 20].flatMap((size): AltName[] => [
      { name: `Flak Ammo AC/${String(size)}`, id: "ammo-flak-ac", kind: "name" },
      { name: `Flechette Ammo AC/${String(size)}`, id: "ammo-flechette", kind: "name" },
    ]),
    { name: "BAMagshotGR", id: "ba-magshot-gauss-rifle", kind: "name" },
    { name: "Fluid Suction System[Standard]", id: "fluid-suction-system", kind: "name" },
    // The 'Mech mortars' shaped-charge round is TO:AUE's armor-piercing (shaped-charge) munition, one row for every mortar size.
    { name: "Ammo SC Mortar-1", id: "ammo-mortar-armor-piercing-shaped-charge" },
    { name: "Ammo SC Mortar-2", id: "ammo-mortar-armor-piercing-shaped-charge" },
    { name: "Ammo SC Mortar-4", id: "ammo-mortar-armor-piercing-shaped-charge" },
    { name: "Ammo SC Mortar-8", id: "ammo-mortar-armor-piercing-shaped-charge" },
    // MegaMek's one prototype double heat sink is our two by date: the Age of War kind (IO:AE p. 65) and the Succession Wars' recovered one (p. 97).
    { name: "DoubleHeatSinkPrototype", id: "double-heat-sink-prototype-is", to: 2999 },
    { name: "DoubleHeatSinkPrototype", id: "double-heat-sink-recovered-is", from: 3000 },
    // MegaMek's ram plate is that of Operational Turning Points: Hanseatic Crusade p. 30, not the one BattleTechnology printed.
    { name: "Ram Plate", id: "ram-plate-clan", bothSides: true },
    { name: "AES", id: "aes-leg-is", writeOnly: true, note: "MegaMek's one AES item; in a leg it is the leg's" },
  ],
};

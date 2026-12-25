// What the current editions, and Master Rules, Revised at Level Two, say of a fixed set of sample units and parts, as checksums taken from commit a516340 (the last commit before
// Maximum Tech, Revised became Level Three): the part overlays and row figures each edition offers, and for a sample unit of every family the findings its rules check gives (check,
// severity, cite and field), its cost lines and its Battle Value. The sibling test (current-editions-golden.test.ts) holds what is offered at each level; this one holds what the
// offered things say and what the sample units come to. The samples come from fixtures other tests use, and the test reads no edition id outside its own table of editions.
// Set GOLDEN_DUMP to a file path to write every line the checksums are taken over, to diff two trees.
import { createHash } from "node:crypto";
import { DARK_PHOENIX_GEAR } from "../data/dark-phoenix";
import { CLAN_2830_GEAR } from "../data/clan-2830";
import { DRAGONS_HOBBIES_GEAR } from "../data/dragons-hobbies";
import { VIDEO_GAME_GEAR } from "../data/video-game-weapons";
import { ORION_GEAR } from "../data/orion-gear";
import { FROGGIE_GEAR } from "../data/froggie-gear";
import { HEAVY_METAL_GEAR } from "../data/heavy-metal-gear";
import { DAMAGE_INC_GEAR, GAUSS_BEAR_GEAR } from "../data/old-site-gear";
import { SOLARIS7_WEAPONS } from "../data/solaris7-weapons";
import { writeFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import * as chassis from "../data/chassis";
const { ARMOR, COCKPITS, ENGINE_TYPES, GYROS, HEAT_SINKS, MYOMER, STRUCTURE_TYPES } = chassis;
// partIn is the edition overlay of a part, which did not exist when the checksums were taken: then a part was its own figures.
const partIn = <T extends PartFacts>(part: T, edition: string): T => ("partIn" in chassis ? chassis.partIn(part, edition) : part);
import type { PartFacts } from "../data/chassis";
import { listedUnits, rulesetOf } from "../data/rulesets";
import { newListedBattleArmor, newListedInfantry } from "./listed-units";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { priceOf, unitCost } from "./cost";
import { runChecks } from "./checks";
import { battleValueOf } from "./battle-value";
import { bipedRecord, gladiator, lamRecord, quadRecord, tripodRecord } from "./fixtures";
import { resolveConfiguration } from "./omni";
import { newVehicleRecord } from "./vehicle/vehicle";
import type { MotiveId, VehicleRecord } from "./vehicle/vehicle";
import { checkVehicle } from "./vehicle/checks";
import { vehicleCost } from "./vehicle/cost";
import { vehicleBattleValue } from "./vehicle/battle-value";
import { newProtoRecord } from "./protomech/record";
import type { ProtoMount, ProtoRecord } from "./protomech/record";
import { checkProto } from "./protomech/checks";
import { protoBattleValueFor } from "./protomech/battle-value";
import { protoCost } from "./protomech/rating";
import { newAeroRecord } from "./aero";
import { checkAero } from "./aero-checks";
import { aeroBattleValue, aeroCost } from "./aero-bv";
import { newInfantryRecord, infantryBv, infantryCost } from "./infantry/platoon";
import { checkInfantry } from "./infantry/checks";
import { newBaRecord } from "./battlearmor/record";
import type { BaRecord } from "./battlearmor/record";
import { checkBa } from "./battlearmor/checks";
import { battleValue as baBattleValue, unitCost as baCost } from "./battlearmor/bv";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const hash = (lines: string[]) => createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 16);
/** JSON with the keys sorted, so a checksum does not move with the order a table lists its fields in. */
const stable = (value: unknown): string => JSON.stringify(value, (_key, v: unknown) => (v !== null && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v));

// The editions the checksums hold: the two current ones and Master Rules, Revised at Level Two (the level its units had before the edition had a ladder).
const EDITIONS: { id: string; level?: "standard" }[] = [{ id: "total-warfare" }, { id: "bcr-tm" }, { id: "master-rules-revised", level: "standard" }];
// Fields left out of a row: what an edition lists adds the level fields (the sibling test holds each row level), and the table of editions overlays is data, not a figure the row shows.
const LISTING_FIELDS = ["rulesLevel", "levelCite", "levelListed", "editions"];

// The chassis part tables. A part only one edition prints (onlyEditions) was not one the current editions had, and its own test holds it.
const PART_TABLES: Record<string, Record<string, PartFacts>> = { engine: ENGINE_TYPES.types, gyro: GYROS.types, cockpit: COCKPITS.types, structure: STRUCTURE_TYPES.types, armor: ARMOR.types, heatSink: HEAT_SINKS.types, myomer: MYOMER.types };
/** Whether an edition's list puts the key at or below the level the golden holds. The list was a set of keys when the golden was taken and is a map of key to the level and book that list it now. An edition with no list has the whole table; one with a list has what its own book lists at Level Two. */
const listedAtLevelTwo = (list: ReadonlySet<string> | ReadonlyMap<string, { level: string }> | undefined, key: string): boolean =>
  list === undefined || (list.has(key) && (!(list instanceof Map) || (list.get(key)?.level ?? "standard") === "standard"));
function partLines(edition: string): string[] {
  const lines: string[] = [];
  for (const [kind, types] of Object.entries(PART_TABLES)) for (const [key, part] of Object.entries(types)) if (part.onlyEditions === undefined && listedAtLevelTwo(rulesetOf(edition).parts, `${kind}:${key}`)) lines.push(`${kind}:${key} ${stable({ ...partIn(part, edition), editions: undefined })}`);
  return lines;
}
// Rows added after the checksums were taken, each held by a test of its own: the chain drape (megamek/mtf-write.test.ts) and the current rules'
// Artemis V-capable rounds, which were a Master Rules, Revised row alone (artemis-v-ammo.test.ts).
const ADDED_SINCE = new Set([
  // The extendable turret (Thunder's idea, data/extendable-turret.ts), held by rules/extendable-turret.test.ts and rules/fan-made-rows.test.ts.
  "extendable-turret-is", "extendable-turret-clan",
  // The gear of the old Solaris7 armories' vehicles (data/solaris7-vehicle-gear.ts), held by rules/solaris7-vehicle-gear.test.ts and rules/fan-made-rows.test.ts.
  "advanced-optical-probe-is", "luxury-passenger-bay-is", "vehicle-environmental-sealing-is",
  // The gear of the old Solaris7 armories' 'Mechs (data/solaris7-mech-gear.ts), held by rules/solaris7-mech-gear.test.ts and rules/fan-made-rows.test.ts.
  "rotary-ac-10-clan", "rotary-ac-20-clan", "ammo-rotary-ac-10-clan", "ammo-rotary-ac-20-clan", "thunderbolt-5-one-shot-is", "recon-pod-is", "torso-scabbard-is", "support-weapon-mount-is", "ammo-support-weapon-mount-is", "space-lam-fuel-is",
  "inner-sphere-heavy-laser-is", "captain-railgun-is", "ammo-captain-railgun-is", "naval-gun-16-inch-is", "ammo-naval-gun-16-inch-is",
  "ammo-gauss-rifle-penetrator-is", "ammo-hyper-velocity-lrm-is", "ammo-arrow-iv-falcon-is", "ammo-arrow-iv-falcon-clan", "ammo-thunderbolt-5-falcon-is",
  "rail-gun-is", "ammo-rail-gun-is", "anti-air-lrm-5-is", "ammo-anti-air-lrm-5-is", "anti-air-lrm-10-is", "ammo-anti-air-lrm-10-is", "anti-air-lrm-15-is", "ammo-anti-air-lrm-15-is", "anti-air-lrm-20-is", "ammo-anti-air-lrm-20-is",
  // The Hedgehog of Dragon's Hobbies (data/dragons-hobbies.ts), held by rules/dragons-hobbies.test.ts.
  ...DARK_PHOENIX_GEAR.flatMap((group) => group.items.map((item) => item.id)), // and the C4 of ReggNet (data/dark-phoenix.ts)
  ...CLAN_2830_GEAR.flatMap((group) => group.items.map((item) => item.id)), // the weapons of Technical Readout 2830 (data/clan-2830.ts)
  ...DRAGONS_HOBBIES_GEAR.flatMap((group) => group.items.map((item) => item.id)),
  ...VIDEO_GAME_GEAR.flatMap((group) => group.items.map((item) => item.id)),
  ...ORION_GEAR.flatMap((group) => group.items.map((item) => item.id)),
  ...[...FROGGIE_GEAR, ...DAMAGE_INC_GEAR, ...GAUSS_BEAR_GEAR, ...HEAVY_METAL_GEAR].flatMap((group) => group.items.map((item) => item.id)),
  // The Enhanced LRT (TO:AUE), held by rules/video-game-weapons.test.ts.
  ...[5, 10, 15, 20].flatMap((n) => [`enhanced-lrt-${String(n)}-is`, `ammo-enhanced-lrt-${String(n)}-is`]),
  // The old Solaris7 site's Custom Weaponry (data/solaris7-weapons.ts), held by rules/solaris7-weapons.test.ts and rules/fan-made-rows.test.ts.
  ...SOLARIS7_WEAPONS.flatMap((group) => group.items.map((item) => item.id)),
  // Battle armor: one-shot launchers, anti-personnel mount, mission equipment, advanced PDS (rules/battlearmor/equipment.test.ts).
  "ba-srm-1-os-is", "ba-srm-2-os-is", "ba-srm-3-os-is", "ba-srm-4-os-is", "ba-srm-5-os-is", "ba-srm-6-os-is", "ba-lrm-2-os-is", "ba-srm-1-os-clan", "ba-srm-2-os-clan", "ba-srm-3-os-clan", "ba-srm-5-os-clan", "ba-lrm-2-os-clan", "ba-lrm-5-os-clan", "ba-advanced-srm-2-os-clan", "ba-advanced-srm-4-os-clan", "ba-ap-mount-is", "ba-ap-mount-clan", "ba-mission-equipment-is", "ba-mission-equipment-clan", "ba-apds-is",
  // The hand-held searchlight (TM p. 237), held by rules/support-vehicle/blk.test.ts.
  "searchlight-handheld-is", "searchlight-handheld-clan",
  "chain-drape-is", "ammo-artemis-v-capable-clan",
  "flotation-hull-is", "flotation-hull-clan", "limited-amphibious-is", "limited-amphibious-clan", "fully-amphibious-is", "fully-amphibious-clan", "dune-buggy-is", "dune-buggy-clan", "vacuum-sealing-is", "vacuum-sealing-clan", "drone-carrier-control-system-is", "drone-carrier-control-system-clan", "combat-vehicle-escape-pod-is", "trailer-hitch-is", "trailer-hitch-clan",
  "smart-robotic-control-system-is", "smart-robotic-control-system-clan", "off-road-chassis-is", "off-road-chassis-clan", "armored-chassis-is", "armored-chassis-clan", "advanced-fire-control-is", "advanced-fire-control-clan", "srt-2-os-is", "srt-2-os-clan", "srt-4-os-is", "srt-4-os-clan", "srt-6-os-is", "srt-6-os-clan", "lrt-5-os-is", "lrt-5-os-clan", "lrt-10-os-is", "lrt-10-os-clan", "lrt-15-os-is", "lrt-15-os-clan", "lrt-20-os-is", "lrt-20-os-clan",
  // Vehicle fittings, cargo kinds, the infantry TAG and later books' infantry weapons, held by rules/vehicle-fittings.test.ts.
  "external-stores-hardpoint-is", "external-stores-hardpoint-clan", "manipulator-is", "manipulator-clan", "refueling-drogue-is", "refueling-drogue-clan", "fluid-suction-system-is", "fluid-suction-system-clan", "cargo-refrigerated-is", "cargo-refrigerated-clan", "cargo-livestock-is", "cargo-livestock-clan", "inf-tag-is", "inf-tag-clan", "inf-wire-guided-missile-launcher-is", "inf-wire-guided-missile-launcher-clan", "inf-rifle-striker-carbine-is", "inf-gauss-rifle-gungnir-heavy-support-is", "inf-support-ppc-snub-nose-is",
  // Capital, sub-capital, mass driver and screen reloads (TO:AUE pp. 220-223, TM pp. 342-343), held by rules/aero-capital-ammo.test.ts.
  "ammo-nac-10-is", "ammo-nac-10-clan", "ammo-nac-20-is", "ammo-nac-20-clan", "ammo-nac-25-is", "ammo-nac-25-clan", "ammo-nac-30-is", "ammo-nac-30-clan", "ammo-nac-35-is", "ammo-nac-35-clan", "ammo-nac-40-is", "ammo-nac-40-clan", "ammo-light-n-gauss-is", "ammo-light-n-gauss-clan", "ammo-medium-n-gauss-is", "ammo-medium-n-gauss-clan", "ammo-heavy-n-gauss-is", "ammo-heavy-n-gauss-clan", "ammo-light-scc-is", "ammo-light-scc-clan", "ammo-medium-scc-is", "ammo-medium-scc-clan", "ammo-heavy-scc-is", "ammo-heavy-scc-clan", "ammo-piranha-is", "ammo-piranha-clan", "ammo-stingray-is", "ammo-stingray-clan", "ammo-swordfish-is", "ammo-swordfish-clan", "ammo-manta-ray-is", "ammo-manta-ray-clan", "ammo-killer-whale-is", "ammo-killer-whale-clan", "ammo-white-shark-is", "ammo-white-shark-clan", "ammo-barracuda-is", "ammo-barracuda-clan", "ammo-ar-10-killer-whale-is", "ammo-ar-10-killer-whale-clan", "ammo-ar-10-white-shark-is", "ammo-ar-10-white-shark-clan", "ammo-ar-10-barracuda-is", "ammo-ar-10-barracuda-clan", "ammo-light-mass-driver-is", "ammo-medium-mass-driver-is", "ammo-heavy-mass-driver-is", "ammo-kraken-t-is", "ammo-killer-whale-t-is", "ammo-white-shark-t-is", "ammo-barracuda-t-is", "ammo-screen-launcher-is",
  // Robotic and drone control systems (IO:AE pp. 134-142), held by rules/aero-control-systems.test.ts.
  "improved-smart-robotic-control-system-is", "improved-smart-robotic-control-system-clan", "improved-shielded-aerospace-srcs-is", "improved-shielded-aerospace-srcs-clan", "sds-drone-control-system-is", "improved-sds-drone-control-system-is", "caspar-ii-control-system-is", "improved-caspar-ii-control-system-is", "sds-self-destruct-system-is",
  // The tactical computers (IO:AE pp. 139-141), held by rules/aero-rulings.test.ts.
  "autonomous-tactical-analysis-computer-is", "direct-tactical-analysis-control-system-is",
  // The Light Laser of BattleTechnology issue 0101 p. 41, held by rules/battletechnology-designs.test.ts.
  "light-laser-is",
  // The vehicle equipment of BattleTechnology issues 0202 and 0204 (the Sniper and Viking sheets), held by rules/battletechnology-designs.test.ts.
  "gunnery-targeting-equipment-is", "loading-equipment-is", "passenger-compartment-is",
  // The fittings of BattleTechnology issues 12, 13 and 15.
  "ram-plate-is", "foot-infantry-carrier-is", "jump-infantry-carrier-is", "myomer-whip-is", "dual-cockpit-seat-is",
  // The designs and fittings of BattleTechnology issues 16 to 21 and the two Special Editions, held by rules/bt16-21-*.test.ts.
  "structural-bracing-is", "dual-combat-cockpit-is", "hospital-equipment-is", "sensor-comm-gear-is", "drone-carrying-bay-is", "scout-sensors-is", "battleclaw-mk4-is", "rescue-pod-is", "canister-armor-is",
  // White Wolf Magazine 9 (pp. 42 and 44), held by rules/other-magazines.test.ts.
  "housing-frame-is", "sonic-cannon-is",
  // Stardate Vol. 3 No. 2 (p. 91), held by rules/other-magazines.test.ts.
  "slayer-grenade-launcher-is", "ammo-slayer-grenade-launcher-is",
  // Stardate Vol. 3 No. 5 (p. 324), the Hedgehog's, held by rules/hedgehog.test.ts.
  "smoke-projector-is", "coolant-pack-is", "blowout-magazine-is", "ammo-metallic-smoke-srm-is", "ammo-metallic-smoke-lrm-is", "ammo-metallic-smoke-ac-is", "grenade-metallic-smoke-is",
  // The underwater infantry gear of BattleTechnology issue 12 (pp. 43-45), held by rules/battletechnology-missing.test.ts.
  "underwater-light-spear-gun-is", "underwater-heavy-spear-gun-is", "underwater-srt-pack-is", "underwater-law-t-is", "underwater-vlaw-t-is", "underwater-heavy-srt-pack-is", "underwater-bang-stick-is", "underwater-scuba-is", "underwater-wet-suit-is", "underwater-jump-pack-is", "underwater-aquatic-mammal-is",
  // Issues 09 and 11: the chin turret, the lobster claws and the Icewind cooling unit.
  "chin-turret-is", "lobster-claws-is", "icewind-cooling-is",
  // Pleiades Mechworks (r/NormalBattletech, CC BY-NC 4.0), held by rules/pleiades-mechworks.test.ts.
  "improved-large-laser-is", "improved-ppc-is", "improved-ac-2-is", "improved-ac-5-is", "improved-ac-10-is", "improved-ac-20-is",
  "ac-12-is", "ammo-ac-12-is", "recoilless-rifle-vehicle-is", "ammo-recoilless-rifle-vehicle-is", "personal-ecm-suite-is", "advanced-ammunition-feed-is",
  "blue-saviour-dispersion-field-is", "alcyone-targeting-system-is", "recon-drone-is",
  "ammo-boosted-ac-2-is", "ammo-boosted-ac-5-is", "ammo-boosted-ac-10-is", "ammo-boosted-ac-12-is", "ammo-boosted-ac-20-is",
  "ammo-spitfire-lrm-is", "ammo-beehive-lrm-is",
  "light-ac-10-is", "light-ac-20-is", "rac-10-is", "rac-20-is", "ammo-light-ac-10-is", "ammo-light-ac-20-is", "ammo-rac-10-is", "ammo-rac-20-is",
  "assault-smoke-launcher-is", "sr1-heat-sink-is",
  // Archaeology-TRO fan equipment from dead sites, held by rules/archaeology-tro.test.ts.
  "mini-grenade-is", "mech-grenade-is", "demolition-charge-is", "small-emp-cannon-is", "medium-emp-cannon-is", "large-emp-cannon-is",
  "ground-effect-jump-jets-is", "ammo-screamer-narc-pods-is", "medium-flamer-is", "sampson-heavy-flamer-is", "block-clearer-ultra-heavy-flamer-is", "ultra-ppc-is",
  "mech-buster-light-is", "mech-buster-heavy-is", "ammo-mech-buster-light-is", "ammo-mech-buster-heavy-is",
  "basic-spider-drone-is", "advanced-spider-drone-is", "spider-drone-bomb-module-is", "spider-drone-sensor-module-is", "spider-drone-courier-module-is", "stealth-cloak-is",
]);
function rowLines(edition: string): string[] {
  const lines: string[] = [];
  for (const row of catalog.all().filter((r) => !ADDED_SINCE.has(r.id) && r.onlyEditions === undefined && listedAtLevelTwo(rulesetOf(edition).equipment, r.id))) {
    const seen = { ...(catalog.rowFor(row.id, edition) ?? row) } as Record<string, unknown>;
    for (const field of LISTING_FIELDS) delete seen[field];
    lines.push(`${row.id} ${stable(seen)} ${stable(priceOf(row, edition)?.price ?? null)}`);
  }
  return lines;
}

// ---- Sample units ---------------------------------------------------------------------------------------------------------------

const vehicle = (motive: MotiveId, tons: number, cruise: number, mounts: [string, string, number?][], over: Partial<VehicleRecord> = {}): VehicleRecord => ({
  ...newVehicleRecord({ id: `v-${motive}-${String(tons)}`, year: 3060, motive, tons, cruise }),
  armor: { type: "standard", tons: 2, points: { f: 12, l: 10, r: 10, b: 8 } },
  heatSinks: { count: 10 },
  ...over,
  mounts: mounts.map(([location, equipmentId, amount], i) => ({ id: `m${String(i)}`, equipmentId, name: equipmentId, location, ...(amount === undefined ? {} : { amount }) })),
});
const proto = (): ProtoRecord => {
  const record = newProtoRecord({ chassis: "Delphyne", model: "2", tons: 9, walk: 5, year: 3070 });
  record.jump = 5;
  record.heatSinks = 2;
  record.armor = { hd: 6, t: 16, la: 4, ra: 4, lg: 10, mg: 0 };
  const pm = (id: string, equipmentId: string, location: string, extra: Partial<ProtoMount> = {}): ProtoMount => ({ id, equipmentId, name: id, location, ...extra });
  record.mounts = [pm("a", "er-micro-laser-clan", "la"), pm("b", "er-micro-laser-clan", "ra"), pm("c", "srm-2-clan", "t", { tubes: 3, shots: 10 }), pm("d", "srm-2-clan", "t", { tubes: 3, shots: 10 })];
  return record;
};
const suit = (): BaRecord => {
  const baMount = (id: string, location = "body", shots?: number) => ({ id: `m-${id}-${location}`, equipmentId: id, name: id, location, ...(shots === undefined ? {} : { shots }) });
  return {
    ...newBaRecord({ id: "g", weightClass: "medium", year: 3070, troopers: 4 }),
    ground: 2,
    armor: { type: "stealth-standard", points: 9 },
    mounts: [baMount("ba-srm-4-is", "body", 7), baMount("ba-small-laser-is", "body")],
  };
};

type Digest = { findings: string[]; cost: string; bv: string };
type Cited = { check: string; level: string; cite?: string | { book: string; page: number }; where?: { field?: string; location?: string; mountId?: string; arc?: string } };
const findingLine = (f: Cited) =>
  `${f.check}|${f.level}|${f.cite === undefined ? "-" : typeof f.cite === "string" ? f.cite : `${f.cite.book}, p. ${String(f.cite.page)}`}|${f.where?.field ?? f.where?.location ?? f.where?.mountId ?? f.where?.arc ?? "-"}`;
const costFigures = (c: { total: number; lines?: { label: string; cost: number }[] }) => `${String(c.total)} ${stable((c.lines ?? []).map((l) => [l.label, l.cost]))}`;

function mechDigest(record: ReturnType<typeof bipedRecord>): Digest {
  return {
    findings: runChecks(record, catalog).map(findingLine),
    cost: costFigures(unitCost(record, catalog)),
    bv: String(battleValueOf(record, catalog).total),
  };
}

function samples(edition: string, level: "standard" | undefined): Record<string, Digest> {
  const at = level === undefined ? {} : { rulesLevel: level };
  const mech = (name: string, record: ReturnType<typeof bipedRecord>) => [name, mechDigest({ ...record, editionId: edition, ...at })] as const;
  const omni = resolveConfiguration(gladiator(), "prime");
  const vehicles: [string, VehicleRecord][] = [
    ["tracked", vehicle("tracked", 50, 3, [["f", "medium-laser-is"], ["t", "ac-10-is"], ["body", "ammo-ac-10-is", 2]], { turret: true })],
    ["wheeled", vehicle("wheeled", 20, 6, [["f", "medium-laser-is"], ["l", "machine-gun-is"]])],
    ["vtol", vehicle("vtol", 20, 6, [["f", "small-laser-is"]], { armor: { type: "standard", tons: 2, points: { f: 10, l: 8, r: 8, b: 6, rot: 2 } } })],
    ["hover-clan", vehicle("hover", 30, 8, [["f", "er-medium-laser-clan"], ["l", "srm-4-clan"], ["body", "ammo-srm-4-clan", 1]], { techBase: "clan" })],
  ];
  const out: Record<string, Digest> = Object.fromEntries([
    mech("biped", bipedRecord()),
    mech("quad", quadRecord()),
    mech("tripod", tripodRecord()),
    mech("lam", lamRecord()),
    ...(omni === undefined ? [] : [mech("omni-prime", omni)]),
  ]);
  for (const [name, base] of vehicles) {
    const record: VehicleRecord = { ...base, editionId: edition, ...at };
    out[`vehicle-${name}`] = {
      findings: checkVehicle(record, catalog).map(findingLine),
      cost: costFigures(vehicleCost(record, catalog)),
      bv: String(vehicleBattleValue(record, catalog).total),
    };
  }
  const p = { ...proto(), editionId: edition, ...at };
  out.protomech = { findings: checkProto(p, catalog).map(findingLine), cost: costFigures(protoCost(p, catalog)), bv: String(protoBattleValueFor(p, catalog).total) };
  const f = { ...newAeroRecord({ id: "f", unitType: "aerospace-fighter", tons: 50, safeThrust: 5, year: 3060 }, "tw-tm-so"), mounts: [{ id: "a", equipmentId: "medium-laser-is", name: "ML", arc: "NO" }] };
  out.fighter = { findings: checkAero(f, catalog).map(findingLine), cost: costFigures(aeroCost(f, catalog) ?? { total: -1 }), bv: String(aeroBattleValue(f, catalog)?.total ?? -1) };
  const inf = { ...newInfantryRecord({ editionId: edition, motive: "motorized", year: 3060 }, "i"), primary: "inf-auto-rifle-is", ...at };
  out.infantry = { findings: checkInfantry(inf, catalog).map(findingLine), cost: costFigures({ total: infantryCost(inf, catalog).total }), bv: String(infantryBv(inf, catalog).bv ?? -1) };
  const ba = { ...suit(), editionId: edition, ...at };
  out["battle-armor"] = { findings: checkBa(ba, catalog).map(findingLine), cost: costFigures(baCost(ba, catalog)), bv: String(baBattleValue(ba, catalog).total) };
  // An edition whose book lists its platoons and suits (Master Rules, Revised) builds those: the first types of each list, for each tech base and kind of platoon.
  const units = listedUnits(rulesetOf(edition));
  if (units) {
    for (const [i, entry] of units.platoons.entries.slice(0, 3).entries()) {
      const record = { ...newListedInfantry(edition, entry, entry.motive === "jump" ? "clan" : "inner-sphere", i === 1), ...at };
      out[`listed-platoon-${String(i)}`] = { findings: checkInfantry(record, catalog).map(findingLine), cost: costFigures({ total: infantryCost(record, catalog).total }), bv: String(infantryBv(record, catalog).bv ?? -1) };
    }
    for (const [i, entry] of units.suits!.entries.slice(0, 3).entries()) {
      const record = { ...newListedBattleArmor(edition, entry, undefined), ...at };
      out[`listed-suit-${String(i)}`] = { findings: checkBa(record, catalog).map(findingLine), cost: costFigures(baCost(record, catalog)), bv: String(baBattleValue(record, catalog).total) };
    }
  }
  return out;
}

// Rows retaken again on 2026-12-10 for the errata audit (BA Advanced SRM OS weights, BA cutting torch date, BA Clan improved sensors range, MASH slots for small craft and DropShips, the prototype improved jump jet no longer priced, the Manual vehicle flamer at .5, Thumper, Sniper and Long Tom on aerospace and mobile structure units, the targeting computer on fighters).
// Rows retaken on 2026-12-10: only the flight deck, helipad and landing deck rows (six, TO:AUE p. 219) were added.
// Per edition: [count, checksum] of the part lines, the row lines, and the sample lines (every unit's findings, cost and Battle Value).
// Current editions' row checksums retaken on 2026-12-09 (checked: the only change is `ship` added to the capital missile launchers' unit types).
type Golden = Record<string, { parts: [number, string]; rows: [number, string]; units: [number, string] }>;
const GOLDEN: Golden = {
  // Rows retaken on 2026-12-12 for both current editions (GOLDEN_DUMP at the branch point and at the fix pass, diffed): the Arrow IV Miser rows (BattleTechnology issue 21, p. 47) gained the page's rules as data,
  // `hitEffects: { fires: false, rubble: false }` on the weapon and `missSalvage: { share: 0.8, costPerTon: 200 }` and `reloadCostPerTon: 18000` on its rounds. Those two lines are the only ones that moved
  // (same count, parts and sample units as they were); every figure of every other row, and the weight, slots, heat and damage of the Miser, is unchanged.
  // Parts retaken on 2026-12-14: the Pleiades Mechworks pilot suit cockpit (5 tons, full-head ejection, no gyro) is one more part row; the rows and the sample units are unchanged.
  // Rows retaken on 2026-12-15: the Fan-made Conversion Gear row (docs/fan-tro-transformables.md section 7) is the one new row, and its availability moved from 3152 to 3150 so the 3151 Gabion draws no warning; parts and sample units are unchanged.
  // Parts retaken on 2026-12-17 (GOLDEN_DUMP, lines read): stealth armor's slots per body gained the fan-made hexapod's (data/hexapod.ts), the one line that moved in all three editions; rows and sample units are unchanged.
  // Sample units retaken on 2026-12-18 (GOLDEN_DUMP, diffed) in all three editions: automatic Clan CASE read as Mordel reads it (rules/case.ts). The one line that moved is the Clan OmniMech, whose
  // left torso holds only Gauss ammunition and so pays no automatic CASE there; every other unit is unchanged.
  // Rows retaken on 2026-12-19 (GOLDEN_DUMP with and without the change, diffed) for both current editions: the six bridgelayer rows may go on a vehicle, at one slot (TechManual pp. 242 and 344).
  // Those six lines are all that moved; parts and sample units are unchanged.
  // Parts retaken on 2026-12-22 (GOLDEN_DUMP with and without the change, diffed) for both current editions: the Primitive IndustrialMech's cockpit is RetroTech from 2521 on (IO:AE p. 116), so it has dates
  // after 2520. That one line is all that moved; rows and sample units are unchanged.
  // Parts retaken again the same day (GOLDEN_DUMP with and without the change, diffed) for both current editions: an engine holds twice the usual number of compact heat sinks (TO:AUE p. 128).
  // That one line is all that moved; rows and sample units are unchanged.
  "total-warfare": { parts: [83, "e928b7cb1b7a48a0"], rows: [1624, "540cb831e191c0cd"], units: [73, "24f87afc2089c109"] },
  // Rows retaken (bcr-tm only, same count, units unchanged): the Artemis-capable ammunition row feeds the Extended LRM under the Core Rulebook (errata v0.2 p. 5).
  // Rows retaken on 2026-12-15: one more row, the Fan-made Conversion Gear, with availability 3150; parts and sample units are unchanged.
  "bcr-tm": { parts: [83, "e928b7cb1b7a48a0"], rows: [1624, "073706ccd27d19c6"], units: [73, "24f87afc2089c109"] },
  // The sample units were run at 3cab3b2 and at a516340 (a temporary worktree of that commit, the same test file). The current editions were equal. Master Rules, Revised differed by two lines: a "level" error
  // on the tripod and on the Land-Air 'Mech, cited to IO:AE in Advanced's words, that the Level Three slice let through (review 9, T8: a book named only for a weight joined the books the edition plays, and
  // the level check, now on for the edition, asked the body for TechManual's level and not the list's). The fix removes both: every checksum here is a516340's exactly.
  // Parts and rows retaken on 2026-12-07 against the HEAD worktree's lines (GOLDEN_DUMP, diffed): the large engines and the vehicle facts of the fission and fuel cell engines (TO:AUE pp. 119-120), the vehicular
  // Parts retaken again the same day (lines diffed): the large engines and the laser heat sinks gained the page that prints their level, and nothing else moved.
  // jump jets (p. 160), the rows a combat vehicle may now mount with their one item slot (none for the Artemis IV; TechManual pp. 98, 342-343, TO:AUE p. 217, IO:AE p. 215), and the ammunition rows that take
  // their weapon's units (`withAmmoUnits`). Every sample unit's line is as it was. Later the same day the Core Rulebook rows again: the Beagle probe at 2 slots (owner ruling, as Mordel).
  "master-rules-revised": { parts: [20, "c5046424113d8f91"], rows: [276, "e84bceb6453249a2"], units: [89, "472cd2d9363c5def"] },
};

describe("the part overlays, row figures and sample units of the current editions and of Master Rules, Revised at Level Two", () => {
  for (const { id, level } of EDITIONS) {
    it(`${id}: parts, rows and a sample unit of every family`, () => {
      const parts = partLines(id);
      const rows = rowLines(id);
      const units = Object.entries(samples(id, level)).flatMap(([name, d]) => [`${name} cost ${d.cost}`, `${name} bv ${d.bv}`, ...d.findings.map((f) => `${name} ${f}`)]);
      if (process.env.GOLDEN_DUMP) writeFileSync(`${process.env.GOLDEN_DUMP}.${id}.txt`, [`# parts`, ...parts, `# rows`, ...rows, `# units`, ...units].join("\n"));
      expect({ parts: [parts.length, hash(parts)], rows: [rows.length, hash(rows)], units: [units.length, hash(units)] }).toEqual(GOLDEN[id]);
    });
  }
  it("builds every sample unit", () => {
    for (const { id, level } of EDITIONS) expect(Object.keys(samples(id, level)).length).toBeGreaterThanOrEqual(13);
  });
});

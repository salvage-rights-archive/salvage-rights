// What the current editions and Gothic offer and ask of each catalog row, as checksums taken before Master Rules, Revised gained its rules levels
// (plan 9): the rows each offers by level and tech base, the level items of a 'Mech mounting each row, and its lowest level and availability. The
// edition ladder, the lists by level and Maximum Tech's rows must change none of them.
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
import { beforeAll, describe, expect, it } from "vitest";
import { equipmentAvailable } from "./availability";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { MAXIMUM_TECH_REVISED_ROWS } from "../data/equipment/maximum-tech";
import { bipedRecord, mount } from "./fixtures";
import { apocryphalIn } from "../data/rulesets";
import { levelItems, lowestLevelFor } from "./levels";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});
// The rows the catalog held when the checksums were taken: the rows Maximum Tech adds for Master Rules, Revised alone are new, and a test of their own holds them (master-rules-large-engines.test.ts).
// An edition's apocryphal rows (an older book's items it dropped, plan 1998 task 5) are pinned in that task's own test and left out here.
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
  // The vehicular jump jets (TO:AUE p. 160), held by rules/vehicle/heavy-engines-and-jump-jets.test.ts.
  "vehicular-jump-jets-is", "vehicular-jump-jets-clan",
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
  // The fittings of BattleTechnology issues 12, 13 and 15 (ram plate, infantry carriers, myomer whip, second cockpit seat), held by rules/battletechnology-designs.test.ts.
  "ram-plate-is", "foot-infantry-carrier-is", "jump-infantry-carrier-is", "myomer-whip-is", "dual-cockpit-seat-is",
  // The fittings of BattleTechnology issues 16 to 21 and the two Special Editions, held by rules/bt16-21-*.test.ts.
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
  // Conversion gear (docs/fan-tro-transformables.md section 7), held by rules/fan-made-rows.test.ts and ui/fan-tro/FanTroBuilder.test.tsx.
  "conversion-gear-is", "vtolam-jet-booster-is", "tandem-rotor-is", "transformable-bay-infantry-foot-is", "transformable-quarters-steerage-is",
  // Archaeology-TRO fan equipment from dead sites, held by rules/archaeology-tro.test.ts.
  "mini-grenade-is", "mech-grenade-is", "demolition-charge-is", "small-emp-cannon-is", "medium-emp-cannon-is", "large-emp-cannon-is",
  "ground-effect-jump-jets-is", "ammo-screamer-narc-pods-is", "medium-flamer-is", "sampson-heavy-flamer-is", "block-clearer-ultra-heavy-flamer-is", "ultra-ppc-is",
  "mech-buster-light-is", "mech-buster-heavy-is", "ammo-mech-buster-light-is", "ammo-mech-buster-heavy-is",
  "basic-spider-drone-is", "advanced-spider-drone-is", "spider-drone-bomb-module-is", "spider-drone-sensor-module-is", "spider-drone-courier-module-is", "stealth-cloak-is",
]);
const baseline = (edition?: string) => catalog.all().filter((r) => !ADDED_SINCE.has(r.id) && !MAXIMUM_TECH_REVISED_ROWS.some((group) => group.items.some((item) => item.id === r.id)) && (edition === undefined || !apocryphalIn(edition).has(r.id)));
const hash = (lines: string[]) => createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 16);

const LEVELS = ["introductory", "standard", "advanced", "experimental", "licensed-noncanon", "fan-made", "unlimited"] as const;
// Per edition: count and hash of the inner-sphere offer, then of the clan offer, at every level below Unlimited and at Unlimited (Gothic lifts its list there).
type Offer = [number, string, number, string];
const OFFERED: Record<string, { below: Offer; unlimited: Offer }> = {
  "total-warfare": { below: [524, "8cc693c5f97ab738", 635, "1f60ef85b2bb43ba"], unlimited: [524, "8cc693c5f97ab738", 635, "1f60ef85b2bb43ba"] },
  "bcr-tm": { below: [524, "8cc693c5f97ab738", 635, "1f60ef85b2bb43ba"], unlimited: [524, "8cc693c5f97ab738", 635, "1f60ef85b2bb43ba"] },
  gothic: { below: [40, "482b97a0fa19b535", 31, "e4886b0e8d762ed5"], unlimited: [525, "5f8c75cdc6a98a52", 635, "1f60ef85b2bb43ba"] },
};
// Total Warfare and BCR retaken on 2026-12-07 (lines diffed): the Remote Drone Command Console is Advanced, not Experimental (IO:AE p. 84), and nothing else moved.
const ITEMS: Record<string, [number, string, number, string]> = {
  "total-warfare": [1617, "51b186c751174b1c", 6468, "4d07944de7b366e9"],
  "bcr-tm": [1617, "51b186c751174b1c", 6468, "4d07944de7b366e9"],
  gothic: [1624, "718830622192e8d2", 6496, "e696d89c40d610d1"],
};

describe("Master Rules, Revised at Level Two, as it was before the edition had levels", () => {
  it("offers the same rows to a record of each tech base, and finds the same rows available", () => {
    const seen: string[] = [];
    for (const techBase of ["inner-sphere", "clan"] as const) {
      const ids = catalog.offered("master-rules-revised", { techBase, year: null, level: "standard" }).map((r) => r.id).filter((id) => !ADDED_SINCE.has(id)).sort();
      seen.push(`offered ${techBase} ${String(ids.length)} ${hash(ids)}`);
      const record = bipedRecord({ editionId: "master-rules-revised", techBase, year: null, rulesLevel: "standard" });
      const avail = baseline().filter((r) => r.techBase === techBase).map((r) => `${r.id} ${String(equipmentAvailable(r, record, catalog))}`);
      seen.push(`available ${techBase} ${String(avail.length)} ${hash(avail)} ${String(avail.filter((a) => a.endsWith("true")).length)}`);
    }
    expect(seen).toEqual([
      "offered inner-sphere 154 ebf02432f633bd56",
      "available inner-sphere 929 ed816fe89b8b290b 155",
      "offered clan 123 d0b9b1094a1dbef4",
      "available clan 695 80011d4be51d3fc4 124",
    ]);
  });
});

describe("the current editions and Gothic, as they were before Master Rules, Revised had levels", () => {
  for (const edition of Object.keys(OFFERED)) {
    it(`${edition}: the rows offered at every level and tech base`, () => {
      for (const level of LEVELS) {
        for (const [i, techBase] of (["inner-sphere", "clan"] as const).entries()) {
          const ids = catalog.offered(edition, { techBase, year: null, level }).map((r) => r.id).filter((id) => !apocryphalIn(edition).has(id) && !ADDED_SINCE.has(id)).sort();
          const want = OFFERED[edition]![level === "unlimited" ? "unlimited" : "below"];
          expect([level, techBase, ids.length, hash(ids)]).toEqual([level, techBase, want[i * 2], want[i * 2 + 1]]);
        }
      }
    });
    it(`${edition}: the level items, lowest level and availability of a 'Mech mounting each row`, () => {
      const items: string[] = [];
      const lowest: string[] = [];
      for (const row of baseline(edition)) {
        const record = bipedRecord({ editionId: edition, techBase: row.techBase, year: null, rulesLevel: "unlimited", mounts: [mount("m", row.id, "RT", 0)] });
        items.push(`${row.id} ${levelItems(record, catalog).map((i) => `${i.what}:${i.name}:${i.level}`).join(",")}`);
        lowest.push(`${row.id} ${lowestLevelFor(record, catalog)}`);
        for (const level of ["standard", "advanced", "experimental"] as const) lowest.push(`${row.id} ${level} ${String(equipmentAvailable(row, { ...record, rulesLevel: level }, catalog))}`);
      }
      expect([items.length, hash(items), lowest.length, hash(lowest)]).toEqual(ITEMS[edition]);
    });
  }
});

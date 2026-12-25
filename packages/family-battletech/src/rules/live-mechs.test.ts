// Every text-only 'Mech of a site still online is built here as the app builds it, and held to its tonnage and to the Battle Value its page prints.
import { beforeAll, describe, expect, it } from "vitest";
import { LIVE_MECHS, LIVE_MECHS_DIGEST, LIVE_MECHS_WITHOUT_CARD } from "../data/live-mechs";
import { ARCHAEOLOGY_LEADS } from "../data/archaeology-leads";
import { convertClassicMech } from "./as-convert-all";
import { battleValueOf } from "./battle-value";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { fanMechOf, fanOmniMechOf, isFanMech } from "./fan-mechs";
import type { LiveMechsDigest } from "./live-mechs";
import { weights } from "./mech";
import { readDigest } from "./testdata/read-digest";

const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
/** The pages that print one. The Victor's says 1,893; its row says so to the player. */
const PRINTED: Readonly<Record<string, number>> = { "froggie-hbk-6g": 1283, "froggie-vtr-10l2": 1879, "froggie-thunderbolt-iic-3": 1920, "future-caz-1l": 1215, "comstar-rnk-1d": 2423, "comstar-tnt-1a": 1656, "pride-crb-57": 1739,
  "mfuk-axm-2na": 1156, "mfuk-cn9-ylw4": 1327, "mfuk-dreadnought-mk-i": 1204, "mfuk-highlander-iic-uk": 2797, "mfuk-hydra": 1855, "mfuk-jagermech-iic": 2732, "mfuk-jagermech-iic-v2": 2822, "mfuk-mackie-m5k-10e": 1864,
  "mfuk-templar-crg-1g": 1030, "mfuk-warhammer-6-wdr": 2330, "mfuk-iron-bear-prime": 1781, "mfuk-iron-bear-a": 1585, "mfuk-iron-bear-b": 1947, "mfuk-iron-bear-c": 2255, "mfuk-iron-bear-d": 1655, "mfuk-iron-bear-e": 1857,
  "mfuk-lykophos-prime": 2647, "mfuk-lykophos-a": 2729, "mfuk-lykophos-b": 2961, "mfuk-lykophos-c": 3133, "mfuk-tree-frog-prime": 1533, "mfuk-tree-frog-a": 1502, "mfuk-tree-frog-b": 1326, "mfuk-tree-frog-c": 1585,
  "mfuk-tree-frog-d": 1935, "mfuk-wind-coyote-prime": 1593, "mfuk-wind-coyote-a": 1391, "mfuk-wind-coyote-b": 1593, "mfuk-wind-coyote-c": 1434, "mfuk-wind-coyote-d": 1369, "mfuk-wind-coyote-e": 1616, "mfuk-wotan-prime": 2582,
  "mfuk-wotan-a": 2603, "mfuk-wotan-b": 1996, "mfuk-wotan-c": 2706, "oldbt-shd-2l": 936, "oldbt-mad-cat-ghost": 2351,
  // MechForce UK prints the C3 computer apart: 1,526 and 259, 2,012 and 293, 1,744 and 274, 1,661 and 339.
  "mfuk-full-metal-jacket-mk-iii": 1785, "mfuk-ironclad-mk-ii": 2305, "mfuk-katyusha-1b": 2018, "mfuk-rifleman-ii-a": 2000,
  // The workshop of btbooks.ru prints 1,606 and 1,272 for the Epicyon A and D; their rows say so.
  "btbooks-hor-2r": 1140, "btbooks-hor-2a2": 1195, "btbooks-zeu-6a2": 1289, "btbooks-zeu-6r": 1319, "btbooks-zeu-7s2": 1378, "btbooks-zeu-7y2": 1564, "btbooks-zeu-8s2": 1648,
  "btbooks-taskmaster-tsemp": 2016, "btbooks-tsm-5x": 1483, "btbooks-tsk-a1": 1619, "btbooks-tsk-a2": 1254, "btbooks-tsk-a1s": 1810, "btbooks-arc-2rg": 1432, "btbooks-lhy-1x": 1210,
  "btbooks-lhy-2x": 1473, "btbooks-hls-01": 1405, "btbooks-hls-02": 1332, "btbooks-hls-01a": 1401, "btbooks-hls-02j": 1518, "btbooks-lgb-01t": 2183, "btbooks-lgb-02t": 2349, "btbooks-scr-01": 2688,
  "btbooks-scr-02": 2800, "btbooks-scr-03": 2205, "btbooks-scr-04": 2251, "btbooks-scr2-01": 2539, "btbooks-scr2-02a": 2399, "btbooks-scr2-02e": 2467, "btbooks-scr2-04r": 2552,
  "btbooks-swd-01m": 986, "btbooks-bbb-01": 1062, "btbooks-bbb-02": 867, "btbooks-bbb-03": 1253, "btbooks-bbb-x": 1012, "btbooks-plx-01": 2713, "btbooks-ifq-01": 2382, "btbooks-ksh-t01": 1698, "btbooks-ksh-t02": 1979, "btbooks-ksh-t03": 1783, "btbooks-ksh-t04": 1589, "btbooks-slm-01": 2435,
  "btbooks-rmj-1t": 1155, "btbooks-rmj-2t": 1449, "btbooks-rmj-3t": 1154, "btbooks-rmj-4t": 1262, "btbooks-epicyon-prime": 1678, "btbooks-epicyon-a": 1604, "btbooks-epicyon-b": 1510,
  "btbooks-epicyon-c": 1278, "btbooks-epicyon-d": 1270,
  // The rows of tro42.com that differ from their pages give both figures (below).
  "tro42-dsca-is-agamemnon1-prime": 2059, "tro42-dsca-is-agamemnon1-a": 1778, "tro42-dsca-is-agamemnon1-b": 1452, "tro42-dsca-is-agamemnon1-d": 1690, "tro42-dsca-is-arbalest1": 1116, "tro42-dsca-is-awesome1-prime": 1520,
  "tro42-dsca-is-awesome1-a": 1370, "tro42-dsca-is-awesome1-b": 1461, "tro42-dsca-is-battlefury1-prime": 1578, "tro42-dsca-is-battlefury1-a": 1555, "tro42-dsca-is-battlefury1-b": 1663, "tro42-dsca-is-battlefury1-c": 1255,
  "tro42-dsca-is-battlefury1-e": 1167, "tro42-dsca-is-catapult1-prime": 1524, "tro42-dsca-is-catapult1-b": 1355, "tro42-dsca-is-catapult1-c": 1250, "tro42-dsca-is-catapult1-d": 1416, "tro42-dsca-is-crab1": 946,
  "tro42-dsca-is-crab2": 1192, "tro42-dsca-is-cruncher1": 1289, "tro42-dsca-is-dionysus1": 827, "tro42-dsca-is-halberd1-prime": 2311, "tro42-dsca-is-halberd1-a": 1731, "tro42-dsca-is-halberd1-b": 1665,
  "tro42-dsca-is-halberd1-c": 1857, "tro42-dsca-is-halberd1-d": 1763, "tro42-dsca-is-hunchback1-prime": 1204, "tro42-dsca-is-hunchback1-a": 1057, "tro42-dsca-is-hunchback1-b": 1011, "tro42-dsca-is-hunchback1-c": 1120,
  "tro42-dsca-is-jagermech1-prime": 1273, "tro42-dsca-is-jagermech1-a": 1319, "tro42-dsca-is-jagermech1-b": 1326, "tro42-dsca-is-jagermech1-c": 1243, "tro42-dsca-is-jagermech1-d": 1515, "tro42-dsca-is-jagermech1-e": 1389,
  "tro42-dsca-is-nemesis1": 956, "tro42-dsca-is-quickdraw1-prime": 1361, "tro42-dsca-is-quickdraw1-a": 1129, "tro42-dsca-is-quickdraw1-b": 1372, "tro42-dsca-is-quickdraw1-c": 1288, "tro42-dsca-is-shadowhawk1-prime": 1424,
  "tro42-dsca-is-shadowhawk1-a": 1250, "tro42-dsca-is-shadowhawk1-b": 1721, "tro42-dsca-is-shirotachi1-prime": 1497, "tro42-dsca-is-shirotachi1-a": 1507, "tro42-dsca-is-shirotachi1-c": 1647, "tro42-dsca-is-shirotachi1-d": 1819,
  "tro42-dsca-is-sidewinder1-prime": 1283, "tro42-dsca-is-sidewinder1-b": 1345, "tro42-dsca-is-sidewinder1-c": 1254, "tro42-dsca-is-sidewinder1-d": 1474, "tro42-dsca-is-skirmisher1": 1712, "tro42-dsca-is-skirmisher2": 1488,
  "tro42-dsca-is-stingray1": 1089, "tro42-dsca-is-thunderbolt1-prime": 1344, "tro42-dsca-is-thunderbolt1-a": 1350, "tro42-dsca-is-thunderbolt1-b": 1501, "tro42-dsca-is-thunderbolt1-c": 1403, "tro42-dsca-is-zalmoxis1": 1324,
  "tro42-dsca-clan-crab1": 1587, "tro42-dsca-clan-mongoose2c1-prime": 1333, "tro42-dsca-clan-mongoose2c1-a": 1494, "tro42-dsca-clan-supernova1-prime": 2677, "tro42-dsca-clan-supernova1-a": 2624, "tro42-dsca-clan-supernova1-b": 2236,
  "tro42-dsca-clan-supernova1-c": 2836, "tro42-dsca-clan-supernova1-d": 2979, "tro42-dsca-clan-supernova1-e": 2448, "tro42-dsca-clan-uziel1": 2456, "tro42-dsca-is-supercrusader1": 1305, "tro42-dsca-is-supermarauder1": 1484,
  "tro42-dsca-is-superphoenixhawk1-a": 1289, "tro42-dsca-is-superphoenixhawk1-b": 1510, "tro42-humor-emperorpenguin1": 1922, "tro42-humor-penguin1": 1201, "tro42-l1-40jonkers": 596, "tro42-l1-ard-6u-arondight": 805,
  "tro42-l1-ntp-n2-antipode1": 1299, "tro42-l1-nx-1b-nyx": 573, "tro42-l1-spw-w2-sparrow": 632, "tro42-l1-turquoise1": 1259, "tro42-l1-vng-g4-vanguard1": 1012, "tro42-l1-backlash1": 615, "tro42-l1-domino1": 975,
  "tro42-l1-domino2": 1122, "tro42-l1-magus1": 927, "tro42-l1-vanth1": 933, "tro42-l2c-45stenner": 1904, "tro42-l2c-furious-penguin1": 845, "tro42-l2c-greywolf1-prime": 2300, "tro42-l2c-greywolf1-a": 2098,
  "tro42-l2c-greywolf1-b": 2217, "tro42-l2c-greywolf1-c": 1825, "tro42-l2c-greywolf1-d": 2257, "tro42-l2c-heretic1": 2331, "tro42-l2c-keres1": 1124, "tro42-l2c-lineman1": 2136, "tro42-l2c-misthunter1-prime": 1669,
  "tro42-l2c-misthunter1-a": 739, "tro42-l2c-misthunter1-c": 1115, "tro42-l2c-misthunter1-d": 1697, "tro42-l2c-misthunter1-e": 1099, "tro42-l2c-tigershark1-prime": 2473, "tro42-l2c-tigershark1-a": 2315,
  "tro42-l2c-tigershark1-b": 2162, "tro42-l2c-tigershark1-c": 1912, "tro42-l2c-tigershark1-d": 2396, "tro42-l2c-wolfling1": 1703, "tro42-l2is-35sidekick": 1015, "tro42-l2is-65duster": 1232, "tro42-l2is-basilisk1": 643,
  "tro42-l2is-black-widow-bw-7a": 1277, "tro42-l2is-gk-7-n-gecko": 905, "tro42-l2is-aura1": 1285, "tro42-l2is-crimsoneagle1": 1140, "tro42-l2is-flanker1-prime": 893, "tro42-l2is-flanker1-b": 792, "tro42-l2is-flanker1-c": 957,
  "tro42-l2is-flanker1-d": 999, "tro42-l2is-flanker1-f": 1050, "tro42-l2is-kestrel1": 1139, "tro42-l2is-mosquito1": 757, "tro42-l2is-pagan1": 1219, "tro42-l2is-phalanx1": 1444, "tro42-l2is-rioteer1": 366,
  "tro42-l2is-stormtrooper1": 966, "tro42-l2is-wolverine1-prime": 1171, "tro42-l2is-wolverine1-a": 1481, "tro42-l2is-wolverine1-c": 1140, "tro42-dsca-is-locust1": 414, "tro42-l1-half-cat1": 655, "tro42-l1-hotei1": 1130,
  "tro42-l1-mangonel1": 875, "tro42-l1-mechjager1": 912, "tro42-l2c-frankenstein1": 2223, "tro42-l2c-philistine1": 1969, "tro42-l2c-roadrunner1": 778, "tro42-l2c-shortbow1": 1966, "tro42-l2is-blitz1": 1273,
  "tro42-l2is-chariot1": 1147, "tro42-l2is-gremlin1": 858, "tro42-l2is-hopper1": 730, "tro42-l2is-ryksein1": 1018, "tro42-l2is-zealot1": 1487, "tro42-humor-shaft1": 1260, "tro42-l2is-50slingshot": 892,
  "tro42-dsca-is-loki1-alpha": 1251, "tro42-dsca-is-loki1-charlie": 1021, "tro42-l2c-nova-wolf1-prime": 3038, "tro42-l2c-nova-wolf1-alpha": 3004, "tro42-l2c-nova-wolf1-beta": 3284, "tro42-l2c-nova-wolf1-charlie": 3150,
  "tro42-l2c-nova-wolf1-delta": 2921, "tro42-l3-clydesdale1": 2261, "tro42-l3-cockroach1": 589, "tro42-l2is-serpent1-prime": 1399, "tro42-l2is-serpent1-a": 1155, "tro42-l2is-serpent1-b": 1293, "tro42-l2is-serpent1-c": 1487,
  "tro42-l2is-serpent1-d": 1111, "tro42-l2is-serpent1-e": 1434,
  // The UberUrbie Brigade's and BattleTech Industries'.
  "tro42-pub-uberurbie": 535, "tro42-pub-rac-of-lam1": 719, "tro42-pub-urb-lite": 133, "tro42-pub-umr2-omni-prime": 874, "tro42-pub-umr2-omni-a": 900, "tro42-pub-umr2-omni-b": 801,
  "tro42-pub-umr2-omni-c": 946, "tro42-pub-umr2-omni-d": 947, "tro42-pub-u2c-omni-prime": 1245, "tro42-pub-u2c-omni-a": 1429, "tro42-pub-u2c-omni-b": 1309, "tro42-pub-u2c-omni-c": 1523,
  "tro42-pub-u2c-omni-d": 1535, "tro42-industries-osiris": 889,
};

/** All the unit files are in one large digest: read once, not once for every 'Mech. */
const files = readDigest<LiveMechsDigest>(LIVE_MECHS_DIGEST);
const readOnce = <T,>(id: string): Promise<T> => (id === LIVE_MECHS_DIGEST ? (files as Promise<unknown> as Promise<T>) : readDigest<T>(id));
/** The rows in four parts, each a test with its own time limit. */
const PART = Math.ceil(LIVE_MECHS.length / 4);
const PARTS = [0, 1, 2, 3].map((part) => ({ part: part + 1, rows: LIVE_MECHS.slice(part * PART, (part + 1) * PART) }));

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
}, 60_000);

describe("the text-only 'Mechs of sites still online", () => {
  it("has a unit file for each and no e-mail address", async () => {
    const { mechs } = await files;
    expect(PARTS.flatMap(({ rows }) => rows)).toEqual(LIVE_MECHS);
    expect(Object.keys(mechs)).toEqual(LIVE_MECHS.map((row) => row[0]));
    expect(JSON.stringify([mechs, LIVE_MECHS])).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
    // A site whose one design has no card is in Classic alone.
    for (const [id, , , , site] of LIVE_MECHS) expect(ARCHAEOLOGY_LEADS.find((lead) => lead.id === site.id)?.builtIn, id).toEqual(expect.arrayContaining(LIVE_MECHS_WITHOUT_CARD.has(id) ? ["Classic"] : ["Classic", "Alpha Strike"]));
  });

  it.each(PARTS)("gives 'Mechs that weigh what they should, break no rule, have a complete card and name their page (part $part of 4)", async ({ rows }) => {
    for (const [id, , , tons, site, page, , remark, unused = 0] of rows) {
      expect(isFanMech(id)).toBe(true);
      const record = await fanMechOf(id, catalog, readOnce);
      if (record === undefined) throw new Error(id);
      const conversion = convertClassicMech(record, catalog);
      expect([id, weights(record, catalog.factsOf).total]).toEqual([id, tons - unused]);
      expect([id, runChecks(record, catalog).filter((finding) => finding.level === "error").map((finding) => finding.message)]).toEqual([id, []]);
      expect([id, conversion.findings.some((finding) => BLOCKS.includes(finding.code))]).toEqual([id, LIVE_MECHS_WITHOUT_CARD.has(id)]);
      expect([id, (conversion.unit.card.pv ?? 0) > 0]).toEqual([id, !LIVE_MECHS_WITHOUT_CARD.has(id)]);
      if (PRINTED[id] !== undefined) expect([id, battleValueOf(record, catalog).total]).toEqual([id, PRINTED[id]]);
      expect(record.notes["overview"]).toContain(page);
      const counted = /and we count ([\d,]+)/.exec(remark ?? "")?.[1];
      if (counted !== undefined) expect([id, battleValueOf(record, catalog).total.toLocaleString("en-US")]).toEqual([id, counted]);
      expect([id, record.rulesLevel]).toEqual([id, site.joke === true ? "unlimited" : "fan-made"]);
    }
  });

  it("gives each OmniMech as one unit, by its own id and by the id of any of its configurations", async () => {
    const omnis = new Map<string, string[]>();
    for (const [id, , , , , , , , , omni] of LIVE_MECHS) if (omni !== undefined) omnis.set(omni, [...(omnis.get(omni) ?? []), id]);
    expect([...omnis].map(([omni, ids]) => [omni, ids.length])).toEqual([
      ["mfuk-hades", 7],
      ["mfuk-iron-bear", 6],
      ["mfuk-lykophos", 4],
      ["mfuk-tree-frog", 5],
      ["mfuk-wind-coyote", 6],
      ["mfuk-wotan", 5],
      ["mfuk-timber-wolf", 2],
      ["oldbt-steam-hammer", 5],
      ["oldbt-mad-cat", 3],
      ["btbooks-epicyon", 6],
      ["tro42-dsca-is-agamemnon1", 5],
      ["tro42-dsca-is-awesome1", 4],
      ["tro42-dsca-is-battlefury1", 6],
      ["tro42-dsca-is-catapult1", 5],
      ["tro42-dsca-is-halberd1", 6],
      ["tro42-dsca-is-hunchback1", 5],
      ["tro42-dsca-is-jagermech1", 6],
      ["tro42-dsca-is-quickdraw1", 5],
      ["tro42-dsca-is-shadowhawk1", 4],
      ["tro42-dsca-is-shirotachi1", 5],
      ["tro42-dsca-is-shuriken1", 4],
      ["tro42-dsca-is-sidewinder1", 5],
      ["tro42-dsca-is-thunderbolt1", 5],
      ["tro42-dsca-clan-mongoose2c1", 4],
      ["tro42-dsca-clan-supernova1", 6],
      ["tro42-dsca-is-superphoenixhawk1", 3],
      ["tro42-l2c-greywolf1", 5],
      ["tro42-l2c-misthunter1", 6],
      ["tro42-l2c-tigershark1", 5],
      ["tro42-l2c-tomahawk1", 9],
      ["tro42-l2c-veloceraptor1", 2],
      ["tro42-l2is-garnet-gnt-1o", 4],
      ["tro42-l2is-intruder1", 2],
      ["tro42-l2is-flanker1", 7],
      ["tro42-l2is-wolverine1", 4],
      ["tro42-dsca-is-loki1", 5],
      ["tro42-l2c-nova-wolf1", 6],
      ["tro42-l2is-serpent1", 6],
      ["tro42-pub-umr2-omni", 5],
      ["tro42-pub-u2c-omni", 5],
    ]);
    for (const [omni, ids] of omnis) {
      const whole = await fanOmniMechOf(omni, catalog, readOnce);
      expect([omni, whole?.configurationId, whole?.chassis.configurations.map((one) => one.id)]).toEqual([omni, undefined, ids]);
      expect((await fanOmniMechOf(ids[1] ?? "", catalog, readOnce))?.configurationId).toBe(ids[1]);
      const mounts = (whole?.chassis.configurations ?? []).flatMap((one) => one.mounts.map((mount) => mount.id));
      expect([omni, new Set(mounts).size]).toEqual([omni, mounts.length]);
    }
  });
});

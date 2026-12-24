// Every text-only 'Mech of a site still online is built here as the app builds it, and held to its tonnage and to the Battle Value its page prints.
import { beforeAll, describe, expect, it } from "vitest";
import { BTBOOKS_WITHOUT_CARD } from "../data/btbooks-mechs";
import { LIVE_MECHS, LIVE_MECHS_DIGEST } from "../data/live-mechs";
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
};

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
}, 60_000);

describe("the text-only 'Mechs of sites still online", () => {
  it("has a unit file for each and no e-mail address", async () => {
    const { mechs } = await readDigest<LiveMechsDigest>(LIVE_MECHS_DIGEST);
    expect(Object.keys(mechs)).toEqual(LIVE_MECHS.map((row) => row[0]));
    expect(JSON.stringify([mechs, LIVE_MECHS])).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
    for (const [, , , , site] of LIVE_MECHS) expect(ARCHAEOLOGY_LEADS.find((lead) => lead.id === site.id)?.builtIn).toEqual(["Classic", "Alpha Strike"]);
  });

  it("gives 'Mechs that weigh what they should, break no rule, have a complete card and name their page", async () => {
    for (const [id, , , tons, , page, , , unused = 0] of LIVE_MECHS) {
      expect(isFanMech(id)).toBe(true);
      const record = await fanMechOf(id, catalog, readDigest);
      if (record === undefined) throw new Error(id);
      const conversion = convertClassicMech(record, catalog);
      expect([id, weights(record, catalog.factsOf).total]).toEqual([id, tons - unused]);
      expect([id, runChecks(record, catalog).filter((finding) => finding.level === "error").map((finding) => finding.message)]).toEqual([id, []]);
      expect([id, conversion.findings.some((finding) => BLOCKS.includes(finding.code))]).toEqual([id, BTBOOKS_WITHOUT_CARD.has(id)]);
      expect([id, (conversion.unit.card.pv ?? 0) > 0]).toEqual([id, !BTBOOKS_WITHOUT_CARD.has(id)]);
      if (PRINTED[id] !== undefined) expect([id, battleValueOf(record, catalog).total]).toEqual([id, PRINTED[id]]);
      expect(record.notes["overview"]).toContain(page);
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
    ]);
    for (const [omni, ids] of omnis) {
      const whole = await fanOmniMechOf(omni, catalog, readDigest);
      expect([omni, whole?.configurationId, whole?.chassis.configurations.map((one) => one.id)]).toEqual([omni, undefined, ids]);
      expect((await fanOmniMechOf(ids[1] ?? "", catalog, readDigest))?.configurationId).toBe(ids[1]);
      const mounts = (whole?.chassis.configurations ?? []).flatMap((one) => one.mounts.map((mount) => mount.id));
      expect([omni, new Set(mounts).size]).toEqual([omni, mounts.length]);
    }
  });
});

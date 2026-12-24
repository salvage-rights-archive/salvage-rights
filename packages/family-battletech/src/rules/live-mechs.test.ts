// Every text-only 'Mech of a site still online is built here as the app builds it, and held to its tonnage and to the Battle Value its page prints.
import { beforeAll, describe, expect, it } from "vitest";
import { LIVE_MECHS, LIVE_MECHS_DIGEST } from "../data/live-mechs";
import { ARCHAEOLOGY_LEADS } from "../data/archaeology-leads";
import { convertClassicMech } from "./as-convert-all";
import { battleValueOf } from "./battle-value";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { fanMechOf, isFanMech } from "./fan-mechs";
import type { LiveMechsDigest } from "./live-mechs";
import { weights } from "./mech";
import { readDigest } from "./testdata/read-digest";

const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
/** The pages that print one. The Victor's says 1,893; its row says so to the player. */
const PRINTED: Readonly<Record<string, number>> = { "froggie-hbk-6g": 1283, "froggie-vtr-10l2": 1879, "froggie-thunderbolt-iic-3": 1920, "future-caz-1l": 1215, "comstar-rnk-1d": 2423, "comstar-tnt-1a": 1656 };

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
      expect([id, conversion.findings.filter((finding) => BLOCKS.includes(finding.code)).map((finding) => finding.message)]).toEqual([id, []]);
      expect(conversion.unit.card.pv ?? 0).toBeGreaterThan(0);
      if (PRINTED[id] !== undefined) expect([id, battleValueOf(record, catalog).total]).toEqual([id, PRINTED[id]]);
      expect(record.notes["overview"]).toContain(page);
    }
  });
});

// Every vehicle of Technical Readout 2830 is built here as the app builds it, and held to its tonnage and to the Battle Value the book prints (the old system's).
import { beforeAll, describe, expect, it } from "vitest";
import { CLAN_2830_DIGEST, CLAN_2830_UNITS } from "../data/clan-2830";
import { convertClassicVehicle } from "./as-convert-all";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import type { Clan2830Digest } from "./clan-2830";
import { fanVehicleOf, isFanVehicle } from "./fan-vehicles";
import { readDigest } from "./testdata/read-digest";
import { vehicleBattleValue } from "./vehicle/battle-value";
import { checkVehicle } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";

/** Tons our rounding leaves over. */
const LEFT_OVER: Readonly<Record<string, number>> = { gabriel: 0.06, chaparral: 0.5, "padilla-heavy-artillery-tank": 0.5, "icaza-heavy-support": 0.5, rhino: 0.5, "swatter-flak-tank": 1, "alacorn-heavy-tank": 0.5, "hell-fire-main-battle-tank": 0.5 };
const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
/** The Battle Value the book prints, by the end of the design's id. */
// The Mobile Hyperpulse Generator Command's is the new system's, which its sheet prints too.
const PRINTED: Readonly<Record<string, number>> = {
  "gabriel": 389, "ripper": 1549, "beagle": 683, "thief-scout-tank": 457, "maultier-ii": 500, "packrat-lrpv": 511, "rotunda": 387, "infantry-support-weapons-carrier": 434,
  "j-edgar": 1152, "nightshade": 2175, "coolant-truck": 78, "cyrano": 3164, "karnov-ur-transport": 293, "hunter-light-support-tank": 836, "lightning": 1277, "striker": 865,
  "zephyr": 980, "goblin": 763, "artic-wind": 1609, "chaparral": 785, "condor": 1182, "kanga-2": 1715, "vedette": 417, "mobile-hyperpulse-generator-command": 765,
  "mongoose": 1244, "thor": 580, "ac-2-carrier": 454, "bulldog": 791, "demon": 1177, "srm-carrier": 1237, "lrm-carrier": 1370, "manticore": 1241, "marksman": 478, "hades":
  583, "magi": 1216, "burke": 1177, "padilla-heavy-artillery-tank": 974, "von-luckner": 1511, "demolisher-mk-ii": 1530, "fury": 997, "icaza-heavy-support": 1295, "rhino":
  1684, "schrek-ppc-carrier": 1217, "steel-horse-heavy-pursuit-tank": 931, "swatter-flak-tank": 1314, "alacorn-heavy-tank": 1767, "ontos": 1231, "puma": 1753,
  "strum-tigre": 1175, "hell-fire-main-battle-tank": 1478,
};
/** Where ours is not the book's: the Kanga's experimental gun is worth far more on its sheet than on the Hell Fire's. */
const APART = { "kanga-2": [1367, 1715] };

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
}, 60_000);

describe("the vehicles of Technical Readout 2830", () => {
  it("have one build each and no e-mail address", async () => {
    const { vehicles } = await readDigest<Clan2830Digest>(CLAN_2830_DIGEST);
    const ids = CLAN_2830_UNITS.map((row) => row[0]);
    expect(new Set(ids).size).toBe(50);
    expect(Object.keys(vehicles).sort()).toEqual([...ids].sort());
    expect(JSON.stringify(vehicles)).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
  });

  it("build at their tonnage, break no rule, and have a complete card", async () => {
    const wrong: unknown[] = [];
    for (const [id, chassis, tons] of CLAN_2830_UNITS) {
      const record = await fanVehicleOf(id, catalog, readDigest);
      if (record === undefined) throw new Error(id);
      const conversion = convertClassicVehicle(record, catalog);
      const found = {
        name: `${record.name.chassis} ${record.name.model}`,
        left: Math.round((tons - (vehicleTally(record, catalog).total ?? 0)) * 100) / 100,
        // Weight our rounding leaves over is no fault in a design; its note tells of it.
        errors: checkVehicle(record, catalog).filter((finding) => finding.level === "error" && !/ (?:is|are) not used/.test(finding.message)).map((finding) => finding.message),
        blocked: conversion.findings.filter((finding) => BLOCKS.includes(finding.code)).map((finding) => finding.message),
        card: (conversion.unit.card.pv ?? 0) > 0,
        level: record.rulesLevel,
      };
      if (JSON.stringify(found) !== JSON.stringify({ name: `${chassis} 2830`, left: LEFT_OVER[id.slice("clan2830-".length)] ?? 0, errors: [], blocked: [], card: true, level: "fan-made" })) wrong.push([id, found]);
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  it("come to the Battle Value the book prints", async () => {
    const apart: Record<string, unknown> = {};
    for (const [id] of CLAN_2830_UNITS) {
      const record = await fanVehicleOf(id, catalog, readDigest);
      const ours = record === undefined ? 0 : (vehicleBattleValue(record, catalog).total ?? 0);
      const end = id.slice("clan2830-".length);
      if (ours !== PRINTED[end]) apart[end] = [ours, PRINTED[end]];
    }
    expect(apart).toEqual(APART);
  }, 120_000);

  it("name their author and link the book, which is still online", async () => {
    const notes = (await fanVehicleOf("clan2830-gabriel", catalog, readDigest))?.notes["notes"];
    expect(notes).toContain("Designed by James Shirley");
    expect(notes).toContain("https://battletech.cavaliercavalry.com/documents/tro2830.pdf");
  });

  it("are told from any other id", async () => {
    expect(isFanVehicle("clan2830-gabriel")).toBe(true);
    expect(isFanVehicle("gabriel")).toBe(false);
    expect(await fanVehicleOf("gabriel", catalog, readDigest)).toBeUndefined();
  });
});

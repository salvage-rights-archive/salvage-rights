// Every 'Mech of the Dragon's Hobbies site is built here as the app builds it, and held to the tonnage and the Battle Value its page prints.
import { beforeAll, describe, expect, it } from "vitest";
import { DRAGONS_HOBBIES_DIGEST, HEDGEHOG_ID } from "../data/dragons-hobbies";
import { DRAGONS_HOBBIES_OMNIS, DRAGONS_HOBBIES_UNITS } from "../data/dragons-hobbies-units";
import { convertClassicMech } from "./as-convert-all";
import { battleValueOf } from "./battle-value";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { runChecks } from "./checks";
import { dragonsHobbiesMechOf, dragonsHobbiesOmniOf } from "./dragons-hobbies";
import type { DragonsHobbiesDigest } from "./dragons-hobbies";
import { layout, weights } from "./mech";
import { configurationTitle } from "./omni";
import { readDigest } from "./testdata/read-digest";

/** The Battle Value each page prints, by the end of the design's id. */
const PRINTED: Readonly<Record<string, number>> = {
  "andraus-havoc": 2574, "angry-panda-red-panda": 1937, "arcangel-777": 2221, "balrog-blr-1g-a1": 1338, "bastage": 1802, "bastage-alpha": 1803, "bear": 1575,
  "behemoth-efm": 2398, "beowulf-beo-df": 1174, "beowulf-iic": 2288, "beowulf-iic-2": 2439, "bizy-bear-mean-bear": 1120, "blaster-rfl-3n-b2": 868,
  "bulldog-blr-1g-b2": 1703, "conjurer-hellhound-dw101": 1598, "corvis-d1": 1419, "deathsman": 1974, "dreadnok-ripper": 1849, "gentle-ben-101a": 2390,
  "guillotine-iic-efm": 1846, "hellbringer-loki-c-efm": 2137, "joker-a1": 2088, "kill-n-u": 2524, "knight-l26": 2482, "knight-m41": 2505, "litemite": 1424,
  "maximum": 1282, "maxus-minimus": 1248, "mega-death-monster": 2453, "mooch-shd-2h-m1": 1560, "mortem-cbk": 1749, "nightmare-stg-3r-n1": 208, "number5-blr-1g-n5": 906,
  "orion-iic-dw102": 2607, "orlowski-rlw-sk1": 1141, "ozark": 1569, "phantom-efm": 1371, "rat-kingpin": 1598, "rat-rt-a1": 961, "scrappy-scr-a1": 992,
  "squee-sq-10": 981, "squee-sq-11": 1241, "squee-sq-12": 1111, "squee-sq-a": 995, "squee-sq-a1": 1061, "stalker-lumber": 1698, "stone-dragon-prime": 3339,
  "stone-rhino-behemoth-dw6225": 2586, "stooping-hawk-d-efm": 1769, "swifty": 1626, "thunderhead-turtle": 2129, "tower": 3009, "tower-a": 2484, "tyny": 636,
  "vulcan-iic-efm": 1358, "warhammer-whm-6d1": 1198, "warhammer-whm-6d2": 1449, "werewolf-iic-efm": 1540, "werewolf-tracker": 1761, "whisper-wsp-1a-l1": 216,
  "yogi": 1581,
};
/** Where ours is not the page's: three pages count an anti-missile system for less, and the Stone Rhino's did not take its Hedgehog pods for explosive ammunition. */
const APART: Readonly<Record<string, number>> = { bastage: 23, "beowulf-beo-df": 18, "dreadnok-ripper": 23, "stone-rhino-behemoth-dw6225": -24 };

const PREFIX = "dragonshobbies-";
const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
}, 60_000);

describe("the 'Mechs of the Dragon's Hobbies site", () => {
  it("have one unit file each, a designer, and no e-mail address", async () => {
    const { mechs } = await readDigest<DragonsHobbiesDigest>(DRAGONS_HOBBIES_DIGEST);
    const ids = DRAGONS_HOBBIES_UNITS.map((row) => row[0]);
    expect(new Set(ids).size).toBe(61);
    expect(Object.keys(mechs).sort()).toEqual([...ids].sort());
    expect(DRAGONS_HOBBIES_UNITS.filter((row) => row[4].trim() === "")).toEqual([]);
    expect(JSON.stringify([DRAGONS_HOBBIES_UNITS, mechs])).not.toMatch(/[\w.]+@[\w-]+\.\w+/);
  });

  it("build at their tonnage less what the page leaves unused, break no rule, and have a complete card", async () => {
    const wrong: unknown[] = [];
    for (const [id, chassis, model, tons, , , unused] of DRAGONS_HOBBIES_UNITS) {
      const record = await dragonsHobbiesMechOf(id, catalog, readDigest);
      if (record === undefined) throw new Error(id);
      const { conflicts, unplaced, overflow } = layout(record, catalog.factsOf);
      const conversion = convertClassicMech(record, catalog);
      const found = {
        name: [record.name.chassis, record.name.model],
        tons: record.tons,
        weight: Math.round((weights(record, catalog.factsOf).total ?? 0) * 100) / 100,
        misplaced: conflicts.length + unplaced.length + overflow.length,
        unknown: record.mounts.filter((mount) => mount.equipmentId === undefined).length,
        errors: runChecks(record, catalog).filter((finding) => finding.level === "error").map((finding) => finding.message),
        card: (conversion.unit.card.pv ?? 0) > 0 && !conversion.findings.some((finding) => BLOCKS.includes(finding.code)),
        level: record.rulesLevel,
        credited: "source" in record,
      };
      const wanted = { name: [chassis, model], tons, weight: tons - unused, misplaced: 0, unknown: 0, errors: [], card: true, level: "fan-made", credited: false };
      if (JSON.stringify(found) !== JSON.stringify(wanted)) wrong.push([id, found]);
    }
    expect(wrong).toEqual([]);
  }, 120_000);

  it("come to the Battle Value their pages print, but for the ones we know of", async () => {
    const apart: Record<string, number> = {};
    for (const [id] of DRAGONS_HOBBIES_UNITS) {
      const record = await dragonsHobbiesMechOf(id, catalog, readDigest);
      const end = id.slice(PREFIX.length);
      const by = (record === undefined ? 0 : battleValueOf(record, catalog).total ?? 0) - (PRINTED[end] ?? 0);
      if (by !== 0) apart[end] = by;
    }
    expect(apart).toEqual(APART);
  }, 120_000);

  it("name their designer and link their page, which is still online", async () => {
    const overview = (await dragonsHobbiesMechOf(`${PREFIX}gentle-ben-101a`, catalog, readDigest))?.notes["overview"];
    expect(overview).toContain("Designed by Dave Wright");
    expect(overview).toContain("http://www.dragonshobbies.com/battletechnical/mech/gentle_ben_101a.html");
  });

  it("carry the Hedgehog as an item we know, on the two designs that have it", async () => {
    const carriers: string[] = [];
    for (const [id] of DRAGONS_HOBBIES_UNITS) {
      const record = await dragonsHobbiesMechOf(id, catalog, readDigest);
      if (record?.mounts.some((mount) => mount.equipmentId?.startsWith(HEDGEHOG_ID) === true) === true) carriers.push(id.slice(PREFIX.length));
    }
    expect(carriers).toEqual(["gentle-ben-101a", "stone-rhino-behemoth-dw6225"]);
  }, 60_000);

  it("give an OmniMech as one unit, with each layout under the name its page gives it", async () => {
    const seen: unknown[] = [];
    for (const [id, layouts] of DRAGONS_HOBBIES_OMNIS) {
      const omni = await dragonsHobbiesOmniOf(id, catalog, readDigest);
      expect(omni?.chassis.primaryId).toBe(layouts[0]);
      expect((await dragonsHobbiesOmniOf(layouts[0] ?? "", catalog, readDigest))?.configurationId).toBe(layouts[0]);
      seen.push([omni?.chassis.name.chassis, omni?.chassis.configurations.map(configurationTitle)]);
    }
    expect(seen).toEqual([["Bastage", ["Primary", "Alpha"]], ["Joker", ["A1"]], ["Tower", ["Primary"]], ["Tower", ["A"]], ["Werewolf (Tracker)", ["Primary"]]]);
  });

  it("is nothing for another id", async () => {
    expect(await dragonsHobbiesMechOf("atlas", catalog, readDigest)).toBeUndefined();
    expect(await dragonsHobbiesOmniOf(`${PREFIX}yogi`, catalog, readDigest)).toBeUndefined();
  });
});

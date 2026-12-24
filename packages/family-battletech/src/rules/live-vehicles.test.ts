// The ComStar blog's vehicles are built here as the app builds them, and held to their tonnage, the rules, a complete card and the Battle Value on their own sheets, but for three.
import { beforeAll, describe, expect, it } from "vitest";
import { LIVE_VEHICLES, LIVE_VEHICLES_DIGEST, LIVE_VEHICLES_PAGE, LIVE_VEHICLES_WITHOUT_CARD } from "../data/live-vehicles";
import { convertClassicVehicle } from "./as-convert-all";
import { loadCatalog } from "./catalog";
import type { Catalog } from "./catalog";
import { fanVehicleOf, isFanVehicle } from "./fan-vehicles";
import type { LiveVehiclesDigest } from "./live-vehicles";
import { readDigest } from "./testdata/read-digest";
import { vehicleBattleValue } from "./vehicle/battle-value";
import { checkVehicle } from "./vehicle/checks";
import { vehicleTally } from "./vehicle/vehicle";

const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
// The two VTOLs' sheets say 54 and 82, a few points over TechManual's sum. The trailer's says 137, for a Cruising MP that a trailer does not have; that is also why it has no card.
const BV: Readonly<Record<string, number>> = {
  "comstar-mic-hover-mg": 49,
  "comstar-mic-hover-spl": 86,
  "comstar-mic-naval-mg": 56,
  "comstar-mic-tracked-flamer": 66,
  "comstar-mic-tracked-mg-ff": 64,
  "comstar-mic-tracked-mg": 61,
  "comstar-mic-tracked-srm": 58,
  "comstar-mic-tracked-tank": 86,
  "comstar-mic-tracked-spl": 71,
  "comstar-mic-tracked-spl-xl": 89,
  "comstar-mic-vtol-mg": 48,
  "comstar-mic-vtol-spl": 77,
  "comstar-mic-wheeled-flamer": 76,
  "comstar-mic-wheeled-mg": 68,
  "comstar-mic-wheeled-srm": 77,
  "comstar-mic-wheeled-spl": 82,
  "comstar-mic-wheeled-sl": 97,
  "comstar-mic-wheeled-spl-xl": 91,
  "comstar-field-gun-trailer-ac10": 106,
  "comstar-sd-kfz-12a": 635,
  "comstar-sd-kfz-12c": 635,
  "comstar-sd-kfz-12amp": 688,
  // The page of the Swarm Master says 522. The Oni Girl's says 2,329, with the jump in its speed factor.
  "btbooks-owt-01": 508,
  "btbooks-swm-01": 517,
  "btbooks-chlc": 840,
  "btbooks-oni-girl": 2068,
  // Of the Lionhearts, the page says 1,984 for the first, with a weapon we leave out, 1,115 for the A, with its jump, and 1,629 for the D.
  "btbooks-lionheart": 1861,
  "btbooks-lionheart-a": 1055,
  "btbooks-lionheart-b": 1820,
  "btbooks-lionheart-c": 2103,
  "btbooks-lionheart-d": 1613,
  "btbooks-lionheart-e": 1561,
  "btbooks-lionheart-f": 1794,
  "btbooks-lionheart-g": 1534,
  "btbooks-new-tank": 134,
  // Of these, three pages print a value: 287 for the Kumo, 336 for the Switch Blade, and 470 for the Tennyson, with a point of armor more.
  "tro42-dsca-is-armadillo1": 955,
  "tro42-dsca-is-armadillo2": 909,
  "tro42-dsca-is-armadillo3": 1106,
  "tro42-dsca-is-barracuda1": 334,
  "tro42-dsca-is-patrol-boat1": 944,
  "tro42-dsca-is-osprey1": 713,
  "tro42-l3-geryon1": 1563,
  "tro42-l3-hadesmk1": 2630,
  "tro42-l3-hadesmk2": 2696,
  "tro42-vehicles-anaconda1": 534,
  "tro42-vehicles-black-asp1": 609,
  "tro42-vehicles-hbr-1swhubris1": 920,
  "tro42-vehicles-hrc-1swherculescargohauler1": 141,
  "tro42-vehicles-kumo1": 287,
  "tro42-vehicles-lns-1swlunis1": 903,
  "tro42-vehicles-otb-1swoutback": 401,
  "tro42-vehicles-olympian1": 511,
  "tro42-vehicles-onager1": 414,
  "tro42-vehicles-stn-1swsustinere1": 296,
  "tro42-vehicles-sabre1": 239,
  "tro42-vehicles-sturmklinge1": 428,
  "tro42-vehicles-sturmritter1": 461,
  "tro42-vehicles-switch-blade1": 336,
  "tro42-vehicles-tennyson1": 469,
  "tro42-vehicles-trackedprimemover1": 117,
  "tro42-vehicles-vgl-1swvigil1": 655,
  "tro42-vehicles-blackmamba1": 882,
  "tro42-vehicles-dagger1": 467,
  "tro42-vehicles-flail1": 899,
  "tro42-vehicles-grainger1": 517,
  "tro42-vehicles-huntingtiger1": 880,
  "tro42-vehicles-kingtiger1": 1368,
  "tro42-vehicles-mastermind1": 608,
  "tro42-vehicles-nimrod1": 653,
  "tro42-vehicles-nimrod1-bushmaster": 658,
  "tro42-vehicles-rapier1": 942,
  "tro42-vehicles-sabre-a1": 661,
  "tro42-vehicles-sabre-b1": 497,
  "tro42-vehicles-sabre-c1": 561,
  "tro42-vehicles-sabre-d1": 530,
  "tro42-vehicles-sabre-r1": 231,
  "tro42-vehicles-shilka1": 505,
  "tro42-vehicles-templar1": 194,
  "tro42-vehicles-termite1": 88,
  "tro42-vehicles-tiger1": 732,
  "tro42-vehicles-tiger2": 973,
};

/** Tons free: the first Lionheart's left-out weapon, half a ton its C does not use, and what the parts on the pages of tro42.com leave. */
const FREE: Readonly<Record<string, number>> = {
  "btbooks-lionheart": 1.5,
  "btbooks-lionheart-c": 0.5,
  "tro42-dsca-is-armadillo1": 0.5,
  "tro42-dsca-is-armadillo2": 0.5,
  "tro42-dsca-is-armadillo3": 0.5,
  "tro42-dsca-is-barracuda1": 0.05,
  "tro42-l3-geryon1": 5.5,
  "tro42-vehicles-anaconda1": 0.5,
  "tro42-vehicles-black-asp1": 0.5,
  "tro42-vehicles-hbr-1swhubris1": 0.5,
  "tro42-vehicles-lns-1swlunis1": 0.5,
  "tro42-vehicles-olympian1": 0.5,
  "tro42-vehicles-onager1": 0.4,
  "tro42-vehicles-stn-1swsustinere1": 0.5,
  "tro42-vehicles-tennyson1": 0.04,
  "tro42-vehicles-trackedprimemover1": 0.5,
  "tro42-vehicles-vgl-1swvigil1": 1,
  "tro42-vehicles-flail1": 0.5,
  "tro42-vehicles-grainger1": 0.5,
  "tro42-vehicles-huntingtiger1": 0.5,
  "tro42-vehicles-kingtiger1": 0.5,
  "tro42-vehicles-mastermind1": 0.5,
  "tro42-vehicles-nimrod1": 0.5,
  "tro42-vehicles-rapier1": 1,
  "tro42-vehicles-shilka1": 0.5,
  "tro42-vehicles-templar1": 1,
};

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
}, 60_000);

describe("the vehicles of sites still online", () => {
  it("have a build each and a name each", async () => {
    const { vehicles } = await readDigest<LiveVehiclesDigest>(LIVE_VEHICLES_DIGEST);
    expect(Object.keys(vehicles)).toEqual(LIVE_VEHICLES.map((row) => row[0]));
    expect(LIVE_VEHICLES.length).toBe(81);
    expect(new Set(LIVE_VEHICLES.map(([, chassis, model]) => `${chassis} ${model}`)).size).toBe(81);
  });

  it("weigh what they should, break no rule, have a card, name their page and come to their Battle Value", async () => {
    const wrong: unknown[] = [];
    for (const [id, , , tons, , page = LIVE_VEHICLES_PAGE] of LIVE_VEHICLES) {
      const record = isFanVehicle(id) ? await fanVehicleOf(id, catalog, readDigest) : undefined;
      if (record === undefined) throw new Error(id);
      const { total } = vehicleTally(record, catalog);
      const errors = checkVehicle(record, catalog).filter((finding) => finding.level === "error" && !(id in FREE && finding.message.includes("not used: the book has the weights add up"))).map((finding) => finding.message);
      const { findings, unit } = convertClassicVehicle(record, catalog);
      const faults = findings.filter((finding) => BLOCKS.includes(finding.code)).map((finding) => finding.message);
      const bv = vehicleBattleValue(record, catalog).total;
      if (Math.abs(total - tons + (FREE[id] ?? 0)) > 0.001 || errors.length > 0 || (faults.length === 0 && (unit.card.pv ?? 0) > 0) === LIVE_VEHICLES_WITHOUT_CARD.has(id) || bv !== BV[id] || !(record.notes["notes"] ?? "").includes(page)) wrong.push([id, total, errors, faults, unit.card.pv, bv, BV[id]]);
    }
    expect(wrong).toEqual([]);
  });
});

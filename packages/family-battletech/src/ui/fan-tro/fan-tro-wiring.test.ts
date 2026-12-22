// The marks of the Fan TROs pages are claims about the games, so each is held to what the games do: every design is built and converted, every item is
// offered to its units and mounted on a unit that is converted, and the wiring of data/fan-tro-wiring.ts must say the same.
import { beforeAll, describe, expect, it } from "vitest";
import { ARCHAEOLOGY_EQUIPMENT } from "../../data/archaeology-tro";
import { DEFAULT_AERO_EDITION } from "../../data/aero";
import { FAN_EQUIPMENT_SPECIALS } from "../../data/as-convert-fan";
import { PLEIADES_WITHOUT_CARD, familyState, itemWiring, pleiadesWiring, wiringState } from "../../data/fan-tro-wiring";
import { PLEIADES_AERO, pleiadesAeroId } from "../../data/pleiades-aero";
import { PLEIADES_DESIGNS, pleiadesDesignId } from "../../data/pleiades-designs";
import { PLEIADES_EQUIPMENT } from "../../data/pleiades-mechworks";
import { PLEIADES_SUITS } from "../../data/pleiades-suits";
import { SAMPSON_FIGHTERS, SAMPSON_LARGE, sampsonFighterId, sampsonLargeId } from "../../data/sampson-aero";
import { SAMPSON_SPECS, sampsonDesignId } from "../../data/sampson-designs";
import { TEAM_SAMPLES } from "../../data/team-samples";
import { convertAero } from "../../rules/as-convert-aero";
import { convertClassicMech, convertClassicVehicle } from "../../rules/as-convert-all";
import { equipmentAvailable } from "../../rules/availability";
import { expand, loadCatalog } from "../../rules/catalog";
import type { Catalog } from "../../rules/catalog";
import { homebrewDesignOf } from "../../rules/homebrew-designs";
import type { MechRecord } from "../../rules/mech";
import { pleiadesAeroOf } from "../../rules/pleiades-aero";
import { sampsonAeroOf } from "../../rules/sampson-aero";
import { teamSampleCardOf } from "../../rules/team-samples";
import { equipmentOffered as vehicleOffered } from "../../rules/vehicle/availability";
import type { VehicleRecord } from "../../rules/vehicle/vehicle";
import { offeredEquipment } from "../aero/edit";

let catalog: Catalog;
beforeAll(async () => {
  catalog = await loadCatalog();
});

const BLOCKS = ["no-table-row", "no-ammunition-row", "unknown-mount", "jump-equipment", "pv-needs-card", "damage-blocked"];
const convert = (record: unknown) => {
  const unit = record as MechRecord | VehicleRecord;
  return "motive" in unit ? convertClassicVehicle(unit, catalog) : convertClassicMech(unit, catalog);
};
const complete = (conversion: { unit: { card: { pv?: number } }; findings: readonly { code: string }[] }) =>
  (conversion.unit.card.pv ?? 0) > 0 && !conversion.findings.some((finding) => BLOCKS.includes(finding.code));
const ROWS = expand([...ARCHAEOLOGY_EQUIPMENT, ...PLEIADES_EQUIPMENT]);
const ground = (id: string) => homebrewDesignOf(id, "total-warfare", catalog);

describe("the states", () => {
  it("are all, some or none of the games, and a family is all or none only when everything in it is", () => {
    const game = (wired: boolean) => ({ game: "Classic" as const, wired });
    expect([wiringState([game(true), game(true)]), wiringState([game(true), game(false)]), wiringState([game(false)])]).toEqual(["all", "some", "none"]);
    expect([familyState(["all", "all"]), familyState(["none", "none"]), familyState(["all", "none"]), familyState(["some"])]).toEqual(["all", "none", "some", "some"]);
  });

  it("leave a story out: it is in no game because it has none to be in, so it does not hold its family back", () => {
    expect(wiringState([])).toBe("story");
    expect([familyState(["all", "story"]), familyState(["none", "story"]), familyState(["story", "story"]), familyState([])]).toEqual(["all", "none", "story", "none"]);
  });
});

describe("the designs", () => {
  it("of Sampson all have a complete Alpha Strike card, the three Conquerors and the Halifax included", () => {
    for (const spec of SAMPSON_SPECS) expect([spec.name, complete(convert(ground(sampsonDesignId(spec))))]).toEqual([spec.name, true]);
    const aero = [...SAMPSON_FIGHTERS.map(sampsonFighterId), ...SAMPSON_LARGE.map(sampsonLargeId)];
    expect(aero).toHaveLength(8);
    for (const id of aero) {
      const record = sampsonAeroOf(id, catalog, DEFAULT_AERO_EDITION);
      expect([id, record !== undefined && complete(convertAero(record, catalog))]).toEqual([id, true]);
    }
  });

  it("of Pleiades have one exactly where the wiring says, and battle armor has none", () => {
    for (const spec of PLEIADES_DESIGNS) {
      const wired = pleiadesWiring(spec).find((one) => one.game === "Alpha Strike")?.wired;
      expect([spec.name, complete(convert(ground(pleiadesDesignId(spec))))]).toEqual([spec.name, wired]);
    }
    expect(PLEIADES_DESIGNS.filter((spec) => PLEIADES_WITHOUT_CARD.includes(spec.name))).toHaveLength(PLEIADES_WITHOUT_CARD.length);
    for (const suit of PLEIADES_SUITS) expect(wiringState(pleiadesWiring(suit))).toBe("some");
  });

  it("of Pleiades in AeroTech (the Amphisbaena DropShip) are built there and have a complete card, so they are all", () => {
    expect(PLEIADES_AERO.length).toBeGreaterThan(0);
    for (const spec of PLEIADES_AERO) {
      const record = pleiadesAeroOf(pleiadesAeroId(spec), catalog);
      expect([spec.name, pleiadesWiring(spec).map((one) => one.game), record !== undefined && complete(convertAero(record, catalog))]).toEqual([spec.name, ["AeroTech", "Alpha Strike"], true]);
      expect(wiringState(pleiadesWiring(spec))).toBe("all");
    }
  });

  it("of the team all have a card", () => {
    for (const spec of TEAM_SAMPLES) expect([spec.id, (teamSampleCardOf(spec.id, catalog, "total-warfare").card.pv ?? 0) > 0]).toEqual([spec.id, true]);
  });
});

describe("the equipment", () => {
  const mech = () => ground("sampson-hudson-hud-5q") as MechRecord;
  const vehicle = () => ground("sampson-avenger-avg-1") as VehicleRecord;
  const fighter = () => sampsonAeroOf("sampson-star-fire-str-fr3", catalog, DEFAULT_AERO_EDITION)!;

  it("is offered to the ground units and the fighters its row names", () => {
    const fromAero = new Set(offeredEquipment({ ...fighter(), rulesLevel: "unlimited" }, catalog).map((row) => row.id));
    for (const row of ROWS) {
      const games = itemWiring(row.id, row.units).map((one) => one.game);
      const held = catalog.byId(row.id)!;
      const onGround =
        equipmentAvailable(held, { ...mech(), year: 3151, rulesLevel: "unlimited" }, catalog) || vehicleOffered(held, { ...vehicle(), year: 3151, rulesLevel: "unlimited" }, catalog);
      expect([row.id, onGround]).toEqual([row.id, games.includes("Classic")]);
      if (row.kind !== "ammunition") expect([row.id, fromAero.has(row.id)]).toEqual([row.id, games.includes("AeroTech")]);
    }
  });

  it("of Pleiades and the archive is all in Alpha Strike", () => {
    expect(ROWS.filter((row) => itemWiring(row.id, row.units).some((one) => !one.wired)).map((row) => row.id)).toEqual([]);
  });

  it("changes a card exactly where the wiring says Alpha Strike takes notice of it", () => {
    // A weapon's plain rounds are counted with the weapon; a round that earns an ability is held to it here.
    const special = new Set(FAN_EQUIPMENT_SPECIALS.flatMap((one) => one.ids));
    for (const row of ROWS.filter((one) => one.kind !== "ammunition" || special.has(one.id))) {
      const wired = itemWiring(row.id, row.units).find((one) => one.game === "Alpha Strike")?.wired;
      const types = row.units ?? ["mech"];
      let before: string;
      let after: { unit: { card: unknown }; findings: readonly { code: string }[] };
      if (types.includes("mech")) {
        // The ground-effect jets need a jet in each leg and a torso, so they go on a 'Mech that has them.
        const jets = (["LL", "RL", "CT"] as const).map((location, i) => ({ ...mech().mounts[0]!, id: `jet-${String(i)}`, equipmentId: "jump-jet-is", name: "Jump Jet", location }));
        const unit = row.id === "ground-effect-jump-jets-is" ? { ...mech(), mounts: [...mech().mounts.filter((m) => catalog.byId(m.equipmentId ?? "")?.kind !== "jump-jet"), ...jets] } : mech();
        before = JSON.stringify(convert(unit).unit.card);
        after = convert({ ...unit, mounts: [...unit.mounts, { ...unit.mounts[0]!, id: "x", equipmentId: row.id, name: row.name, location: "CT" }] });
      } else if (types.includes("vehicle")) {
        const unit = vehicle();
        const item = (id: string) => ({ ...unit.mounts[0]!, id, equipmentId: id, name: id });
        before = JSON.stringify(convert(unit).unit.card);
        after = convert({ ...unit, mounts: [...unit.mounts, item(row.id), ...(catalog.byId(`ammo-${row.id}`) ? [item(`ammo-${row.id}`)] : [])] });
      } else {
        const unit = fighter();
        before = JSON.stringify(convertAero(unit, catalog).unit.card);
        after = convertAero({ ...unit, mounts: [...unit.mounts, { ...unit.mounts[0]!, id: "x", equipmentId: row.id, name: row.name }] }, catalog);
      }
      const takesNotice = JSON.stringify(after.unit.card) !== before && !after.findings.some((finding) => BLOCKS.includes(finding.code));
      expect([row.id, takesNotice]).toEqual([row.id, wired]);
    }
  });
});

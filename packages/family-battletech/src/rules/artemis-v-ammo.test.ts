// Artemis V-capable missile rounds under the current rules (TO:AUE printed pp. 95, 226-227): one Clan row for every standard LRM and SRM launcher, at Experimental.
import { describe, expect, it } from "vitest";
import { MUNITION_PRICE } from "../data/cost";
import { loadCatalog } from "./catalog";
import type { EquipmentRow } from "./catalog";
import { equipmentLevel } from "./levels";

const TW = "total-warfare";
const catalog = await loadCatalog();
const row = (id: string) => catalog.rowFor(id, TW) as EquipmentRow;

describe("Artemis V-capable rounds in the current rules", () => {
  it("are offered to a Clan unit, at Experimental", () => {
    expect(catalog.offered(TW, { techBase: "clan", year: null, level: "experimental" }).map((r) => r.id)).toContain("ammo-artemis-v-capable-clan");
    expect(equipmentLevel(row("ammo-artemis-v-capable-clan"))).toBe("experimental");
    expect(row("ammo-artemis-v-capable-clan").onlyEditions).toBeUndefined();
  });

  it("feed the standard LRM and SRM launchers, a ton in a slot, at the launcher's own shots, from the 3061 prototype", () => {
    const rounds = row("ammo-artemis-v-capable-clan");
    expect([rounds.feeds, rounds.tons, rounds.slots, rounds.shotsPerTon, rounds.shotsFactor, rounds.availability]).toEqual([["lrm", "srm"], 1, 1, undefined, undefined, [{ from: 3061 }]]);
  });

  it("cost five times the standard round of the launcher they feed (p. 227)", () => {
    expect(MUNITION_PRICE.rows["ammo-artemis-v-capable"]).toEqual({ times: 5 });
  });
});

// Battle Value of a gun emplacement or building. NOT PRINTED for a static building: no book gives one. By the owner's ruling (2026-12-09, as MegaMek does) this is the
// mobile structure procedure of Tactical Operations: Advanced Units & Equipment p. 191 at speed 0, with the p. 193 "Fixed Structure 0.25" unit type modifier in place
// of the mobile 0.5 (owner, same day), and the result is marked so. Nothing here throws: an item the tables print no value for is left out and listed in `unvalued`,
// and `complete` says so.
//   Defensive = (armor points x 2.5 + CF x 1.5 + BV of defensive equipment) x 0.25
//   Offensive = (weapon BV + ammunition BV, each weapon's capped at its own + 50 a hex) x Speed Factor of 0 MP (TechManual p. 316)
import { ARTEMIS_IDS, TARGETING_COMPUTER_IDS } from "../../data/bv";
import { BUILDING_BV } from "../../data/building";
import { SV_BV } from "../../data/support-vehicle";
import { ammoBvEntryOf, bvEntryOf, speedFactor } from "../bv";
import type { Catalog } from "../catalog";
import { roundHalfUp, tidy } from "../walk";
import type { BuildingRecord } from "./building";
import { allFacts, standardCf } from "./construct";

export interface BuildingBvLine {
  label: string;
  value: number;
  note?: string;
}
export interface BuildingBv {
  total: number;
  defensive: number;
  offensive: number;
  lines: BuildingBvLine[];
  unvalued: string[];
  complete: boolean;
  /** Always true: the book prints this procedure for mobile structures only. */
  notPrinted: true;
}

export function buildingBv(record: BuildingRecord, catalog: Catalog): BuildingBv {
  const s = record.structure;
  const hexes = Math.max(1, s?.hexes.length ?? 1);
  const lines: BuildingBvLine[] = [];
  const unvalued: string[] = [];
  let defensiveEquipment = 0;
  let defensiveAmmo = 0;
  let artemis = 0;
  let targetingComputer = false;
  const weapons: { id: string; bv: number; direct: boolean }[] = [];
  const ammoByWeapon = new Map<string, number>();
  for (const f of allFacts(record, catalog)) {
    const row = f.row;
    if (f.generator) continue;
    if (!row) {
      unvalued.push(f.mount.name || "an unnamed item");
      continue;
    }
    if (f.ammo) {
      const entry = ammoBvEntryOf(row.id);
      if (entry?.ammoBv === undefined) {
        if (entry === undefined) unvalued.push(row.name);
        continue;
      }
      const value = entry.ammoBv * (f.tons ?? 0);
      if (entry.options.defensiveAmmo) defensiveAmmo += value;
      else ammoByWeapon.set(entry.id, (ammoByWeapon.get(entry.id) ?? 0) + value);
      continue;
    }
    if (ARTEMIS_IDS[row.id] !== undefined) {
      artemis += 1;
      continue;
    }
    if (TARGETING_COMPUTER_IDS.includes(row.id)) {
      targetingComputer = true;
      continue;
    }
    const entry = bvEntryOf(row.id);
    if (entry === undefined) {
      if (row.kind === "weapon") unvalued.push(row.name);
      continue;
    }
    if (entry.options.defensive) defensiveEquipment += entry.bv;
    else if (row.kind === "weapon") weapons.push({ id: row.id, bv: entry.bv, direct: row.directFire === true });
  }
  // Artemis IV upgrades one missile launcher each, and a targeting computer the direct-fire weapons, as for any unit (TechManual BV pages).
  let left = artemis;
  for (const w of weapons) {
    if (left > 0 && /^(lrm|srm|mml)-\d+-(is|clan)$/.test(w.id)) {
      w.bv *= SV_BV.artemis;
      left -= 1;
    }
  }
  if (targetingComputer) for (const w of weapons) if (w.direct) w.bv *= SV_BV.targetingComputer;
  const unmodified = new Map<string, number>();
  for (const w of weapons) unmodified.set(w.id, (unmodified.get(w.id) ?? 0) + (bvEntryOf(w.id)?.bv ?? w.bv));
  const weaponBv = weapons.reduce((sum, w) => sum + w.bv, 0);
  let ammoBv = 0;
  for (const [id, value] of ammoByWeapon) ammoBv += Math.min(value, unmodified.get(id) ?? 0);
  defensiveEquipment += Math.min(defensiveAmmo, defensiveEquipment);

  const armor = (s?.armor ?? 0) * hexes;
  const cf = standardCf(record) * hexes;
  const defensive = (armor * BUILDING_BV.armorFactor + cf * BUILDING_BV.cfFactor + defensiveEquipment) * BUILDING_BV.defensiveShare;
  lines.push({ label: "Armor", value: armor * BUILDING_BV.armorFactor, note: `${String(armor)} points x ${String(BUILDING_BV.armorFactor)}` });
  lines.push({ label: "Construction Factor", value: cf * BUILDING_BV.cfFactor, note: `${String(cf)} x ${String(BUILDING_BV.cfFactor)}` });
  if (defensiveEquipment > 0) lines.push({ label: "Defensive equipment", value: defensiveEquipment });
  lines.push({ label: "Fixed Structure modifier", value: BUILDING_BV.defensiveShare, note: "TO:AUE p. 193, our reading for a building" });
  const factor = speedFactor(0);
  const offensive = (weaponBv + ammoBv + BUILDING_BV.perHex * hexes) * factor;
  lines.push({ label: "Weapons", value: tidy(weaponBv) });
  if (ammoBv > 0) lines.push({ label: "Ammunition", value: tidy(ammoBv), note: "each weapon's ammunition up to the weapon's own BV" });
  lines.push({ label: "Hexes", value: BUILDING_BV.perHex * hexes, note: `${String(hexes)} x ${String(BUILDING_BV.perHex)}` });
  lines.push({ label: "Speed Factor", value: factor, note: "0 MP (TechManual p. 316)" });
  return { total: roundHalfUp(defensive + offensive), defensive: tidy(defensive), offensive: tidy(offensive), lines, unvalued: [...new Set(unvalued)], complete: unvalued.length === 0, notPrinted: true };
}

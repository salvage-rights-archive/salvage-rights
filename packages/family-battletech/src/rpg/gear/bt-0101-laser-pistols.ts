// Personal gear printed in BattleTechnology Issue 0101 (Pacific Rim Publishing, FASA-licensed, 1987): the "Sidearms: Laser Pistols" column,
// pp. 12-14, each block read on its page image. The magazine prints weight, length, power, pack life, range, recharge, reliability and cost
// but no damage and no game rule, so `unprinted` names the damage and the item is carried as printed. Only figures, names and page cites
// are kept here. The six pistols are one table for every RPG edition (rpg/engine/catalog.ts); a later data slice adds an edition overlay
// where an edition's own scale needs one. The Martell Model X (p. 14) is the sixth block and is left to that slice.
import { BATTLETECHNOLOGY_ISSUES, battletechnologyBook } from "../../data/battletechnology-books";
import type { ItemDef } from "../engine/module";

const ISSUE = "0101";
const year = BATTLETECHNOLOGY_ISSUES.find((i) => i.id === ISSUE)?.year ?? 0;
const book = battletechnologyBook(ISSUE);

const pistol = (id: string, name: string, page: string, cost: number, stats: ItemDef["stats"]): ItemDef => ({
  id: `bt-${ISSUE}-${id}`,
  name,
  list: "equipment",
  category: "weapon",
  cost,
  stats,
  unprinted: ["damage"],
  source: { book, issue: ISSUE, page, year },
  cite: { book, page },
});

export const LASER_PISTOLS_0101: ItemDef[] = [
  pistol("starflash-m2412a1", "Optronics M2412A1 Starflash", "p. 12", 850, { "weight-kg": 1.2, "pack-weight-kg": 1.5, "length-cm": 23, "power-mj": 0.5, "pulse-s": 0.01, "pack-pulses": 100, "rate-ppm": 60, "range-m": 60, "recharge-h": 20, "reliability-pct": 96 }),
  pistol("kk-98", "Kogyo-Khorsakov Model 2898 (KK 98)", "p. 12", 550, {
    "weight-kg": 0.8,
    "pack-weight-kg": 1.2,
    "length-cm": 17,
    "power-mj": 0.8,
    "pulse-s": 0.01,
    "max-power-mj": 1.2,
    "max-pulse-s": 0.1,
    "pack-pulses": 80,
    "pack-pulses-max": 10,
    "rate-ppm": 40,
    "rate-ppm-max": 10,
    "range-m": 75,
    "recharge-h": 25,
    "reliability-pct": 99,
    "reliability-pct-max": 81,
  }),
  pistol("nova-mark-xxi", "Magna Mark XXI Nova (pistol/carbine)", "p. 13", 1200, {
    "weight-kg": 1.35,
    "pack-weight-kg": 2.2,
    "length-cm": 40.5,
    "length-stock-cm": 66,
    "power-mj": 1,
    "power-beam-mj": 0.3,
    "pack-pulses": 400,
    "pack-beam-min": 2,
    "rate-ppm": 90,
    "range-m": 100,
    "range-stock-m": 250,
    "recharge-h": 30,
    "reliability-pct": 95,
  }),
  pistol("bereiter-49s-ultra", "Bereiter 49S Ultra", "p. 13", 180, { "weight-kg": 1.9, "length-cm": 24, "power-mj": 0.6, "pulse-s": 0.2, "pack-pulses": 70, "rate-ppm": 40, "range-m": 50, "recharge-h": 15, "reliability-pct": 85 }),
  pistol("tk-70", "Thorvald & Koch TK 70", "p. 14", 700, {
    "weight-kg": 0.88,
    "pack-weight-kg": 2.5,
    "length-cm": 21,
    "power-mj": 1,
    "pulse-s": 0.01,
    "max-power-mj": 1.4,
    "max-pulse-s": 0.03,
    "pack-pulses": 300,
    "pack-pulses-max": 100,
    "rate-ppm": 60,
    "range-m": 120,
    "recharge-h": 30,
    "reliability-pct": 97,
    "reliability-pct-max": 90,
  }),
];

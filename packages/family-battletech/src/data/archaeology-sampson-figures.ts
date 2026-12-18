// The C-bill prices, Battle Values (BV1 and BV2) of the Sampson Mechanized Industries equipment (data/archaeology-tro.ts). The archived page prints
// none of them: what it prints is a Combat Value (CV) for the drones, their modules and the Stealth Cloak, and multipliers for the Ground-Effect Jump Jets
// (double the jets' C-bills and CV) and the Screamer NARC pods (three times a NARC pod's). Every figure here is the Salvage Rights Archive Team's, worked
// by one method set out below, and the data tables (data/cost.ts, data/bv.ts, data/bv1.ts) and the aerospace cost and BV (rules/aero-bv.ts) read them from this file.
// Plain data: nothing here runs, and nothing quotes a book.
//
// The method (docs/archaeology-sampson-figures.md has the worked tables):
//   1. A printed CV becomes BV1 by the ratio of the nearest canon item of like function, CV as the BattleTech Tactical Handbook prints it (BattleMech
//      Combat Value Table, printed p. 30) against BV1 as BattleTech Master Rules, Revised prints it (pp. 156-158; Maximum Tech p. 90 for the Level Three
//      rows). The ratio holds well within a group and differs between groups: energy weapons x1.5 (12 of 18 rows exactly), ECM x1.0 (Angel 100/100,
//      Guardian 60/61), active probes x0.2 (Beagle 50/10, Bloodhound 120/25), artillery about x0.42 (Long Tom 400/171, Sniper 200/86, Thumper 100/40),
//      NARC x0.6 (50/30).
//   2. An item with no printed CV takes BV1 as its damage times its long range, the relation the BV1 tables print for direct-fire weapons (medium laser
//      5 x 9 = 45 against 46, large laser 120 against 124, PPC 180 against 176, flamer 6 against 6, ER large laser 152 against 163, AC/20 180 against
//      178, Gauss rifle 330 against 321). An EMP cannon's target heat counts as its damage. Ballistic weapons with a minimum range of 1 or 2 take the
//      Gauss rifle's 321/330; ammunition is a ton worth the weapon's BV over 8.9 (Gauss rifle and AC/20, BV1) or over 8 (BV2, TechManual p. 317).
//   3. BV2 equals BV1: for every canon item of the groups above the two tables print the same figure (medium laser 46/46, PPC 176/176, flamer 6/6,
//      Angel ECM 100/100, Guardian 61/61, Beagle 10/10, Bloodhound 25/25, NARC 30/30), the redesigned artillery apart. Only the ammunition differs.
//   4. C-bills follow canon prices of like items: a printed CV at the C-bills per CV of the same canon group (active probes about 4,000 a CV: Beagle
//      200,000 for 50, Bloodhound 500,000 for 120; artillery about 1,500: Thumper 187,500 for 100, Sniper 300,000 for 200), the EMP cannons at the
//      price of the laser or PPC a ton lighter, damage at the canon rate of the like weapon family, ammunition at the Arrow IV's or AC/20's
//      C-bills per point of damage a ton delivers.

/** The cite every Sampson figure carries: the site's catalog card, where the method is stated beside the rows. */
export const SAMPSON_FIGURES_BOOK = "Archaeology-TRO: Sampson Mechanized Industries" as const;

/** BV1 and BV2 of each Sampson item, by catalog id: [BV, ammunition BV a ton]. One figure serves both systems except where `bv2` differs. */
export interface SampsonValue {
  bv: number;
  /** BV1 ammunition a ton, for the weapon whose bins these are. */
  ammoBv1?: number;
  /** BV2 ammunition a ton. */
  ammoBv2?: number;
  /** BV2's table dagger: counted as defensive equipment (the cloak acts as an Angel ECM suite). */
  defensive?: true;
  /** No BV of its own: its value is in what it does to the unit (the ground-effect jets work through the jump jets' movement). */
  none?: true;
}

export const SAMPSON_VALUES: Record<string, SampsonValue> = {
  // Thrown grenades: a ton is one catalog row. A throw is worth damage x long range (10 x 6, 20 x 6, 40 x 3), and a ton of N throws N fifths of that, as a
  // one-shot launcher is worth a fifth of its launcher (BV1 tables, note on single-shot weapons): 60 x 5/5, 120 x 3/5, 120 x 1/5.
  "mini-grenade-is": { bv: 60 },
  "mech-grenade-is": { bv: 72 },
  "demolition-charge-is": { bv: 24 },
  // EMP cannons: target heat x long range (5 x 9, 8 x 15, 12 x 21).
  "small-emp-cannon-is": { bv: 45 },
  "medium-emp-cannon-is": { bv: 120 },
  "large-emp-cannon-is": { bv: 252 },
  // Ground-effect jump jets: the jets carry the movement value, as jump jets have no BV of their own in either system.
  "ground-effect-jump-jets-is": { bv: 0, none: true },
  // Screamer NARC pods: three times a NARC pod's CV, and a NARC pod is worth 0 a ton in both systems (BV1 p. 157; TechManual p. 317).
  "ammo-screamer-narc-pods-is": { bv: 0, ammoBv1: 0, ammoBv2: 0 },
  // Flamers: damage x long range (6 x 6, 10 x 12, 20 x 9; the Block Clearer's 5 splash is not counted, as artillery splash is not).
  "medium-flamer-is": { bv: 36 },
  "sampson-heavy-flamer-is": { bv: 120 },
  "block-clearer-ultra-heavy-flamer-is": { bv: 180 },
  // Ultra PPC: 50 damage x 23, the longest long range in the BV1 direct-fire tables (ER PPC), since the fit is not drawn past it; then a quarter, as it fires
  // once in four turns (one turn firing, three recharging). 50 x 23 / 4 = 287.5, rounded half up.
  "ultra-ppc-is": { bv: 288 },
  // Mech Busters: damage x long range x 321/330 (15 x 18, 30 x 22); ammunition a ton the weapon's BV over 8.9 (BV1) and over 8 (BV2).
  "mech-buster-light-is": { bv: 263, ammoBv1: 30, ammoBv2: 33 },
  "mech-buster-heavy-is": { bv: 642, ammoBv1: 72, ammoBv2: 80 },
  // Drones and modules: the printed CV times the ratio of the like canon group. Drones, the sensor and the courier module are sensor platforms (probes,
  // x0.2: 50, 400, 70, 20 CV); the bomb module is an explosive charge (artillery, x0.42: 50 CV).
  "basic-spider-drone-is": { bv: 10 },
  "advanced-spider-drone-is": { bv: 80 },
  "spider-drone-bomb-module-is": { bv: 21 },
  "spider-drone-sensor-module-is": { bv: 14 },
  "spider-drone-courier-module-is": { bv: 4 },
  // Stealth Cloak: 320 CV x1.0, the ECM ratio; it acts as an Angel ECM suite, which both systems count as defensive equipment.
  "stealth-cloak-is": { bv: 320, defensive: true },
};

/** C-bill prices by catalog id without the tech base ending, as data/cost.ts keys them. The cloak and the ground-effect jets are priced by the unit's
 * cost (rules/aero-bv.ts doubles a cloaked fighter's; rules/cost.ts adds the jets' cost a second time), so their rows here are 0. */
export const SAMPSON_PRICES: Record<string, number> = {
  // A ton of grenades: 100 C-bills a point of damage the ton delivers, the Arrow IV's rate (10,000 for 5 shots of 20, TO:AUE p. 227): 5 x 10, 3 x 20, 1 x 40.
  "mini-grenade": 5_000,
  "mech-grenade": 6_000,
  "demolition-charge": 4_000,
  // EMP cannons: each is a ton heavier than the medium laser, large laser and PPC and priced as that weapon (TechManual p. 279).
  "small-emp-cannon": 40_000,
  "medium-emp-cannon": 100_000,
  "large-emp-cannon": 200_000,
  "ground-effect-jump-jets": 0,
  // Flamers: 5,000 C-bills a point of damage, the canon flamer's 7,500 for 2 and Maximum Tech's heavy flamer's 20,000 for 4 taken together.
  "medium-flamer": 30_000,
  "sampson-heavy-flamer": 50_000,
  "block-clearer-ultra-heavy-flamer": 100_000,
  // Ultra PPC: the PPC's 20,000 a point of damage (200,000 for 10) x 50.
  "ultra-ppc": 1_000_000,
  // Mech Busters: the AC/20's 15,000 a point of damage (300,000 for 20) x 15 and x 30.
  "mech-buster-light": 225_000,
  "mech-buster-heavy": 450_000,
  // Drones and modules: the CV at the C-bills per CV of the like canon group (probes 4,000; artillery 1,500).
  "basic-spider-drone": 200_000,
  "advanced-spider-drone": 1_600_000,
  "spider-drone-bomb-module": 75_000,
  "spider-drone-sensor-module": 280_000,
  "spider-drone-courier-module": 80_000,
  "stealth-cloak": 0,
};

/** Ammunition a ton, by catalog id stem, shown on the card for an edition that prices ammunition (Master Rules, Revised p. 151 and its line), none of which offers the Sampson rows today. A current book prices none
 * for a unit's cost (TechManual p. 282). Screamer pods: three times the NARC pod's 6,000. Mech Buster rounds: the AC/20's 100 C-bills a point of damage a
 * ton (10,000 for 5 shots of 20): 5 x 15 and 3 x 30. */
export const SAMPSON_AMMO_PRICES: Record<string, { perTon: number }> = {
  "ammo-screamer-narc-pods": { perTon: 18_000 },
  "ammo-mech-buster-light": { perTon: 7_500 },
  "ammo-mech-buster-heavy": { perTon: 9_000 },
};

/** The catalog ids of the cloak, which doubles a fighter's cost, and of the ground-effect jets, which double the jets' C-bills. */
export const STEALTH_CLOAK_ID = "stealth-cloak-is";
export const GROUND_EFFECT_JETS_ID = "ground-effect-jump-jets-is";

/** How each figure was reached, for the catalog card, in a line. */
export const SAMPSON_FIGURE_BASIS: Record<string, string> = {
  "mini-grenade-is": "A throw is 10 damage x range 6; a ton of 5 throws counts 5/5 of that, as a single-shot launcher counts 1/5 of its launcher. 5,000 C-bills: 100 a point of damage the ton delivers, the Arrow IV round's rate.",
  "mech-grenade-is": "A throw is 20 damage x range 6; a ton of 3 throws counts 3/5 of that. 6,000 C-bills: 100 a point of damage the ton delivers, the Arrow IV round's rate.",
  "demolition-charge-is": "A throw is 40 damage x range 3; a ton of 1 throw counts 1/5 of that. 4,000 C-bills: 100 a point of damage the ton delivers, the Arrow IV round's rate.",
  "small-emp-cannon-is": "Target heat 5 x range 9, the heat counted as damage. Priced as the medium laser, a ton lighter.",
  "medium-emp-cannon-is": "Target heat 8 x range 15, the heat counted as damage. Priced as the large laser, a ton lighter.",
  "large-emp-cannon-is": "Target heat 12 x range 21, the heat counted as damage. Priced as the PPC, a ton lighter.",
  "ground-effect-jump-jets-is": "No BV of its own: jump jets have none in either system, their value is in movement. The page doubles the jets' C-bills, so the unit's cost adds the jets' cost a second time.",
  "ammo-screamer-narc-pods-is": "Three times a NARC pod, as the page says: a NARC pod is worth 0 a ton in both systems, so 0; 18,000 C-bills a ton (3 x 6,000) where the edition prices ammunition.",
  "medium-flamer-is": "6 damage x range 6. 5,000 C-bills a point of damage, the flamer's and Maximum Tech's heavy flamer's rates taken together.",
  "sampson-heavy-flamer-is": "10 damage x range 12. 5,000 C-bills a point of damage.",
  "block-clearer-ultra-heavy-flamer-is": "20 damage x range 9 (the 5 points of splash not counted). 5,000 C-bills a point of damage.",
  "ultra-ppc-is": "50 damage x 23 (the longest long range the BV1 tables print, the ER PPC's; the fit is not carried past it), then a quarter, as it fires once in four turns: 287.5, rounded up. 1,000,000 C-bills: the PPC's 20,000 a point of damage.",
  "mech-buster-light-is": "15 damage x range 18 x 321/330, the Gauss rifle's ratio for a short minimum range. Ammunition a ton: BV1 263/8.9, BV2 263/8. 225,000 C-bills: the AC/20's 15,000 a point of damage; ammunition 7,500 a ton where the edition prices it (the AC/20 round's 100 a point delivered).",
  "mech-buster-heavy-is": "30 damage x range 22 x 321/330. Ammunition a ton: BV1 642/8.9, BV2 642/8. 450,000 C-bills: the AC/20's 15,000 a point of damage; ammunition 9,000 a ton where the edition prices it.",
  "basic-spider-drone-is": "The page's 50 CV x 0.2, the active probes' ratio of BV1 to CV (Beagle 50 CV to 10). 200,000 C-bills: the probes' 4,000 a CV.",
  "advanced-spider-drone-is": "The page's 400 CV x 0.2, the active probes' ratio. 1,600,000 C-bills: 4,000 a CV.",
  "spider-drone-bomb-module-is": "The page's 50 CV x 0.42, the artillery ratio of BV1 to CV (Long Tom 400 to 171). 75,000 C-bills: artillery's 1,500 a CV.",
  "spider-drone-sensor-module-is": "The page's 70 CV x 0.2, the active probes' ratio. 280,000 C-bills: 4,000 a CV.",
  "spider-drone-courier-module-is": "The page's 20 CV x 0.2, the active probes' ratio. 80,000 C-bills: 4,000 a CV.",
  "stealth-cloak-is": "The page's 320 CV x 1.0, the ECM ratio of BV1 to CV (Angel 100 to 100); it acts as an Angel ECM suite, so it counts as defensive. Its price is the page's: it doubles the fighter's cost.",
};

/** The figure fields of a Sampson catalog row, for its card: C-bills, BV1 and BV2, each marked as ours. Empty for any other row. */
export function sampsonFigureFields(id: string): { label: string; value: string }[] {
  // A bin whose figures are its weapon's (the Mech Buster rounds) shows them under its own name.
  const weapon = id.startsWith("ammo-") ? SAMPSON_VALUES[id.slice("ammo-".length)] : undefined;
  const v = SAMPSON_VALUES[id] ?? (weapon?.ammoBv1 === undefined ? undefined : { bv: 0, ammoBv1: weapon.ammoBv1, ammoBv2: weapon.ammoBv2 });
  if (v === undefined) return [];
  const stem = id.replace(/-is$/, "");
  const money = (n: number) => n.toLocaleString("en-US");
  const ammo = SAMPSON_AMMO_PRICES[`ammo-${stem}`] ?? SAMPSON_AMMO_PRICES[stem];
  const price =
    id === STEALTH_CLOAK_ID
      ? "doubles the fighter's cost"
      : id === GROUND_EFFECT_JETS_ID
        ? "the jump jets' cost again"
        : id.startsWith("ammo-")
          ? ammo === undefined
            ? "none"
            : `${money(ammo.perTon)} a ton, where the edition prices ammunition`
          : `${money(SAMPSON_PRICES[stem] ?? 0)}${ammo === undefined ? "" : `; ammunition ${money(ammo.perTon)} a ton, where the edition prices it`}`;
  const bv = (ammoBv: number | undefined) =>
    v.none === true ? "none of its own" : id.startsWith("ammo-") ? `${String(ammoBv ?? 0)} a ton` : `${String(v.bv)}${ammoBv === undefined ? "" : `; ammunition ${String(ammoBv)} a ton`}`;
  return [
    { label: "C-bills (ours)", value: price },
    { label: "BV1 (ours)", value: bv(v.ammoBv1) },
    { label: "BV2 (ours)", value: bv(v.ammoBv2) },
    { label: "How we worked them", value: SAMPSON_FIGURE_BASIS[id] ?? (weapon === undefined ? "" : (SAMPSON_FIGURE_BASIS[id.slice("ammo-".length)] ?? "")) },
  ];
}

// Optional Rules Variant 0103-B, "BattleMech Combat in Vacuum", the Gravity part and the recoil note: BattleTechnology Issue 0201 (February 3028, copyright 1988), printed pp. 51 and 53.
// Figures read on the page images (p. 51: a 'Mech runs one hex more for every full .2 G under 1 G and jumps one hex more for every full .1 G under 1 G; p. 53: below .4 G, weapons that
// recoil take +1 to hit). Only the parts a map board can play are automated; the rest is named in `notModelled`.
//
// The page's example for running: a Phoenix Hawk of 9 running points on a world of .12 G moves 13 hexes (9 + 4, four full .2 G in .88). Its example for jumping: 6 jumping points under .12 G
// jump 14 hexes (6 + 8, eight full .1 G in .88). Both are tested.
//
// Printed wording kept as it is: the recoil note lists "autocannons, PPCs and missiles" as the weapons that recoil, and says lasers and machine guns do not. A flamer is not named and gets no
// modifier.
import type { PlayOption } from "../play-options";
import { weaponKind, type WeaponKind } from "../weapons";

const BOOK = "BattleTechnology Issue 0201";

export const GRAVITY_ID = "low-gravity-0103-b";

/** Below this gravity, in G, weapons that recoil take +1 to hit (p. 53). */
export const RECOIL_BELOW = 0.4;

/** The weapons that cause "a great deal of recoil" (p. 53). */
export const RECOILING: readonly WeaponKind[] = ["ac", "ppc", "lrm", "srm"];

/** Whole steps of `step` G in the distance under 1 G, counted on thousandths so .12 G is eight steps of .1, not seven. */
export const fullStepsUnder = (gravity: number, step: number): number => Math.floor(Math.round((1 - gravity) * 1000) / Math.round(step * 1000));

export const LOW_GRAVITY: PlayOption = {
  id: GRAVITY_ID,
  label: "Low gravity: faster running and jumping, recoil below .4 G",
  note: "On a world lighter than 1 G a 'Mech that runs gets one more movement point for each full .2 G under 1 G, and one that jumps one more for each full .1 G. Below .4 G, autocannon, PPC and missile shots take +1 to hit. Set the gravity of the world.",
  book: BOOK,
  page: 51,
  variant: "0103-B",
  year: 1988,
  level: "licensed-noncanon",
  defaultOn: false,
  roles: ["mech"],
  settings: [{ id: "gravity", label: "Surface gravity", unit: "G", min: 0.05, max: 0.95, step: 0.01, default: 0.5, hint: "Under 1 G; the Moon is about .17 G." }],
  tables: [
    {
      id: "gravity",
      caption: "What a world lighter than 1 G changes",
      columns: ["What", "Change", "Page"],
      rows: [
        ["Running", "+1 hex for every full .2 G under 1 G", "p. 51"],
        ["Jumping", "+1 hex for every full .1 G under 1 G (no extra piloting roll)", "p. 51"],
        ["Weapons that recoil (autocannon, PPC, missiles), under .4 G", "+1 to hit", "p. 53"],
        ["Lasers and machine guns", "no recoil modifier", "p. 53"],
      ],
      cite: "pp. 51, 53",
    },
  ],
  notModelled:
    "Weight on the world (gravity times tons), falls and collisions, the extra piloting skill rolls for running past the normal speed, and the heat of running faster (see the vacuum rule) are not rolled: the board has no piloting rolls or falls yet. Jumping is applied to a unit whose record gives jump points.",
  effects: {
    allowance(unit, mode, base, settings) {
      const gravity = settings.gravity ?? 1;
      if (gravity >= 1) return base;
      if (mode === "run") return base + fullStepsUnder(gravity, 0.2);
      if (mode === "jump" && base > 0) return base + fullStepsUnder(gravity, 0.1);
      return base;
    },
    toHit(shot, settings) {
      const gravity = settings.gravity ?? 1;
      if (gravity >= RECOIL_BELOW) return [];
      const kind = weaponKind(shot.weapon);
      const recoils = RECOILING.includes(kind) || (kind === "other" && shot.weapon.missiles !== undefined);
      return recoils ? [{ label: `recoil under ${String(RECOIL_BELOW)} G`, value: 1, cite: "p. 53" }] : [];
    },
  },
};

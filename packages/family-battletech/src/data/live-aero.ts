// The fighters that sites still online give only as text: built here with credit and a link, and none of their story kept.
import { DEFAULT_AERO_EDITION } from "./aero";
import type { AeroPlace } from "./aero-ready-made";
import { BTBOOKS } from "./btbooks-mechs";
import { DRAGONS_TEETH_FIGHTERS } from "./dragons-teeth-fighters";
import type { LiveMechSite } from "./live-mechs";
import { MEX_FIGHTERS } from "./mex-aero";
import { TRO42_FIGHTERS } from "./tro42-aero";

export interface LiveFighter {
  readonly id: string;
  readonly chassis: string;
  readonly model: string;
  readonly site: LiveMechSite;
  readonly page: string;
  /** Its designer, as the site names them; left out where nobody does. */
  readonly by?: string;
  /** Who designed it and where it is, in place of the words for a site with a story to it. */
  readonly source?: string;
  /** Where it is not an aerospace fighter. */
  readonly unitType?: "conventional-fighter";
  /** A conventional fighter with vertical takeoff gear. */
  readonly vstol?: true;
  /** The AeroTech edition its page builds it under. */
  readonly edition: string;
  /** It breaks a rule as its page prints it, and is built so at Unlimited; the remark says which rule. */
  readonly unlimited?: true;
  readonly year: number;
  readonly tons: number;
  readonly safe: number;
  readonly engine?: string;
  readonly fuelTons: number;
  readonly armor: { readonly type: string; readonly tons: number; readonly points: Readonly<Record<"NO" | "LW" | "RW" | "AF", number>> };
  /** `count` is the sinks added to the ten of the engine. */
  readonly heatSinks: { readonly type: string; readonly count: number };
  readonly mounts: readonly AeroPlace[];
  /** The Battle Value we count: what its page prints, where it prints one and the remark names no other. */
  readonly bv: number;
  /** Where we differ from its page. */
  readonly remark?: string;
}

type Points = readonly [nose: number, wing: number, aft: number];
const points = ([nose, wing, aft]: Points) => ({ NO: nose, LW: wing, RW: wing, AF: aft });
const times = (n: number, place: AeroPlace): AeroPlace[] => Array.from({ length: n }, () => place);
const site = (thread: number) => ({ site: BTBOOKS, page: `http://forums.btbooks.ru/viewtopic.php?t=${String(thread)}` });

const MEDIUM = "medium-laser-is";
const ER_MEDIUM = "er-medium-laser-is";
const SMALL = "small-laser-is";
const X_PULSE = "x-pulse-laser-large-is";
const WINGS: readonly AeroPlace[] = [["LW", MEDIUM], ["RW", MEDIUM]];
const THEIA_WINGS: readonly AeroPlace[] = [...times(5, ["LW", SMALL]), ...times(5, ["RW", SMALL])];

const YEAR = "Its page names no year for it, so ours is a guess.";
const THEIA = "Its page also gives it quirks, among them Atmospheric Flyer and inaccurate wing lasers, which are not on its sheet here.";

const piranha = (model: string, year: number, figures: Pick<LiveFighter, "tons" | "safe" | "fuelTons" | "bv" | "mounts"> & { armor: readonly [tons: number, Points]; sinks?: number }): LiveFighter => {
  const { armor, sinks = 0, ...rest } = figures;
  return {
    id: `btbooks-${model.toLowerCase()}`, chassis: "Piranha", model, ...site(7114), by: "Маленький Скорпион (Little Scorpion)", edition: "aerotech2", year,
    armor: { type: "standard", tons: armor[0], points: points(armor[1]) }, heatSinks: { type: "single", count: sinks }, ...rest,
  };
};

export const LIVE_FIGHTERS: readonly LiveFighter[] = [
  piranha("PNH-1X", 3028, { tons: 30, safe: 8, fuelTons: 5, armor: [5, [23, 22, 13]], sinks: 2, bv: 661, mounts: [["NO", "large-laser-is"], ...WINGS, ["AF", MEDIUM]] }),
  piranha("PNH-2R", 3033, { tons: 50, safe: 7, fuelTons: 10, armor: [9.5, [51, 38, 25]], bv: 860, mounts: [["NO", "ac-10-is"], ["NO", "ammo-ac-10-is"], ...WINGS] }),
  piranha("PNH-3R", 3034, { tons: 50, safe: 7, fuelTons: 5, armor: [9.5, [51, 38, 25]], bv: 902, mounts: [["NO", "ac-10-is"], ["NO", "ammo-ac-10-is"], ...WINGS, ["AF", "large-laser-is"]] }),
  piranha("PNH-3RR", 3049, { tons: 50, safe: 7, fuelTons: 5, armor: [9.5, [51, 38, 25]], bv: 1361, mounts: [["NO", "gauss-rifle-is"], ["NO", "ammo-gauss-rifle-is", 2], ...WINGS, ["AF", MEDIUM]] }),
  {
    id: "btbooks-hct-230", chassis: "Hellcat II", model: "HCT-230", ...site(8251), by: "acefalcon", edition: DEFAULT_AERO_EDITION, year: 3080, tons: 50, safe: 7, engine: "xl", fuelTons: 6,
    armor: { type: "heavy-ferro-aluminum", tons: 17.5, points: points([104, 87, 69]) }, heatSinks: { type: "double", count: 0 },
    mounts: [["NO", X_PULSE], ["NO", X_PULSE], ...WINGS, ["AF", MEDIUM]], bv: 1786, remark: YEAR,
  },
  {
    id: "btbooks-trb-d60", chassis: "Thunderbird", model: "TRB-D60", ...site(8251), by: "acefalcon", edition: DEFAULT_AERO_EDITION, year: 3080, tons: 100, safe: 5, engine: "xl", fuelTons: 8,
    armor: { type: "ferro-aluminum", tons: 23.5, points: points([127, 105, 84]) }, heatSinks: { type: "double", count: 0 },
    mounts: [...times(4, ["NO", "light-gauss-rifle-is"]), ["NO", "ammo-light-gauss-rifle-is", 4], ["NO", ER_MEDIUM], ["LW", ER_MEDIUM], ["RW", ER_MEDIUM], ["AF", ER_MEDIUM]], bv: 2560, remark: YEAR,
  },
  {
    id: "btbooks-sl-30", chassis: "Sholagar", model: "SL-30", ...site(8251), by: "acefalcon", edition: DEFAULT_AERO_EDITION, year: 3080, tons: 35, safe: 10, engine: "xl", fuelTons: 8,
    armor: { type: "heavy-ferro-aluminum", tons: 7, points: points([41, 35, 27]) }, heatSinks: { type: "double", count: 0 },
    mounts: [["NO", "binary-laser-is"]], bv: 949, remark: YEAR,
  },
  {
    id: "btbooks-the-ii-01", chassis: "Theia II", model: "THE II-01", ...site(8251), by: "Strange_novice", edition: DEFAULT_AERO_EDITION, year: 3045, tons: 100, safe: 5, fuelTons: 5,
    armor: { type: "standard", tons: 21, points: points([102, 81, 72]) }, heatSinks: { type: "double", count: 22 },
    mounts: [...times(5, ["NO", "er-large-laser-is"]), ...THEIA_WINGS], bv: 2272, remark: THEIA,
  },
  {
    id: "btbooks-the-ii-02", chassis: "Theia II", model: "THE II-02", ...site(8251), by: "Strange_novice", edition: DEFAULT_AERO_EDITION, year: 3072, tons: 100, safe: 5, fuelTons: 5,
    armor: { type: "standard", tons: 21, points: points([102, 81, 72]) }, heatSinks: { type: "double", count: 16 },
    mounts: [...times(3, ["NO", "heavy-ppc-is"]), ...times(2, ["NO", SMALL]), ...THEIA_WINGS], bv: 2483, remark: THEIA,
  },
  ...TRO42_FIGHTERS,
  ...MEX_FIGHTERS,
  ...DRAGONS_TEETH_FIGHTERS,
];

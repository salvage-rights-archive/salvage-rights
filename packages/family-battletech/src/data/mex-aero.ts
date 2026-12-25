// The fighters that came with meX, a Unix program of 1995 for BattleTech designs. Mordel.net takes no fighters, so they are here; its new 'Mechs and vehicles are there.
// Built under the current rules, which fold the cockpit's and the fuselage's armor of the old sheets into the nose, the wings and the aft.
import { DEFAULT_AERO_EDITION } from "./aero";
import type { AeroPlace } from "./aero-ready-made";
import type { LiveFighter } from "./live-aero";
import type { LiveMechSite } from "./live-mechs";

export const MEX: LiveMechSite = { id: "mex", maker: "meX's design library" };
/** The program with its designs, at Sarna.net. */
export const MEX_PAGE = "https://www.sarna.net/files/info/programs/designers/mech/unix/mex-951009.tar.gz";
const FUTURE_WARS_31 = "https://www.sarna.net/files/info/media/magazines/future_wars_31.pdf";

const armor = (tons: number, nose: number, wing: number, aft: number): LiveFighter["armor"] => ({ type: "standard", tons, points: { NO: nose, LW: wing, RW: wing, AF: aft } });
const times = (n: number, place: AeroPlace): AeroPlace[] => Array.from({ length: n }, () => place);
const wings = (item: string, amount?: number): AeroPlace[] => (amount === undefined ? [["LW", item], ["RW", item]] : [["LW", item, amount], ["RW", item, amount]]);

const PLACED = "Its cockpit and fuselage armor is on the nose, the wings and the aft here, as the current rules have it";
const FOLDED = `${PLACED}, without the ten points that the cockpits of old aerospace fighters gave for free.`;
const GUESSED = "Its source names no year, so ours is a guess.";
const VTOL = "It takes off and lands vertically; the current rules ask no weight for the gear, where AeroTech 2 and the Compendium of 1990 ask 2.5 tons.";

const magazine = (by: string) => ({ site: MEX, page: FUTURE_WARS_31, by, source: `Designed by ${by}, from Future Wars 31, page 30, which Sarna.net keeps: ${FUTURE_WARS_31}. It is also in ${MEX.maker}.`, edition: DEFAULT_AERO_EDITION });
const SPECTRE = {
  chassis: "Spectre II", site: MEX, page: MEX_PAGE, by: "J.D.", edition: DEFAULT_AERO_EDITION, unitType: "conventional-fighter", vstol: true, year: 3057, tons: 50, safe: 3, engine: "ice", fuelTons: 3.5,
  source: `Designed by J.D. for the newsgroup rec.games.mecha in 1994, from ${MEX.maker}, which Sarna.net keeps: ${MEX_PAGE}`,
  armor: armor(3, 18, 11, 8), heatSinks: { type: "single", count: 0 },
} as const;
const SPECTRE_ARMOR = `Its file lists 50 armor points and says 48, which is what its 3 tons give: two came off the aft. ${PLACED}. ${VTOL} ${GUESSED}`;

export const MEX_FIGHTERS: readonly LiveFighter[] = [
  {
    id: "mex-a-10i", chassis: "Thunderbolt III", model: "A-10I", ...magazine("D.H."), year: 3055, tons: 100, safe: 5, engine: "xl", fuelTons: 14.5, armor: armor(15, 68, 70, 32), heatSinks: { type: "double", count: 8 },
    mounts: [
      ["NO", "large-pulse-laser-is"], ["NO", "gauss-rifle-is"], ["NO", "ammo-gauss-rifle-is", 2], ...times(2, ["NO", "medium-laser-is"]),
      ...wings("lrm-15-is"), ...wings("artemis-iv-is"), ...wings("ammo-lrm-15-is", 2), ...wings("medium-pulse-laser-is"),
    ],
    bv: 2234, remark: `${FOLDED} ${GUESSED}`,
  },
  {
    id: "mex-bk-f1r", chassis: "Backfire", model: "BK-F1R", ...magazine("B.S."), year: 3055, tons: 90, safe: 4, fuelTons: 5, armor: armor(14, 68, 66, 24), heatSinks: { type: "single", count: 15 },
    mounts: [...times(2, ["NO", "large-laser-is"]), ...wings("medium-laser-is"), ...times(4, ["AF", "srm-6-is"]), ["AF", "ammo-srm-6-is", 4], ["AF", "ac-20-is"], ["AF", "ammo-ac-20-is", 4]],
    bv: 1349, remark: `The medium lasers in its wings are on its record sheet and not in its text; with them it weighs its 90 tons. It had two armor points more than its 14 tons give: they came off the nose. ${FOLDED} ${GUESSED}`,
  },
  {
    id: "mex-std-002", chassis: "Stardust", model: "STD-002", ...magazine("F.J."), year: 3056, tons: 80, safe: 5, fuelTons: 10, armor: armor(13.5, 60, 62, 32), heatSinks: { type: "single", count: 14 },
    mounts: [...times(4, ["NO", "lrm-5-is"]), ["NO", "ammo-lrm-5-is", 2], ...times(4, ["LW", "lrm-5-is"]), ...times(4, ["RW", "lrm-5-is"]), ...wings("ammo-lrm-5-is")],
    bv: 1422, remark: FOLDED,
  },
  {
    ...SPECTRE, id: "mex-spectre-ii-mk-i", model: "Mk I",
    mounts: [["NO", "ultra-ac-10-is"], ["AF", "ammo-ultra-ac-10-is", 3], ["NO", "lrm-5-is"], ...wings("lrm-5-is"), ["AF", "ammo-lrm-5-is", 2], ["NO", "machine-gun-is"], ["AF", "machine-gun-is"], ["AF", "ammo-machine-gun-is"]],
    bv: 537, remark: `${SPECTRE_ARMOR} With the gear's 2.5 tons this version is a ton too heavy, so it fits the current rules only.`,
  },
  {
    ...SPECTRE, id: "mex-spectre-ii-mk-ii", model: "Mk II",
    mounts: [["NO", "arrow-iv-is"], ["AF", "ammo-arrow-iv-is", 8], ["NO", "machine-gun-is"], ["AF", "machine-gun-is"], ["AF", "ammo-machine-gun-is"]],
    bv: 599, remark: SPECTRE_ARMOR,
  },
  {
    id: "mex-eaglet", chassis: "Eaglet", model: "", site: MEX, page: MEX_PAGE, edition: DEFAULT_AERO_EDITION, year: 3055, tons: 45, safe: 7, fuelTons: 5, armor: armor(7, 29, 31, 21), heatSinks: { type: "single", count: 6 },
    source: `Designer unknown. Found in the rec.games.mecha design list of ${MEX.maker}, which Sarna.net keeps: ${MEX_PAGE}`,
    mounts: [["NO", "medium-laser-is"], ...wings("medium-laser-is"), ["NO", "large-laser-is"], ...wings("lrm-5-is"), ...wings("ammo-lrm-5-is")],
    bv: 974, remark: `${FOLDED} ${GUESSED}`,
  },
];

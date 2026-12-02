// What BattleTech Master Rules, Revised Edition (FanPro 35000) lists of the one equipment catalog: each catalog row its Weapons and
// Equipment Tables print (printed pp. 121-123, read against the page images), the standard ammunition of each weapon that table gives an
// Ammo Per Ton figure, and the jump jet of the construction text (p. 118). A row not listed here is not offered under the edition. The
// figures are the rows' own; the few the book prints differently are the rows' `editions` overlays. Not listed yet: the book's special
// munitions (pp. 133, 141-146), and the Long Tom, which has no catalog row. Plain data.

const page = (printed: number, ids: string[]): [id: string, page: number][] => ids.map((id) => [id, printed]);

export const MASTER_RULES_REVISED_LIST: readonly (readonly [id: string, page: number])[] = [
  ...page(118, [
    "jump-jet-is", "jump-jet-clan",
  ]),
  ...page(121, [
    "er-large-laser-is", "er-medium-laser-is", "er-small-laser-is", "flamer-is", "large-laser-is", "medium-laser-is", "small-laser-is", "ppc-is",
    "er-ppc-is", "large-pulse-laser-is", "medium-pulse-laser-is", "small-pulse-laser-is", "ams-is", "ammo-ams-is", "ac-2-is", "ammo-ac-2-is",
    "ac-5-is", "ammo-ac-5-is", "ac-10-is", "ammo-ac-10-is", "ac-20-is", "ammo-ac-20-is", "vehicle-flamer-is", "ammo-vehicle-flamer-is",
    "heavy-gauss-rifle-is", "ammo-heavy-gauss-rifle-is", "gauss-rifle-is", "ammo-gauss-rifle-is", "light-gauss-rifle-is", "ammo-light-gauss-rifle-is",
    "lb-2-x-ac-is", "ammo-lb-2-x-is", "ammo-lb-2-x-cluster-is", "lb-5-x-ac-is", "ammo-lb-5-x-is", "ammo-lb-5-x-cluster-is", "lb-10-x-ac-is",
    "ammo-lb-10-x-is", "ammo-lb-10-x-cluster-is", "lb-20-x-ac-is", "ammo-lb-20-x-is", "ammo-lb-20-x-cluster-is", "machine-gun-is",
    "ammo-machine-gun-is", "ammo-machine-gun-half-is", "rotary-ac-2-is", "ammo-rotary-ac-2-is", "rotary-ac-5-is", "ammo-rotary-ac-5-is",
    "ultra-ac-2-is", "ammo-ultra-ac-2-is", "ultra-ac-5-is", "ammo-ultra-ac-5-is", "ultra-ac-10-is", "ammo-ultra-ac-10-is", "ultra-ac-20-is",
    "ammo-ultra-ac-20-is", "improved-narc-launcher-is", "ammo-improved-narc-launcher-is", "lrm-5-is", "ammo-lrm-5-is", "lrm-10-is", "ammo-lrm-10-is",
    "lrm-15-is", "ammo-lrm-15-is", "lrm-20-is", "ammo-lrm-20-is", "mrm-10-is", "ammo-mrm-10-is", "mrm-20-is", "ammo-mrm-20-is", "mrm-30-is",
    "ammo-mrm-30-is", "mrm-40-is", "ammo-mrm-40-is", "narc-missile-beacon-is", "ammo-narc-missile-beacon-is", "rocket-launcher-10-is",
    "rocket-launcher-15-is", "rocket-launcher-20-is",
  ]),
  ...page(122, [
    "srm-2-is", "ammo-srm-2-is", "srm-4-is", "ammo-srm-4-is", "srm-6-is", "ammo-srm-6-is", "streak-srm-2-is", "ammo-streak-srm-2-is",
    "streak-srm-4-is", "ammo-streak-srm-4-is", "streak-srm-6-is", "ammo-streak-srm-6-is", "arrow-iv-is", "ammo-arrow-iv-is",
    "ammo-arrow-iv-cluster-is", "sniper-artillery-is", "ammo-sniper-artillery-is", "thumper-artillery-is", "ammo-thumper-artillery-is", "a-pods-is",
    "artemis-iv-is", "beagle-active-probe-is", "case-is", "c3-computer-master-is", "c3-computer-slave-is", "guardian-ecm-suite-is", "hatchet-is",
    "improved-c3-computer-is", "double-heat-sink-is", "heat-sink-is", "masc-is", "sword-is", "tag-is", "targeting-computer-is", "tsm-is",
    "er-large-laser-clan", "er-medium-laser-clan", "er-small-laser-clan", "er-micro-laser-clan", "heavy-large-laser-clan", "heavy-medium-laser-clan",
    "heavy-small-laser-clan", "flamer-clan", "er-ppc-clan", "large-pulse-laser-clan", "medium-pulse-laser-clan", "small-pulse-laser-clan",
    "micro-pulse-laser-clan",
  ]),
  ...page(123, [
    "ams-clan", "ammo-ams-clan", "vehicle-flamer-clan", "ammo-vehicle-flamer-clan", "gauss-rifle-clan", "ammo-gauss-rifle-clan", "lb-2-x-ac-clan",
    "ammo-lb-2-x-clan", "ammo-lb-2-x-cluster-clan", "lb-5-x-ac-clan", "ammo-lb-5-x-clan", "ammo-lb-5-x-cluster-clan", "lb-10-x-ac-clan",
    "ammo-lb-10-x-clan", "ammo-lb-10-x-cluster-clan", "lb-20-x-ac-clan", "ammo-lb-20-x-clan", "ammo-lb-20-x-cluster-clan", "heavy-machine-gun-clan",
    "ammo-heavy-machine-gun-clan", "ammo-heavy-machine-gun-half-clan", "machine-gun-clan", "ammo-machine-gun-clan", "ammo-machine-gun-half-clan",
    "light-machine-gun-clan", "ammo-light-machine-gun-clan", "ammo-light-machine-gun-half-clan", "ultra-ac-2-clan", "ammo-ultra-ac-2-clan",
    "ultra-ac-5-clan", "ammo-ultra-ac-5-clan", "ultra-ac-10-clan", "ammo-ultra-ac-10-clan", "ultra-ac-20-clan", "ammo-ultra-ac-20-clan", "atm-3-clan",
    "ammo-atm-3-clan", "atm-6-clan", "ammo-atm-6-clan", "atm-9-clan", "ammo-atm-9-clan", "atm-12-clan", "ammo-atm-12-clan", "ammo-er-atm-clan",
    "ammo-he-atm-clan", "lrm-5-clan", "ammo-lrm-5-clan", "lrm-10-clan", "ammo-lrm-10-clan", "lrm-15-clan", "ammo-lrm-15-clan", "lrm-20-clan",
    "ammo-lrm-20-clan", "narc-missile-beacon-clan", "ammo-narc-missile-beacon-clan", "srm-2-clan", "ammo-srm-2-clan", "srm-4-clan", "ammo-srm-4-clan",
    "srm-6-clan", "ammo-srm-6-clan", "streak-srm-2-clan", "ammo-streak-srm-2-clan", "streak-srm-4-clan", "ammo-streak-srm-4-clan",
    "streak-srm-6-clan", "ammo-streak-srm-6-clan", "arrow-iv-clan", "ammo-arrow-iv-clan", "ammo-arrow-iv-cluster-clan", "sniper-artillery-clan",
    "ammo-sniper-artillery-clan", "thumper-artillery-clan", "ammo-thumper-artillery-clan", "active-probe-clan", "light-active-probe-clan",
    "a-pods-clan", "artemis-iv-clan", "case-clan", "double-heat-sink-clan", "heat-sink-clan", "ecm-suite-clan", "masc-clan", "tag-clan",
    "light-tag-clan", "targeting-computer-clan",
  ]),
];

// The battle armor that sites still online give only as text: built here with credit and a link, and none of their story kept.
import { BTBOOKS } from "./btbooks-mechs";
import type { LiveMechSite } from "./live-mechs";

export interface LiveSuit {
  readonly id: string;
  readonly chassis: string;
  readonly model: string;
  readonly site: LiveMechSite;
  readonly page: string;
  /** Its designer, as the site names them. */
  readonly by: string;
  readonly year: number;
  readonly weightClass: "pal" | "medium";
  readonly ground: number;
  /** Jumping MP of its jump jets. */
  readonly jump: number;
  readonly armor: { readonly type: "standard-advanced" | "stealth-improved"; readonly points: number; readonly slots: { readonly ra: number; readonly la: number; readonly body: number } };
  /** The same manipulator in both arms. */
  readonly manipulators: "basic" | "basic-mine" | "armored-glove";
  readonly ra: readonly string[];
  readonly la: readonly string[];
  readonly body: readonly string[];
  /** The Battle Value its page prints for the four troopers. */
  readonly bv: number;
  /** Where we differ from its page. */
  readonly remark?: string;
}

const MAGSHOT = "ba-magshot-gauss-rifle-is";
const DAVID = "ba-david-light-gauss-rifle-is";
const LIGHT_MG = "ba-light-machine-gun-is";
const MG = "ba-machine-gun-is";
const HEAVY_MG = "ba-heavy-machine-gun-is";
const FIREDRAKE = "ba-firedrake-support-needler-is";
const FLAMER = "ba-flamer-is";
const TAG = "ba-light-tag-is";
const SENSORS = "ba-improved-sensors-is";
const LIFE_SUPPORT = "ba-extended-life-support-is";
const FUEL = "ba-fuel-tank-is";
const SPACE = "ba-space-operations-adaptation-is";
const LAMP = "ba-searchlight-is";
const AP_MOUNT = "ba-ap-mount-is";

type Slots = readonly [ra: number, la: number, body: number];
const suit = (id: string, chassis: string, model: string, thread: number, bv: number, slots: Slots, arms: Pick<LiveSuit, "ra" | "la" | "body">, options: Partial<Pick<LiveSuit, "year" | "weightClass" | "ground" | "jump" | "manipulators" | "remark">> & { stealth?: number } = {}): LiveSuit => {
  const { stealth, ...rest } = options;
  return {
    id: `btbooks-${id}`, chassis, model, site: BTBOOKS, page: `http://forums.btbooks.ru/viewtopic.php?t=${String(thread)}`, by: "Strange_novice",
    year: 3070, weightClass: "medium", ground: 1, jump: 3, manipulators: "basic",
    armor: { type: stealth === undefined ? "standard-advanced" : "stealth-improved", points: stealth ?? 10, slots: { ra: slots[0], la: slots[1], body: slots[2] } },
    ...arms, bv, ...rest,
  };
};
const ON_FOOT = { ground: 3, jump: 0 };

export const LIVE_SUITS: readonly LiveSuit[] = [
  suit("wd-ht", "Windhover", "WD-HT", 7361, 266, [1, 2, 2], { ra: [DAVID], la: [DAVID], body: [TAG, "ba-heat-sensor-is"] }, { stealth: 7, year: 3060 }),
  suit("dpr-01", "Dark Spectre", "DPR-01", 7364, 314, [0, 1, 4], { ra: [MAGSHOT], la: [LIGHT_MG, AP_MOUNT], body: [] }, { stealth: 7 }),
  suit("esq-01", "Esquire", "ESQ-01", 7473, 268, [2, 2, 1], { ra: [FIREDRAKE], la: [FIREDRAKE], body: [MAGSHOT] }),
  suit("esq-02", "Esquire", "ESQ-02", 7473, 272, [1, 2, 2], { ra: [LIGHT_MG], la: [FIREDRAKE], body: [LIGHT_MG, LIGHT_MG] }),
  suit("esq-03", "Esquire", "ESQ-03", 7473, 242, [1, 1, 3], { ra: [FLAMER, LAMP], la: [FLAMER, AP_MOUNT], body: [TAG] }, ON_FOOT),
  suit("esq-04", "Esquire", "ESQ-04", 7473, 258, [1, 1, 3], { ra: [HEAVY_MG, LAMP], la: [HEAVY_MG, AP_MOUNT], body: [TAG] }, ON_FOOT),
  suit("esq-05", "Esquire", "ESQ-05", 7473, 263, [1, 1, 3], { ra: [MG, LAMP], la: [MG, AP_MOUNT], body: [SENSORS] }),
  suit("str-01", "Rooster", "STR-01", 7491, 264, [0, 2, 3], { ra: [HEAVY_MG], la: [MG], body: [LIFE_SUPPORT] }),
  suit("rtr-02", "Rooster", "RTR-02", 7491, 336, [0, 2, 3], { ra: [MAGSHOT], la: [LIGHT_MG], body: [LIFE_SUPPORT] }, { remark: "Its page leaves out the list of its equipment. The manipulators and the extended life support are from its story, and with them its weight, price and Battle Value come out as printed." }),
  suit("gst-01", "Ghost Rider", "GST-01", 7491, 218, [1, 2, 2], { ra: [LIGHT_MG], la: [FIREDRAKE], body: [TAG, SENSORS] }, { stealth: 7, manipulators: "basic-mine" }),
  suit("vwl-01", "Void Walker", "VWL-01", 7491, 216, [1, 3, 1], { ra: [MG], la: [], body: [LIFE_SUPPORT, FUEL, SPACE] }),
  suit("vwl-02", "Void Walker", "VWL-02", 7491, 208, [2, 2, 1], { ra: [FIREDRAKE], la: [FIREDRAKE], body: [LIFE_SUPPORT, FUEL, SPACE] }),
  suit("drf-01", "Dragon Flame", "DRF-01", 7491, 242, [1, 1, 3], { ra: [FLAMER, LAMP], la: [FLAMER, AP_MOUNT], body: [TAG] }, ON_FOOT),
  suit("drf-02", "Dragon Fury", "DRF-02", 7491, 258, [1, 1, 3], { ra: [HEAVY_MG, LAMP], la: [HEAVY_MG, AP_MOUNT], body: [TAG] }, ON_FOOT),
  suit("sdw-01", "Shadow", "SDW-01", 7491, 90, [1, 2, 2], { ra: [LIGHT_MG], la: [], body: [] }, { stealth: 2, weightClass: "pal", ground: 3, manipulators: "armored-glove" }),
  suit("sdw-02", "Shadow", "SDW-02", 7491, 93, [1, 2, 2], { ra: [MG], la: [], body: ["ba-mechanical-jump-booster-is"] }, { stealth: 2, weightClass: "pal", ground: 3, jump: 0, manipulators: "armored-glove" }),
];

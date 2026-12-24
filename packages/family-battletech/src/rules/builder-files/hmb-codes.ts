// The numbers Heavy Metal Battle Armor (.hmb) gives to armor, manipulators and items. They were worked out from 58 saved files, nearly all of them published
// suits: a number is proven where the suit's own weight adds up only with that item (to the kilogram), or its write-up names it. The program keeps its
// launchers in runs by size (IS, Clan, one-shot), so a run with a proven member gives the rest; those, and a few between two proven neighbors, are marked `guessed`.

export const HMB_ARMOR: Record<number, string> = {
  0: "standard",
  1: "standard-advanced",
  3: "stealth-basic",
  4: "stealth-prototype",
  5: "stealth-standard",
  6: "stealth-improved",
  7: "fire-resistant",
  8: "mimetic",
};

export const HMB_MANIPULATORS: Record<number, string> = {
  0: "none",
  1: "armored-glove",
  2: "basic",
  3: "basic-mine",
  4: "battle-claw",
  5: "battle-claw-magnets",
  6: "battle-claw-vibro",
  7: "heavy-claw",
  9: "salvage-arm",
  10: "cargo-lifter",
  11: "industrial-drill",
};

/** An item: the catalog row's id without its tech base, the base the number stands for (absent: the suit's own), and the shots a weapon comes with. */
export interface HmbItem {
  stem: string;
  tech?: "inner-sphere" | "clan";
  shots?: number;
  guessed?: true;
}

const IS = "inner-sphere";
const guessed = true;
const run = (first: number, sizes: number, stem: string, tech: HmbItem["tech"], proven: readonly number[], end = ""): [number, HmbItem][] =>
  Array.from({ length: sizes }, (_, i) => [first + i, { stem: `${stem}-${String(i + 1)}${end}`, ...(tech ? { tech } : {}), ...(proven.includes(i + 1) ? {} : { guessed }) }]);

export const HMB_ITEMS = new Map<number, HmbItem>([
  [51, { stem: "ba-light-machine-gun", guessed }],
  [52, { stem: "ba-machine-gun", shots: 50 }],
  [53, { stem: "ba-heavy-machine-gun", shots: 50 }],
  [54, { stem: "ba-flamer", shots: 10 }],
  [55, { stem: "ba-medium-laser", tech: IS, shots: 30 }],
  [56, { stem: "ba-small-laser", shots: 30 }],
  [57, { stem: "ba-heavy-medium-laser", tech: "clan", guessed }],
  [58, { stem: "ba-heavy-small-laser", tech: "clan", guessed }],
  [59, { stem: "ba-er-medium-laser", tech: IS, guessed }],
  [60, { stem: "ba-er-medium-laser", tech: "clan", guessed }],
  [61, { stem: "ba-er-small-laser", tech: IS, shots: 20 }],
  [62, { stem: "ba-er-small-laser", tech: "clan", shots: 20 }],
  [63, { stem: "ba-er-micro-laser", tech: "clan", shots: 30 }],
  [64, { stem: "ba-medium-pulse-laser", tech: IS, shots: 12 }],
  [65, { stem: "ba-medium-pulse-laser", tech: "clan", shots: 12 }],
  [66, { stem: "ba-small-pulse-laser", tech: IS, shots: 14 }],
  [67, { stem: "ba-small-pulse-laser", tech: "clan", shots: 14, guessed }],
  [68, { stem: "ba-micro-pulse-laser", tech: "clan", shots: 17 }],
  [69, { stem: "ba-support-ppc", tech: IS, shots: 14 }],
  [71, { stem: "ba-magshot-gauss-rifle", tech: IS, shots: 20 }],
  [74, { stem: "ba-light-recoilless-rifle", shots: 20 }],
  [75, { stem: "ba-medium-recoilless-rifle", shots: 20 }],
  [76, { stem: "ba-heavy-recoilless-rifle", guessed }],
  ...run(77, 6, "ba-srm", IS, [1, 4]),
  ...run(83, 6, "ba-srm", "clan", [2]),
  ...run(89, 6, "ba-srm", IS, [2], "-os"),
  ...run(95, 6, "ba-srm", "clan", [1, 2], "-os"),
  ...run(101, 6, "ba-advanced-srm", "clan", [2, 5]),
  ...run(107, 6, "ba-advanced-srm", "clan", [], "-os"),
  ...run(113, 5, "ba-mrm", IS, []),
  ...run(123, 5, "ba-lrm", IS, [5]),
  ...run(128, 5, "ba-lrm", IS, [], "-os"),
  ...run(133, 5, "ba-lrm", "clan", [2]),
  ...run(138, 5, "ba-lrm", "clan", [], "-os"),
  ...run(143, 5, "ba-rocket-launcher", IS, [5]),
  [148, { stem: "ba-compact-narc" }],
  [151, { stem: "ba-heavy-grenade-launcher", shots: 20 }],
  [152, { stem: "ba-micro-grenade-launcher", shots: 20 }],
  [153, { stem: "ba-light-tag", shots: 60 }],
  [155, { stem: "ba-mine-dispenser" }],
  [156, { stem: "ba-pop-up-mine" }],
  [159, { stem: "ba-ecm-suite", tech: IS }],
  [160, { stem: "ba-ecm-suite", tech: "clan", guessed }],
  [161, { stem: "ba-active-probe", tech: IS }],
  [162, { stem: "ba-active-probe", tech: "clan", guessed }],
  [163, { stem: "ba-improved-sensors", tech: IS }],
  [164, { stem: "ba-improved-sensors", tech: "clan" }],
  [165, { stem: "ba-heat-sensor" }],
  [166, { stem: "ba-camo-system" }],
  [167, { stem: "ba-cutting-torch" }],
  [168, { stem: "ba-extended-life-support" }],
  [169, { stem: "ba-fuel-tank" }],
  [170, { stem: "ba-laser-microphone" }],
  [171, { stem: "ba-magnetic-clamps" }],
  [172, { stem: "ba-power-pack" }],
  [173, { stem: "ba-searchlight" }],
  [174, { stem: "ba-shotgun-microphone", guessed }],
  [175, { stem: "ba-space-operations-adaptation" }],
  [176, { stem: "ba-mission-equipment" }],
  [177, { stem: "ba-ap-mount" }],
  [255, { stem: "ba-bearhunter-superheavy-ac", tech: "clan", shots: 20 }],
  [257, { stem: "ba-king-david-light-gauss-rifle", tech: IS, shots: 20 }],
  [258, { stem: "ba-firedrake-support-needler", tech: IS, shots: 30 }],
  [259, { stem: "ba-man-portable-plasma-rifle", tech: IS, shots: 20 }],
  [260, { stem: "ba-taser", tech: IS }],
]);

/** An empty modular mount, in the bare suit that a file's configurations are made from. */
export const HMB_EMPTY = 50;
/** From here on an item is one the player added to the program; its record stands after the configuration's items. */
export const HMB_OWN = 431;
/** The infantry weapons whose write-up names them, by catalog row. The program lists some hundred more, which no file we have names. */
export const HMB_INFANTRY: Record<number, string> = { 247: "inf-gauss-rifle-thunderstroke-is" };

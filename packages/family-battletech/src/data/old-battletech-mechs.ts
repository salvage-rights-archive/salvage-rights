// The 'Mechs that the German site Old BattleTech gives only as printed sheets (.htm, .pdf and .doc): all that MechForce UK published, and a few of its readers' own. The designs it gives as
// files stay on the site, where our import opens them. Not here: the Falcon Eyrie, whose configurations cannot share one base; configuration F of the Hades, which has less armor than the
// others; the Wotan with a rotary autocannon made for it alone; the Mackie 5S, which may be an official design; and two sheets of official 'Mechs.
import type { LiveMechRow, LiveMechSite } from "./live-mechs";

export const OLD_BATTLETECH: LiveMechSite = { id: "oldbattletech", maker: "Old BattleTech" };
const PAGE = "https://oldbattletech.de/artikel.php?id=146";
const MECHFORCE_UK = "MechForce UK";
const FUHRKEN = "Sven Fuhrken";
const GEHRLEIN = "Alexander Gehrlein";

const MASC = "The sheets do not say where its MASC is, so its place is our choice.";
const C3 = "Its sheet prints a Battle Value without the C3 computer.";
const LYKOPHOS =
  "The sheets put the armor and the MASC in other places on each configuration, which an OmniMech cannot do. All have the armor of configuration A here, and some heat sinks of the others moved to make room.";
const STEAM_HAMMER = "Its table has one point of armor more than its tons buy, so the rear of the center torso has one less here. Its page gives no year; 3060 is ours.";

const row = (id: string, chassis: string, model: string, tons: number, by: string | undefined, options: { omni?: string; unused?: number; remark?: string } = {}): LiveMechRow => [id, chassis, model, tons, OLD_BATTLETECH, PAGE, by, options.remark, options.unused, options.omni];

export const OLD_BATTLETECH_MECHS: readonly LiveMechRow[] = [
  row("mfuk-axm-2na", "Axman", "AXM-2NA", 65, MECHFORCE_UK),
  row("mfuk-cn9-ylw4", "Centurion", "CN9-YLW4", 50, MECHFORCE_UK, { remark: "Its sheet calls it CN9-YLW2. An official design has that name, so ours has the next free number." }),
  row("mfuk-dreadnought-mk-i", "Dreadnought", "Mk I", 85, MECHFORCE_UK, { unused: 0.5 }),
  row("mfuk-full-metal-jacket-mk-iii", "Full Metal Jacket", "Mk III", 85, MECHFORCE_UK),
  row("mfuk-highlander-ii-clay", "Highlander II", "Clay", 90, MECHFORCE_UK, { unused: 1, remark: "Its sheet gives a total of 90 tons, but the parts it lists weigh 89 and leave one slot in the head empty. We built what it lists." }),
  row("mfuk-highlander-iic-uk", "Highlander IIC", "UK", 90, MECHFORCE_UK),
  row("mfuk-hydra", "Hydra", "", 70, MECHFORCE_UK),
  row("mfuk-ironclad-mk-ii", "Ironclad", "Mk II", 85, MECHFORCE_UK),
  row("mfuk-jagermech-iic", "JagerMech IIC", "", 100, MECHFORCE_UK),
  row("mfuk-jagermech-iic-v2", "JagerMech IIC", "V2", 100, MECHFORCE_UK),
  row("mfuk-katyusha-1a", "Katyusha", "1A", 100, MECHFORCE_UK, { unused: 0.5 }),
  row("mfuk-katyusha-1b", "Katyusha", "1B", 100, MECHFORCE_UK, { unused: 0.5 }),
  row("mfuk-mackie-m5k-10e", "Mackie", "M5K-10E", 100, MECHFORCE_UK, { unused: 1 }),
  row("mfuk-rifleman-ii-a", "Rifleman II", "A", 80, MECHFORCE_UK),
  row("mfuk-rifleman-ii-b", "Rifleman II", "B", 80, MECHFORCE_UK),
  row("mfuk-templar-crd-6t", "Templar", "CRD-6T", 65, MECHFORCE_UK),
  row("mfuk-templar-crg-1g", "Templar", "CRG-1G", 65, MECHFORCE_UK),
  row("mfuk-warhammer-6-wdr", "Warhammer", "6-WDR", 70, MECHFORCE_UK),
  row("mfuk-warhammer-6-wdr-c3", "Warhammer", "6-WDR-C3", 70, MECHFORCE_UK, { remark: C3 }),
  row("mfuk-hades-prime", "Hades", "Prime", 65, MECHFORCE_UK, { omni: "mfuk-hades", remark: C3 }),
  row("mfuk-hades-a", "Hades", "A", 65, MECHFORCE_UK, { omni: "mfuk-hades", unused: 0.25, remark: C3 }),
  row("mfuk-hades-b", "Hades", "B", 65, MECHFORCE_UK, { omni: "mfuk-hades", remark: C3 }),
  row("mfuk-hades-c", "Hades", "C", 65, MECHFORCE_UK, { omni: "mfuk-hades", remark: C3 }),
  row("mfuk-hades-d", "Hades", "D", 65, MECHFORCE_UK, { omni: "mfuk-hades", remark: C3 }),
  row("mfuk-hades-e", "Hades", "E", 65, MECHFORCE_UK, { omni: "mfuk-hades", remark: C3 }),
  row("mfuk-hades-g", "Hades", "G", 65, MECHFORCE_UK, { omni: "mfuk-hades", remark: C3 }),
  row("mfuk-iron-bear-prime", "Iron Bear", "Prime", 50, MECHFORCE_UK, { omni: "mfuk-iron-bear" }),
  row("mfuk-iron-bear-a", "Iron Bear", "A", 50, MECHFORCE_UK, { omni: "mfuk-iron-bear" }),
  row("mfuk-iron-bear-b", "Iron Bear", "B", 50, MECHFORCE_UK, { omni: "mfuk-iron-bear" }),
  row("mfuk-iron-bear-c", "Iron Bear", "C", 50, MECHFORCE_UK, { omni: "mfuk-iron-bear" }),
  row("mfuk-iron-bear-d", "Iron Bear", "D", 50, MECHFORCE_UK, { omni: "mfuk-iron-bear" }),
  row("mfuk-iron-bear-e", "Iron Bear", "E", 50, MECHFORCE_UK, { omni: "mfuk-iron-bear" }),
  row("mfuk-lykophos-prime", "Lykophos", "Prime", 80, MECHFORCE_UK, { omni: "mfuk-lykophos", remark: LYKOPHOS }),
  row("mfuk-lykophos-a", "Lykophos", "A", 80, MECHFORCE_UK, { omni: "mfuk-lykophos", remark: LYKOPHOS }),
  row("mfuk-lykophos-b", "Lykophos", "B", 80, MECHFORCE_UK, { omni: "mfuk-lykophos", remark: LYKOPHOS }),
  row("mfuk-lykophos-c", "Lykophos", "C", 80, MECHFORCE_UK, { omni: "mfuk-lykophos", remark: LYKOPHOS }),
  row("mfuk-tree-frog-prime", "Tree Frog", "Prime", 30, MECHFORCE_UK, { omni: "mfuk-tree-frog" }),
  row("mfuk-tree-frog-a", "Tree Frog", "A", 30, MECHFORCE_UK, { omni: "mfuk-tree-frog" }),
  row("mfuk-tree-frog-b", "Tree Frog", "B", 30, MECHFORCE_UK, { omni: "mfuk-tree-frog" }),
  row("mfuk-tree-frog-c", "Tree Frog", "C", 30, MECHFORCE_UK, { omni: "mfuk-tree-frog" }),
  row("mfuk-tree-frog-d", "Tree Frog", "D", 30, MECHFORCE_UK, { omni: "mfuk-tree-frog" }),
  row("mfuk-wind-coyote-prime", "Wind Coyote", "Prime", 35, MECHFORCE_UK, { omni: "mfuk-wind-coyote", remark: MASC }),
  row("mfuk-wind-coyote-a", "Wind Coyote", "A", 35, MECHFORCE_UK, { omni: "mfuk-wind-coyote", remark: MASC }),
  row("mfuk-wind-coyote-b", "Wind Coyote", "B", 35, MECHFORCE_UK, { omni: "mfuk-wind-coyote", remark: MASC }),
  row("mfuk-wind-coyote-c", "Wind Coyote", "C", 35, MECHFORCE_UK, { omni: "mfuk-wind-coyote", remark: MASC }),
  row("mfuk-wind-coyote-d", "Wind Coyote", "D", 35, MECHFORCE_UK, { omni: "mfuk-wind-coyote", remark: MASC }),
  row("mfuk-wind-coyote-e", "Wind Coyote", "E", 35, MECHFORCE_UK, { omni: "mfuk-wind-coyote", remark: MASC }),
  row("mfuk-wotan-prime", "Wotan", "Prime", 60, MECHFORCE_UK, { omni: "mfuk-wotan", remark: MASC }),
  row("mfuk-wotan-a", "Wotan", "A", 60, MECHFORCE_UK, { omni: "mfuk-wotan", remark: MASC }),
  row("mfuk-wotan-b", "Wotan", "B", 60, MECHFORCE_UK, { omni: "mfuk-wotan", remark: MASC }),
  row("mfuk-wotan-c", "Wotan", "C", 60, MECHFORCE_UK, { omni: "mfuk-wotan", remark: MASC }),
  row("mfuk-wotan-d", "Wotan", "D", 60, MECHFORCE_UK, { omni: "mfuk-wotan", remark: "Its sheet prints a Battle Value of 2,129, and we count 2,158. The sheets do not say where its MASC is, so its place is our choice." }),
  row("mfuk-timber-wolf-kh", "Timber Wolf", "KH", 75, MECHFORCE_UK, { omni: "mfuk-timber-wolf", remark: C3 }),
  row("mfuk-timber-wolf-kh-c", "Timber Wolf", "KH-C", 75, MECHFORCE_UK, { omni: "mfuk-timber-wolf", remark: C3 }),
  row("oldbt-shd-2l", "Shadow Hawk", "SHD-2L", 55, undefined),
  row("oldbt-bkw-7hja", "Black Watch", "BKW-7HJA", 85, FUHRKEN),
  row("oldbt-lu-5-yn", "Lung-yen", "LU-5-YN", 40, FUHRKEN, { remark: "Its page gives no year; 3063 is ours." }),
  row("oldbt-urn-5i", "Urian", "URN-5I", 90, FUHRKEN, { remark: "Its page names a 270 engine, and its table a 340 of 13.5 tons. Only the 270 fits its speed and its tonnage. Its page gives no year; 3063 is ours. The arms have no lower arm and no hand: without that there is no room for its armor." }),
  row("oldbt-steam-hammer-prime", "Steam Hammer", "STH-1M", 60, FUHRKEN, { omni: "oldbt-steam-hammer", remark: STEAM_HAMMER }),
  row("oldbt-steam-hammer-a", "Steam Hammer", "STH-1MA", 60, FUHRKEN, { omni: "oldbt-steam-hammer", remark: STEAM_HAMMER }),
  row("oldbt-steam-hammer-b", "Steam Hammer", "STH-1MB", 60, FUHRKEN, { omni: "oldbt-steam-hammer", remark: STEAM_HAMMER }),
  row("oldbt-steam-hammer-c", "Steam Hammer", "STH-1MC", 60, FUHRKEN, { omni: "oldbt-steam-hammer", remark: STEAM_HAMMER }),
  row("oldbt-steam-hammer-d", "Steam Hammer", "STH-1MD", 60, FUHRKEN, { omni: "oldbt-steam-hammer", remark: STEAM_HAMMER }),
  row("oldbt-mad-cat-balu", "Timber Wolf", "Balu", 75, GEHRLEIN, { omni: "oldbt-mad-cat", unused: 0.5 }),
  row("oldbt-mad-cat-ghost", "Timber Wolf", "Ghost", 75, undefined, { omni: "oldbt-mad-cat", unused: 0.5 }),
  row("oldbt-mad-cat-ghost-2", "Timber Wolf", "Ghost 2", 75, undefined, { omni: "oldbt-mad-cat", unused: 0.5, remark: "Its sheet prints a Battle Value of 2,470, and we count 2,555. It has lower arms beside the ER PPCs, which an OmniMech may not have, so ours has none." }),
];

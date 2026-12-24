// The 'Mechs of the workshop of the Russian btbooks.ru forum, which gives its designs as text in its threads. Not here: the Taskmaster TSK-QCM,
// half a ton too heavy, and the superheavy Mars and AT-ST-2, which have Clan engines.
import type { LiveMechRow, LiveMechSite } from "./live-mechs";

export const BTBOOKS: LiveMechSite = { id: "btbooks_ru", maker: "btbooks.ru, in Russian", edition: "total-warfare" };
const LITTLE_SCORPION = "Маленький Скорпион (Little Scorpion)";
const STRANGE_NOVICE = "Strange_novice";
const ACEFALCON = "acefalcon";

const YEAR = "Its page names no year for it, so ours is a guess.";
const TWO_LESS = `${YEAR} Its page prints a Battle Value two points higher than we count.`;
const WING = `${YEAR} Alpha Strike gives no Move for its partial wing, so it has no card.`;
const renamed = (name: string): string => `Its page calls it ${name}. Another design has that name, so ours has the next number.`;

const row = (id: string, chassis: string, model: string, tons: number, thread: number, by: string, options: { omni?: string; unused?: number; remark?: string } = {}): LiveMechRow => [
  `btbooks-${id}`, chassis, model, tons, BTBOOKS, `http://forums.btbooks.ru/viewtopic.php?t=${String(thread)}`, by, options.remark, options.unused, options.omni,
];

export const BTBOOKS_MECHS: readonly LiveMechRow[] = [
  row("hor-2r", "Hector II", "HOR-2R", 70, 6947, LITTLE_SCORPION),
  row("hor-2a2", "Hector", "HOR-2A2", 70, 6947, LITTLE_SCORPION, { remark: renamed("HOR-2A") }),
  row("zeu-6a2", "Zeus", "ZEU-6A2", 80, 7104, LITTLE_SCORPION, { remark: renamed("ZEU-6A") }),
  row("zeu-6r", "Zeus", "ZEU-6R", 80, 7104, LITTLE_SCORPION, { remark: "Its page dates it to 3029. The rules have its rocket launchers from 3064 on, so that is its year here." }),
  row("zeu-7s2", "Zeus", "ZEU-7S2", 80, 7104, LITTLE_SCORPION, { remark: renamed("ZEU-7S") }),
  row("zeu-7y2", "Zeus", "ZEU-7Y2", 80, 7104, LITTLE_SCORPION, { unused: 2.5, remark: `${renamed("ZEU-7Y")} The parts its page lists leave 2.5 tons unused.` }),
  row("zeu-8s2", "Zeus", "ZEU-8S2", 80, 7104, LITTLE_SCORPION, { remark: renamed("ZEU-8S") }),
  row("taskmaster-tsemp", "Taskmaster", "TSEMP", 50, 7293, "Fulcrum", { remark: YEAR }),
  row("tsm-5x", "Taskmaster", "TSM-5X", 50, 7293, "DoubleGreen"),
  row("tsk-a1", "Taskmaster", "TSK-A1", 50, 7293, STRANGE_NOVICE, { remark: YEAR }),
  row("tsk-a2", "Taskmaster", "TSK-A2", 50, 7293, STRANGE_NOVICE, { remark: YEAR }),
  row("tsk-a1s", "Taskmaster", "TSK-A1s", 50, 7293, STRANGE_NOVICE, { remark: YEAR }),
  row("arc-2rg", "Archer", "ARC-2RG Gorynich", 70, 7394, ACEFALCON),
  row("lhy-1x", "Leshy", "LHY-1X", 60, 7560, LITTLE_SCORPION),
  row("lhy-2x", "Leshy", "LHY-2X", 60, 7560, LITTLE_SCORPION),
  row("hls-01", "Hailstorm II", "HLS-01", 55, 7258, STRANGE_NOVICE, { remark: YEAR }),
  row("hls-02", "Hailstorm II", "HLS-02", 55, 7258, STRANGE_NOVICE, { remark: YEAR }),
  row("hls-01a", "Hailstorm", "HLS-01A", 55, 7761, STRANGE_NOVICE, { remark: YEAR }),
  row("hls-02j", "Hailstorm", "HLS-02J", 55, 7761, STRANGE_NOVICE, { remark: YEAR }),
  row("lgb-01t", "Lightbringer", "LGB-01T", 100, 7294, STRANGE_NOVICE, { remark: YEAR }),
  row("lgb-02t", "Lightbringer", "LGB-02T", 100, 7294, STRANGE_NOVICE, { remark: YEAR }),
  row("scr-01", "Screamer", "SCR-01", 55, 7307, STRANGE_NOVICE, { remark: YEAR }),
  row("scr-02", "Screamer", "SCR-02", 55, 7307, STRANGE_NOVICE, { remark: YEAR }),
  row("scr-03", "Screamer", "SCR-03", 55, 7307, STRANGE_NOVICE, { remark: YEAR }),
  row("scr-04", "Screamer", "SCR-04", 55, 7307, STRANGE_NOVICE, { remark: YEAR }),
  row("scr2-01", "Screamer II", "SCR-01", 55, 7313, STRANGE_NOVICE, { remark: YEAR }),
  row("scr2-02a", "Screamer II", "SCR-02a", 55, 7313, STRANGE_NOVICE, { remark: YEAR }),
  row("scr2-02e", "Screamer II", "SCR-02e", 55, 7313, STRANGE_NOVICE, { remark: YEAR }),
  row("scr2-04r", "Screamer II", "SCR-04r", 55, 7313, STRANGE_NOVICE, { remark: YEAR }),
  row("swd-01m", "Swordsman", "SWD-01M", 35, 7332, STRANGE_NOVICE, { remark: YEAR }),
  row("bbb-01", "Bumblebee", "BBB-01", 35, 7343, STRANGE_NOVICE, { remark: WING }),
  row("bbb-02", "Bumblebee", "BBB-02", 35, 7343, STRANGE_NOVICE, { remark: WING }),
  row("bbb-03", "Bumblebee", "BBB-03", 35, 7343, STRANGE_NOVICE, { remark: WING }),
  row("bbb-x", "Bumblebee", "BBB-X", 35, 7343, STRANGE_NOVICE, { remark: WING }),
  row("plx-01", "Polar Fox", "PLX-01", 100, 7345, STRANGE_NOVICE, { remark: YEAR }),
  row("ifq-01", "Iron Forger", "IFQ-01", 100, 7745, STRANGE_NOVICE, { remark: `${YEAR} Its text gives it triple-strength myomer, but its list does not, and there is no room for it.` }),
  row("ksh-t01", "Kshatriya", "KSH-T01", 75, 8429, "DoubleGreen"),
  row("ksh-t02", "Kshatriya", "KSH-T02", 75, 8429, "DoubleGreen"),
  row("ksh-t03", "Kshatriya", "KSH-T03", 75, 8429, "DoubleGreen"),
  row("ksh-t04", "Kshatriya", "KSH-T04", 75, 8429, "DoubleGreen"),
  row("slm-01", "Sledgehammer", "SLM-01", 100, 8429, STRANGE_NOVICE, { remark: YEAR }),
  row("rmj-1t", "Ramjet", "RMJ-1T", 50, 8463, ACEFALCON, { remark: YEAR }),
  row("rmj-2t", "Ramjet", "RMJ-2T", 50, 8463, ACEFALCON, { remark: YEAR }),
  row("rmj-3t", "Ramjet", "RMJ-3T", 50, 8463, ACEFALCON, { remark: YEAR }),
  row("rmj-4t", "Ramjet", "RMJ-4T", 50, 8463, ACEFALCON, { remark: YEAR }),
  row("epicyon-prime", "Epicyon", "Prime", 40, 8434, ACEFALCON, { omni: "btbooks-epicyon", remark: YEAR }),
  row("epicyon-a", "Epicyon", "A", 40, 8434, ACEFALCON, { omni: "btbooks-epicyon", remark: TWO_LESS }),
  row("epicyon-b", "Epicyon", "B", 40, 8434, ACEFALCON, { omni: "btbooks-epicyon", remark: YEAR }),
  row("epicyon-c", "Epicyon", "C", 40, 8434, ACEFALCON, { omni: "btbooks-epicyon", remark: YEAR }),
  row("epicyon-d", "Epicyon", "D", 40, 8434, ACEFALCON, { omni: "btbooks-epicyon", remark: TWO_LESS }),
  row("epicyon-u", "Epicyon", "U", 40, 8434, ACEFALCON, { omni: "btbooks-epicyon", remark: `${YEAR} It is for fights under water. No table prints a Battle Value for its torpedoes, so ours is too low, and it has no Alpha Strike card. Its page says 1,793.` }),
];

/** Alpha Strike has no figure for a partial wing or for torpedoes, so these have no complete card. */
export const BTBOOKS_WITHOUT_CARD: ReadonlySet<string> = new Set([...["01", "02", "03", "x"].map((one) => `btbooks-bbb-${one}`), "btbooks-epicyon-u"]);

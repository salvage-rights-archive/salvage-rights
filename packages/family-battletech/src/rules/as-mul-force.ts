// MegaMek's list of units (.mul), which MegaMek, MegaMekLab and MekHQ save: XML with an <entity> for each unit, its name in full and its pilot. It says nothing of how a unit is
// built, so it becomes an Alpha Strike force from the cards the player already has.
import { newAsForce } from "./as-force";
import type { AsForce, AsMember } from "./as-force";
import type { AsUnit } from "./as-unit";

export interface MulEntry {
  chassis: string;
  model: string;
  pilot?: string;
  gunnery?: number;
  piloting?: number;
  commander: boolean;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decoded = (text: string): string =>
  text.replace(/&(?:#(\d{1,6})|#x([\da-f]{1,5})|(amp|lt|gt|quot|apos));/gi, (whole, ten?: string, sixteen?: string, name?: string) => {
    if (name) return ENTITIES[name.toLowerCase()] ?? whole;
    const code = ten ? Number(ten) : parseInt(sixteen ?? "", 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
const attributes = (tag: string): Map<string, string> => new Map([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((m) => [m[1] ?? "", decoded(m[2] ?? m[3] ?? "").trim()]));
const skill = (text: string | undefined): number | undefined => (text !== undefined && /^\d{1,2}$/.test(text) && Number(text) <= 8 ? Number(text) : undefined);

/** The units of a .mul file in its order, or undefined for any other text. */
export function readMul(text: string): MulEntry[] | undefined {
  const plain = text.replace(/<!--[\s\S]*?-->/g, "");
  if (!/<(?:unit|record)\b[^>]*>/.test(plain)) return undefined;
  const entries = plain.split(/<entity\b/).slice(1).map((part): MulEntry => {
    const own = attributes(part.slice(0, part.indexOf(">")));
    // One pilot, or a crew whose first member drives.
    const crew = attributes(/<(?:pilot|crewMember)\b[^>]*>/.exec(part)?.[0] ?? "");
    const name = crew.get("name") ?? "";
    const [gunnery, piloting] = [skill(crew.get("gunnery")), skill(crew.get("piloting"))];
    return {
      chassis: own.get("chassis") ?? "",
      model: own.get("model") ?? "",
      ...(name !== "" && !/^unnamed$/i.test(name) ? { pilot: name } : {}),
      ...(gunnery === undefined ? {} : { gunnery }),
      ...(piloting === undefined ? {} : { piloting }),
      commander: own.get("commander") === "true",
    };
  });
  return entries.some((entry) => entry.chassis !== "") ? entries.filter((entry) => entry.chassis !== "") : undefined;
}

const plainName = (chassis: string, model: string): string => `${chassis} ${model}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
export const mulTitle = (entry: Pick<MulEntry, "chassis" | "model">): string => `${entry.chassis} ${entry.model}`.trim();

/** The Alpha Strike Skill of a pilot: the average of the two classic skills, rounded down (a 4/5 pilot is a 4), and 4 where the file gives none. */
export const mulSkill = ({ gunnery, piloting }: Pick<MulEntry, "gunnery" | "piloting">): number =>
  gunnery === undefined && piloting === undefined ? 4 : Math.min(7, Math.floor(((gunnery ?? piloting ?? 4) + (piloting ?? gunnery ?? 4)) / 2));

/** The file as a force of the roster's units; `missing` names the ones the roster has no card for. */
export function forceFromMul(entries: readonly MulEntry[], roster: readonly AsUnit[], id: string, name: string): { force: AsForce; missing: string[] } {
  const cards = new Map([...roster].reverse().map((unit) => [plainName(unit.name.chassis, unit.name.model), unit.id]));
  const missing: string[] = [];
  let led = false;
  const members = entries.flatMap((entry): AsMember[] => {
    const unitId = cards.get(plainName(entry.chassis, entry.model));
    if (unitId === undefined) {
      missing.push(mulTitle(entry));
      return [];
    }
    const leads = entry.commander && !led;
    led ||= leads;
    return [{ unitId, skill: mulSkill(entry), ...(entry.pilot ? { pilot: entry.pilot } : {}), ...(leads ? { officer: "commander" as const } : {}) }];
  });
  return { force: { ...newAsForce(id, name), members }, missing };
}

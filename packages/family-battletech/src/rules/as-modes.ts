// The other modes of a transformable unit (our custom CONV ability) that the Alpha Strike table can change to: the player's
// saved cards of the same chassis and model in another mode first, then the team's sample cards. A unit without CONV has none.
import type { TableMode } from "./as-table";
import type { AsUnit } from "./as-unit";
import { TEAM_SAMPLE_CARDS } from "./team-sample-cards";

const key = (chassis: string, model: string): string => `${chassis.trim().toLowerCase()}|${model.trim().toLowerCase()}`;
const isConv = (unit: Pick<AsUnit, "card">): boolean => unit.card.specials.some((s) => s.code === "CONV");

/** Every mode a member's unit may be played in, its own card first (marked `own`), then each other mode once by name. */
export function modeChoices(own: AsUnit, roster: readonly AsUnit[]): TableMode[] {
  if (!isConv(own)) return [];
  const mine = key(own.name.chassis, own.name.model);
  const ownName = own.mode ?? "";
  const out: TableMode[] = [{ card: own.card, name: ownName, own: true }];
  const seen = new Set([ownName.toLowerCase()]);
  const add = (card: AsUnit["card"], name: string) => {
    if (!name || seen.has(name.toLowerCase())) return;
    seen.add(name.toLowerCase());
    out.push({ card, name });
  };
  for (const unit of roster) if (unit.id !== own.id && isConv(unit) && key(unit.name.chassis, unit.name.model) === mine) add(unit.card, unit.mode ?? "");
  for (const sample of TEAM_SAMPLE_CARDS) if (key(sample.chassis, sample.model) === mine) add(sample.card, sample.mode);
  return out.length > 1 ? out : [];
}

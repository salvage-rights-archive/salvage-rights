// Where the small vehicle fittings may go and what must go with them (TechManual pp. 216-217, 245, 247). One list for the combat vehicle check and
// the Support Vehicle check: it takes the unit's plain facts and says what is wrong. Nothing here throws on a unit it does not understand.

/** What the limits read of a unit: a combat or Support Vehicle's motive word, its tonnage and its mounts. */
export interface Fitted {
  support: boolean;
  motive: string;
  tons: number;
  mounts: readonly { equipmentId: string | null; location: string; name: string; qty?: number }[];
}

export interface FittingProblem {
  message: string;
  cite: { book: string; page: number };
}

const tm = (page: number) => ({ book: "TechManual", page });

export function fittingProblems(unit: Fitted): FittingProblem[] {
  const out: FittingProblem[] = [];
  const named = (stem: string) => unit.mounts.filter((m) => (m.equipmentId ?? "").startsWith(`${stem}-`));
  const count = (mounts: Fitted["mounts"]) => mounts.reduce((sum, m) => sum + Math.max(1, Math.floor(m.qty ?? 1)), 0);
  const say = (message: string, page: number) => out.push({ message, cite: tm(page) });

  const hardpoints = named("external-stores-hardpoint");
  if (hardpoints.length > 0) {
    const most = Math.max(0, Math.floor(unit.tons / 10));
    if (!unit.support || unit.motive !== "fixed-wing") say("External stores hardpoints are for fixed-wing Support Vehicles only.", 217);
    else if (count(hardpoints) > most) say(`A unit of ${String(unit.tons)} tons may carry ${String(most)} external stores hardpoints, one for each 10 tons.`, 217);
  }

  const arms = named("manipulator");
  if (arms.some((m) => m.location === "rot")) say("A manipulator may not go in the rotor.", 245);
  for (const place of new Set(arms.map((m) => m.location))) if (count(arms.filter((m) => m.location === place)) > 2) say("A location holds at most 2 manipulators.", 245);

  const drogues = named("refueling-drogue");
  const suctions = named("fluid-suction-system");
  if (drogues.length > 0 && !(unit.motive === "vtol" || (unit.support && (unit.motive === "fixed-wing" || unit.motive === "airship")))) say("A refueling drogue is for a VTOL, an airship or a fixed-wing Support Vehicle.", 247);
  if (suctions.some((m) => m.location === "rot")) say("A fluid suction system may not go in the rotor.", 247);
  if (drogues.length + suctions.length > 0 && named("cargo-liquid").length + named("cargo-refrigerated").length === 0) say(`A ${drogues.length > 0 ? "refueling drogue" : "fluid suction system"} needs liquid or refrigerated cargo space on the unit.`, 247);

  if (!unit.support && named("inf-tag").length > 0) out.push({ message: "The infantry TAG is a light weapon, which only a Support Vehicle mounts.", cite: tm(136) });
  return out;
}

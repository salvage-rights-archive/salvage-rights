// The Classic home's share of the infantry pages: the entry in the new-unit list, the call that starts a platoon, and the list of saved platoons.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { motiveOf } from "../../data/infantry-tables";
import { listedUnits, rulesetOf } from "../../data/rulesets";
import { toInfantryBlk } from "../../rules/infantry/blk";
import { newInfantryRecord } from "../../rules/infantry/platoon";
import { newListedInfantry, platoonEntriesOf, platoonEntryOf, platoonName, startingTroopers } from "../../rules/listed-units";
import type { InfantryRecord } from "../../rules/infantry/platoon";
import { setYear } from "../../rules/availability";
import type { RulesLevel } from "../../data/chassis";
import { downloadForMegaMekLab } from "../editor/megamekDownload";
import { editorHref, sheetHref } from "./routes";
import { openInfantryStorage } from "./storage";
import type { InfantryEntry } from "./storage";

export const INFANTRY_CHOICE = {
  id: "conventional",
  label: "Conventional infantry",
  note: "Conventional infantry: a platoon built under TechManual and opened in the infantry editor. TechManual, p. 144.",
};

/** Makes and saves a new platoon from the build form and returns its id. */
export async function startInfantry(form: { name: string; model: string; techBase: string; year: number | null; era?: string; rulesLevel?: RulesLevel; editionId?: string; platoonType?: string }): Promise<string> {
  const techBase = form.techBase === "clan" ? "clan" : "inner-sphere";
  // Under an edition whose book lists fixed platoon types the platoon is one of them, and nothing of the construction is asked.
  const units = form.editionId === undefined ? undefined : listedUnits(rulesetOf(form.editionId));
  const entry = units === undefined ? undefined : platoonEntriesOf(units).find((e) => e.id === form.platoonType);
  const record = form.editionId !== undefined && entry !== undefined
    ? { ...newListedInfantry(form.editionId, entry, techBase, false), name: { chassis: form.name, model: form.model } }
    : newInfantryRecord({ techBase, rulesLevel: form.rulesLevel, name: form.name, model: form.model });
  // A platoon of the book's types has the level the form chose, which decides the types and equipment it may have (Maximum Tech's, from Level Three).
  if (entry !== undefined && form.rulesLevel !== undefined) record.rulesLevel = form.rulesLevel;
  setYear(record, form.year);
  if (form.era) record.era = form.era;
  const storage = await openInfantryStorage();
  await storage.save(record);
  return record.id;
}

/** What a saved platoon's row says of it: a book type is named and its troopers counted from the entry; any other is counted from its squads. */
function shelfLine(record: InfantryRecord): string {
  const entry = platoonEntryOf(record);
  if (entry) return `${platoonName(entry)}, ${String(startingTroopers(entry, record.techBase))} troopers`;
  return `${String(record.squads * record.perSquad)} troopers, ${motiveOf(record.motive)?.label ?? record.motive}`;
}

const titleOf = (record: InfantryRecord): string => `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed platoon";

/** The saved platoons, with the same Open and Record sheet buttons the 'Mechs have. Nothing is shown when there are none. */
export function InfantrySaved() {
  const [entries, setEntries] = useState<InfantryEntry[]>([]);
  const [said, setSaid] = useState({ status: "", problem: "" });
  useEffect(() => {
    let live = true;
    void openInfantryStorage()
      .then((s) => s.list())
      .then((list) => {
        if (live) setEntries(list);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  /** The platoon as a MegaMekLab file, as its editor makes it. */
  const downloadFile = async (record: InfantryRecord) => {
    setSaid(await downloadForMegaMekLab((at) => toInfantryBlk(record, at)));
  };
  if (entries.length === 0) return null;
  return (
    <>
      <h3 id="bt-saved-infantry">Your infantry platoons</h3>
      <div role="status">{said.status}</div>
      {said.problem !== "" && <p role="alert" className="bt-problem">{said.problem}</p>}
      <ul className="bt-list" aria-labelledby="bt-saved-infantry">
        {entries.map((entry) => {
          const record = entry.record;
          if (!record) return <li key={entry.id} className="bt-row">{entry.unreadable ?? "This saved platoon cannot be read."}</li>;
          const title = titleOf(record);
          return (
            <li key={entry.id} className="bt-row">
              <span className="bt-row__text">
                <strong>{title}</strong> {shelfLine(record)}
              </span>
              <span className="bt-row__actions">
                <Link className="bt-button" aria-label={`Open ${title}`} to={editorHref(record.id)}>
                  Open
                </Link>
                <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${title}`} to={sheetHref(record.id)}>
                  Record sheet
                </Link>
                {/* A rulebook's listed platoon is not a construction, so it has no file to give. */}
                {listedUnits(rulesetOf(record.editionId)) === undefined && (
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Download for MegaMekLab (.blk): ${title}`} onClick={() => { void downloadFile(record); }}>
                    Download for MegaMekLab (.blk)
                  </button>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}

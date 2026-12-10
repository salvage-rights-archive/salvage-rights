// The shelf's form for a new building under one of the older editions: the edition first, then what that book lets the player choose (a type at its starting CF under CityTech, a CF
// under the Manual and the Compendium). The record is the shelf's ordinary building record, and the editor it opens is the older-edition one.
import { useState } from "react";
import { useNavigate } from "react-router";
import { LEGACY_BUILDING_BOOKS, LEGACY_BUILDING_EDITIONS } from "../../../data/building-legacy";
import type { LegacyBuildingEditionId } from "../../../data/building-legacy";
import { newLegacyBuilding } from "../../../rules/building/legacy";
import { STORAGE_WRITE_FAILED } from "../../storage";
import { NumberField, SelectField, TextField } from "../../aero/fields";
import { buildingEditorHref } from "../routes";
import type { BuildingStorage } from "../storage";

export default function LegacyNewBuilding({ storage, onProblem }: { storage: BuildingStorage | undefined; onProblem: (message: string) => void }) {
  const navigate = useNavigate();
  const [edition, setEdition] = useState<LegacyBuildingEditionId>("manual-1987");
  const [chassis, setChassis] = useState("");
  const [model, setModel] = useState("");
  const [emplacement, setEmplacement] = useState(false);
  const [type, setType] = useState<"light" | "medium" | "heavy" | "hardened">("light");
  const [cf, setCf] = useState(15);
  const book = LEGACY_BUILDING_BOOKS[edition];
  const c = book.construction;
  const create = async () => {
    if (!storage || chassis.trim() === "") return;
    const made = newLegacyBuilding({ id: crypto.randomUUID(), editionId: edition, chassis: chassis.trim(), model: model.trim(), emplacement, type, ...(c === undefined ? {} : { cf }) });
    try {
      await storage.save(made);
    } catch {
      onProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(buildingEditorHref(made.id));
  };
  return (
    <>
      <h3 id="bt-legacy-buildings">A building under an older edition</h3>
      <p className="bt-hint">CityTech (with the Second Edition), the Manual and the Compendium each print their own building rules. Each holds only what its book prints; the others are not borrowed.</p>
      <form
        className="bt-form"
        aria-labelledby="bt-legacy-buildings"
        onSubmit={(event) => {
          event.preventDefault();
          void create();
        }}
      >
        <SelectField id="bt-legacy-edition" label="Older edition" value={edition} options={LEGACY_BUILDING_EDITIONS.map((id) => ({ value: id, label: LEGACY_BUILDING_BOOKS[id].label }))} onChange={(v) => { setEdition(v as LegacyBuildingEditionId); }} />
        <TextField id="bt-legacy-name" label="Older building name" value={chassis} onChange={setChassis} />
        <TextField id="bt-legacy-model" label="Older building model" value={model} onChange={setModel} />
        <SelectField id="bt-legacy-kind" label="Older building kind" value={emplacement ? "gun-emplacement" : "standard"} options={[{ value: "standard", label: "Building" }, { value: "gun-emplacement", label: "Gun emplacement" }]} onChange={(v) => { setEmplacement(v === "gun-emplacement"); }} />
        {c === undefined ? (
          <SelectField id="bt-legacy-type" label="Older building type" value={type} options={book.types.map((t) => ({ value: t.id, label: `${t.label} (CF ${String(t.start)})` }))} onChange={(v) => { setType(v as typeof type); }} />
        ) : (
          <NumberField id="bt-legacy-cf" label="Older building CF" value={cf} min={c.cf[0]} max={c.cf[1]} hint={`${String(c.cf[0])} to ${String(c.cf[1])}; the CF decides the type.`} onValid={(v) => { if (v !== null) setCf(v); }} />
        )}
        <button type="submit" className="bt-button" disabled={!storage || chassis.trim() === ""}>
          Create older building
        </button>
      </form>
    </>
  );
}

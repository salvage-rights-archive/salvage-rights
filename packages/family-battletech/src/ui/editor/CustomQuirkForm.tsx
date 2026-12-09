// Making a quirk of one's own. The definition goes to the device's list, and onto each unit that takes it.
import { useId, useState } from "react";
import type { CustomQuirk } from "../../data/quirks";
import { isCustomQuirk } from "../../rules/quirk-shape";

/** `onCreate` answers false where the quirk was not kept; what was typed then stays. */
export default function CustomQuirkForm({ onCreate }: { onCreate: (quirk: CustomQuirk) => Promise<boolean> }) {
  const id = useId();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<CustomQuirk["kind"]>("positive");
  const [scope, setScope] = useState<CustomQuirk["scope"]>("unit");
  const [points, setPoints] = useState("");
  const [effect, setEffect] = useState("");
  const draft = { id: "custom_new", name: name.trim(), kind, scope, effect: effect.trim(), ...(points === "" ? {} : { points: Number(points) }) };
  const ready = isCustomQuirk(draft);
  return (
    <fieldset className="bt-quirks__create">
      <legend>Create a quirk</legend>
      <p className="bt-hint">A quirk of your own is Fan-made level.</p>
      <label htmlFor={`${id}-name`}>Name</label>
      <input id={`${id}-name`} type="text" maxLength={60} value={name} onChange={(event) => { setName(event.target.value); }} />
      <label htmlFor={`${id}-kind`}>Kind</label>
      <select id={`${id}-kind`} value={kind} onChange={(event) => { setKind(event.target.value as CustomQuirk["kind"]); }}>
        <option value="positive">Positive</option>
        <option value="negative">Negative</option>
      </select>
      <label htmlFor={`${id}-scope`}>For</label>
      <select id={`${id}-scope`} value={scope} onChange={(event) => { setScope(event.target.value as CustomQuirk["scope"]); }}>
        <option value="unit">The whole unit</option>
        <option value="weapon">One weapon</option>
      </select>
      <label htmlFor={`${id}-points`}>Points</label>
      <input id={`${id}-points`} type="number" min={0} max={10} step={1} value={points} onChange={(event) => { setPoints(event.target.value); }} />
      <label htmlFor={`${id}-effect`}>Effect</label>
      <textarea id={`${id}-effect`} maxLength={300} rows={3} value={effect} onChange={(event) => { setEffect(event.target.value); }} />
      <button
        type="button"
        className="bt-button"
        disabled={!ready}
        onClick={() => {
          void onCreate({ ...draft, id: `custom_${crypto.randomUUID()}` }).then((kept) => {
            if (!kept) return;
            setName("");
            setPoints("");
            setEffect("");
          });
        }}
      >
        Create quirk
      </button>
    </fieldset>
  );
}

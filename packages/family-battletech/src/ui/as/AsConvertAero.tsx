import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { aeroConversionDraft, convertAero } from "../../rules/as-convert-aero";
import type { AeroConversion } from "../../rules/as-convert-aero";
import { fighterOmni } from "../../rules/aero-omni";
import { formatSpecials } from "../../rules/as-unit";
import type { AeroRecord } from "../../rules/aero";
import { loadCatalog } from "../../rules/catalog";
import { openAeroStorage } from "../aero/storage";
import { STORAGE_READ_FAILED } from "../storage";

interface Choice {
  id: string;
  name: string;
  record: AeroRecord;
}

const nameOf = (record: AeroRecord) => `${record.name.chassis} ${record.name.model}`.trim() || "Unnamed aerospace unit";

/**
 * "Convert an aerospace unit" on the Alpha Strike home: the player's own saved aerospace and conventional fighters, Small Craft, DropShips, JumpShips,
 * WarShips and space stations, and each configuration of a saved OmniFighter chassis, worked through the Companion's conversion (rules/as-convert-aero.ts).
 * The result opens on the unit page for the player to check and save; nothing is saved here, and it is NOT OFFICIAL. A unit built under an older edition
 * is listed with a note to copy it to the current edition first. What the book gives no figure for is listed, never guessed.
 */
export default function AsConvertAero() {
  const navigate = useNavigate();
  const [choices, setChoices] = useState<Choice[]>();
  const [problem, setProblem] = useState("");
  const [picked, setPicked] = useState("");
  const [result, setResult] = useState<{ choice: Choice; conversion: AeroConversion }>();

  useEffect(() => {
    void (async () => {
      try {
        const entries = await (await openAeroStorage()).list();
        const plain = entries.flatMap((e) => (e.record ? [{ id: e.id, name: nameOf(e.record), record: e.record }] : []));
        const omni = entries.flatMap((e) => {
          const chassis = e.chassis;
          if (!chassis) return [];
          return chassis.configurations.flatMap((configuration) => {
            const record = fighterOmni.resolve(chassis, configuration.id);
            return record ? [{ id: record.id, name: `${chassis.name.chassis} ${configuration.name ?? configuration.code} (OmniFighter configuration)`.trim(), record }] : [];
          });
        });
        setChoices([...plain, ...omni]);
      } catch {
        setProblem(STORAGE_READ_FAILED);
      }
    })();
  }, []);

  const convert = async () => {
    const choice = choices?.find((c) => c.id === picked);
    if (!choice) return;
    setProblem("");
    try {
      const catalog = await loadCatalog();
      setResult({ choice, conversion: convertAero(choice.record, catalog) });
    } catch {
      setProblem("We could not load the equipment table to convert that unit.");
    }
  };

  const open = () => {
    if (!result) return;
    const draft = aeroConversionDraft(result.choice.record, result.conversion, crypto.randomUUID(), new Date().toISOString());
    void navigate("/battletech/alpha-strike/unit", { state: { draft } });
  };

  const findings = result?.conversion.findings ?? [];
  const card = result?.conversion.unit.card;
  const point = result?.conversion.point?.value ?? null;
  const refused = result !== undefined && card?.type === undefined;
  return (
    <section className="bt-section" aria-labelledby="as-convert-aero">
      <h2 id="as-convert-aero">Convert an aerospace unit</h2>
      <p>
        Pick one of your own saved fighters, Small Craft, DropShips, JumpShips, WarShips or space stations, or one configuration of an OmniFighter. We work out its type, size, Thrust, armor, structure, Threshold, damage by
        range (and by firing arc for the large craft), Overheat Value, abilities, role and Point Value from the Alpha Strike Companion's steps, and open the card for you to check. A converted card is NOT OFFICIAL: only
        the Master Unit List makes a card official. A unit built under an older edition must be copied to the current edition first.
      </p>
      <div role="alert" className="bt-problem">
        {problem}
      </div>
      {choices === undefined ? (
        <p role="status">Loading your saved aerospace units.</p>
      ) : choices.length === 0 ? (
        <p>You have no saved aerospace units to convert yet.</p>
      ) : (
        <div className="bt-field">
          <label htmlFor="as-convert-aero-pick">Aerospace unit</label>
          <select
            id="as-convert-aero-pick"
            value={picked}
            disabled={!choices}
            onChange={(event) => {
              setPicked(event.target.value);
              setResult(undefined);
            }}
          >
            <option value="">Choose one</option>
            {choices?.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button type="button" className="bt-button bt-button--secondary" disabled={!picked} onClick={() => void convert()}>
            Work out the aerospace card
          </button>
        </div>
      )}
      {result && (
        <div role="status">
          <p>
            {refused
              ? `${nameOf(result.choice.record)}: not converted.`
              : `${nameOf(result.choice.record)}: ${findings.length === 0 ? "every part we convert had a figure." : `${String(findings.length)} ${findings.length === 1 ? "note" : "notes"} below.`}`}
          </p>
          {point !== null && <p>{`Point Value ${String(point)}, role ${card?.role ?? "none"}${card?.specials?.length ? `, abilities ${formatSpecials(card.specials)}` : ""}.`}</p>}
          {findings.length > 0 && (
            <ul>
              {findings.map((f) => (
                <li key={`${f.code}|${f.part}`}>{`${f.part}: ${f.message}${f.cite ? ` (${f.cite.book}, p. ${String(f.cite.page)})` : ""}`}</li>
              ))}
            </ul>
          )}
          {!refused && (
            <>
              <p className="bt-hint">The role is the closest fit to the book's loose guide: change it on the card if you play the unit differently.</p>
              <button type="button" className="bt-button" onClick={open}>
                Open the aerospace card to review
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}

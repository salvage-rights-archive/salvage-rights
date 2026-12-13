// "Use as pilot": the figures go onto a saved Classic 'Mech or OmniMech (its pilot: the sheet's Warrior Data and the Battle Value calculator start from it)
// or onto an Alpha Strike unit (the Skill of a member of a saved force, or of a saved unit on its own). A figure outside the target's limits is held
// to the edge and the page says so, before the button is pressed and after.
import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router";
import { editionName } from "../../data/editions";
import { mechTypeOf } from "../../rules/mech";
import type { MechRecord } from "../../rules/mech";
import { resolveBase } from "../../rules/omni";
import type { OmniChassis } from "../../rules/omni";
import { unitTitle } from "../../rules/as-unit";
import type { AsUnit } from "../../rules/as-unit";
import type { AsForce } from "../../rules/as-force";
import { placeOnAlphaStrike, placeOnClassic } from "../../rpg/place";
import { sourceOf } from "../../rpg/convert";
import type { Conversion } from "../../rpg/types";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED, openFamilyStorage } from "../storage";
import type { FamilyStorage } from "../storage";
import { openAsStorage } from "../as/storage";
import type { AsStorage } from "../as/storage";

interface ClassicChoice {
  id: string;
  label: string;
  editionId: string;
  unitType: string;
  /** The pilot already on it, if any. */
  pilot: string | undefined;
  record?: MechRecord;
  chassis?: OmniChassis;
}

interface AlphaChoice {
  key: string;
  label: string;
  /** Group heading in the select: a force's name, or "Saved units". */
  group: string;
  skill: number;
  unit?: AsUnit;
  force?: AsForce;
  member?: number;
}

const mechName = (r: MechRecord) => `${r.name.chassis} ${r.name.model}`.trim();
const pilotText = (p: { name?: string; gunnery: number; piloting: number } | undefined) => (p === undefined ? undefined : `${p.name?.trim() || "no name"}, Gunnery ${String(p.gunnery)}, Piloting ${String(p.piloting)}`);

export default function UseAsPilot({ conversion, character }: { conversion: Conversion | undefined; /** The saved character the figures came from: its name starts in the box, and the unit keeps where its pilot came from. */ character?: { id: string; name: string; from: string } | undefined }) {
  const ids = { kind: useId(), unit: useId(), name: useId(), nameHint: useId() };
  const [kind, setKind] = useState<"classic" | "alpha-strike">("classic");
  const [classicStorage, setClassicStorage] = useState<FamilyStorage>();
  const [asStorage, setAsStorage] = useState<AsStorage>();
  const [classic, setClassic] = useState<ClassicChoice[]>([]);
  const [alpha, setAlpha] = useState<AlphaChoice[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [picked, setPicked] = useState({ classic: "", "alpha-strike": "" });
  // What was typed as the name, for the character (or for none) it was typed over.
  const [typedName, setTypedName] = useState({ for: "", text: "" });
  const characterId = character?.id ?? "";
  const name = typedName.for === characterId ? typedName.text : (character?.name ?? "");
  const setName = (text: string) => {
    setTypedName({ for: characterId, text });
  };
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");

  const loadClassic = async (storage: FamilyStorage) => {
    const entries = await storage.list();
    const choices: ClassicChoice[] = [];
    for (const entry of entries) {
      if (entry.game !== "classic" || entry.unreadable !== undefined) continue;
      if (entry.record) {
        choices.push({ id: entry.id, label: `${mechName(entry.record)} (${editionName(entry.record.editionId)})`, editionId: entry.record.editionId, unitType: mechTypeOf(entry.record).id, pilot: pilotText(entry.record.pilot), record: entry.record });
      } else if (entry.chassis) {
        choices.push({ id: entry.id, label: `${entry.chassis.name.chassis} OmniMech (${editionName(entry.chassis.editionId)})`, editionId: entry.chassis.editionId, unitType: mechTypeOf(resolveBase(entry.chassis)).id, pilot: pilotText(entry.chassis.pilot), chassis: entry.chassis });
      }
    }
    setClassic(choices);
  };
  const loadAlpha = async (storage: AsStorage) => {
    const units = (await storage.list()).flatMap((e) => (e.unit ? [e.unit] : []));
    const byId = new Map(units.map((u) => [u.id, u]));
    const choices: AlphaChoice[] = [];
    for (const entry of await storage.listForces()) {
      const force = entry.force;
      if (!force) continue;
      force.members.forEach((member, index) => {
        const unit = byId.get(member.unitId);
        if (unit) choices.push({ key: `member:${force.id}:${String(index)}`, group: `Force ${force.name}`, label: `${unitTitle(unit)} (${member.pilot?.trim() || "no pilot name"}, Skill ${String(member.skill)})`, skill: member.skill, unit, force, member: index });
      });
    }
    for (const unit of units) choices.push({ key: `unit:${unit.id}`, group: "Saved units on their own", label: `${unitTitle(unit)} (Skill ${String(unit.skill)})`, skill: unit.skill, unit });
    setAlpha(choices);
  };

  useEffect(() => {
    void (async () => {
      try {
        const [c, a] = await Promise.all([openFamilyStorage(), openAsStorage()]);
        setClassicStorage(c);
        setAsStorage(a);
        await Promise.all([loadClassic(c), loadAlpha(a)]);
      } catch {
        setProblem(STORAGE_READ_FAILED);
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const classicChoice = classic.find((c) => c.id === picked.classic);
  const alphaChoice = alpha.find((a) => a.key === picked["alpha-strike"]);
  // What the figures come to on the chosen unit, shown before the button is pressed.
  const classicPlacement = useMemo(() => (conversion && classicChoice ? placeOnClassic(conversion, character?.from ?? sourceOf(conversion.edition), classicChoice, name, character?.id) : undefined), [conversion, classicChoice, name, character]);
  const alphaPlacement = useMemo(() => (conversion ? placeOnAlphaStrike(conversion) : undefined), [conversion]);

  const apply = async () => {
    if (!conversion) return;
    setStatus("");
    setProblem("");
    try {
      if (kind === "classic" && classicChoice && classicStorage && classicPlacement) {
        // Read again just before writing, so a change made on another page since this one opened is not lost.
        const fresh = await classicStorage.get(classicChoice.id);
        if (fresh?.record) await classicStorage.save({ ...fresh.record, pilot: classicPlacement.pilot });
        else if (fresh?.chassis) await classicStorage.saveOmni({ ...fresh.chassis, pilot: classicPlacement.pilot });
        else throw new Error("gone");
        await loadClassic(classicStorage);
        const p = classicPlacement.pilot;
        setStatus(`${classicChoice.label.replace(/ \(.*\)$/, "")} now has Gunnery ${String(p.gunnery)} and Piloting ${String(p.piloting)}${p.name ? ` (${p.name})` : ""} as its pilot. The record sheet prints them, and the Battle Value calculator starts from them.${classicPlacement.notes.length > 0 ? ` ${classicPlacement.notes.join(" ")}` : ""}`);
      } else if (kind === "alpha-strike" && alphaChoice && asStorage && alphaPlacement) {
        const trimmed = name.trim();
        if (alphaChoice.force !== undefined && alphaChoice.member !== undefined) {
          const index = alphaChoice.member;
          const force = (await asStorage.getForce(alphaChoice.force.id))?.force;
          if (!force) throw new Error("gone");
          await asStorage.saveForce({ ...force, members: force.members.map((m, i) => (i === index ? { ...m, skill: alphaPlacement.skill, ...(trimmed ? { pilot: trimmed } : {}) } : m)) });
        } else if (alphaChoice.unit) {
          const unit = (await asStorage.get(alphaChoice.unit.id))?.unit;
          if (!unit) throw new Error("gone");
          await asStorage.save({ ...unit, skill: alphaPlacement.skill });
        }
        await loadAlpha(asStorage);
        setStatus(`${alphaChoice.unit ? unitTitle(alphaChoice.unit) : "The unit"} now has Skill ${String(alphaPlacement.skill)}${trimmed && alphaChoice.member !== undefined ? ` and the pilot name ${trimmed}` : ""}.${alphaPlacement.notes.length > 0 ? ` ${alphaPlacement.notes.join(" ")}` : ""}`);
      }
    } catch (error) {
      setProblem(error instanceof Error && error.message === "gone" ? "That unit is not saved any more. Choose another." : STORAGE_WRITE_FAILED);
    }
  };

  const choices = kind === "classic" ? classic : alpha;
  const ready = conversion !== undefined && (kind === "classic" ? classicChoice !== undefined : alphaChoice !== undefined);
  const groups = [...new Set(alpha.map((a) => a.group))];
  const nothingSaved = loaded && choices.length === 0;
  return (
    <section className="bt-section" aria-labelledby="rpg-use">
      <h3 id="rpg-use">Use as pilot</h3>
      <fieldset className="rpg-kind">
        <legend>Put the figures on</legend>
        {(
          [
            ["classic", "A saved Classic BattleTech 'Mech"],
            ["alpha-strike", "A saved Alpha Strike unit"],
          ] as const
        ).map(([value, text]) => (
          <label key={value} className="bt-check">
            <input
              type="radio"
              name={ids.kind}
              checked={kind === value}
              onChange={() => {
                setKind(value);
                setStatus("");
                setProblem("");
              }}
            />
            {text}
          </label>
        ))}
      </fieldset>

      {!loaded ? (
        <p role="status">Loading your saved units.</p>
      ) : nothingSaved ? (
        <p className="bt-hint" data-testid="rpg-none">
          {kind === "classic" ? (
            <>
              You have no Classic 'Mech saved yet. <Link to="/battletech/classic/home">Add one on the Classic BattleTech page</Link>, then come back.
            </>
          ) : (
            <>
              You have no Alpha Strike unit saved yet. <Link to="/battletech/alpha-strike/home">Add one on the Alpha Strike page</Link>, then come back.
            </>
          )}
        </p>
      ) : (
        <div className="bt-field">
          <label htmlFor={ids.unit}>{kind === "classic" ? "Which 'Mech" : "Which unit"}</label>
          <select
            id={ids.unit}
            value={picked[kind]}
            onChange={(event) => {
              setPicked({ ...picked, [kind]: event.target.value });
              setStatus("");
            }}
          >
            <option value="">Choose one</option>
            {kind === "classic"
              ? classic.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))
              : groups.map((group) => (
                  <optgroup key={group} label={group}>
                    {alpha
                      .filter((a) => a.group === group)
                      .map((a) => (
                        <option key={a.key} value={a.key}>
                          {a.label}
                        </option>
                      ))}
                  </optgroup>
                ))}
          </select>
        </div>
      )}

      <div className="bt-field">
        <label htmlFor={ids.name}>Pilot's name (optional)</label>
        <input id={ids.name} type="text" value={name} aria-describedby={ids.nameHint} maxLength={80} onChange={(event) => { setName(event.target.value); }} />
        <span id={ids.nameHint} className="bt-hint rpg-note">
          {kind === "classic" ? "Printed in the sheet's Warrior Data." : "Kept on a member of a force; a saved unit on its own has no pilot name."}
        </span>
      </div>

      {ready && kind === "classic" && classicChoice && classicPlacement && (
        <div className="rpg-preview" data-testid="rpg-preview">
          <p>{`On ${classicChoice.label.replace(/ \(.*\)$/, "")}: Gunnery ${String(classicPlacement.pilot.gunnery)}, Piloting ${String(classicPlacement.pilot.piloting)}.${classicChoice.pilot === undefined ? "" : ` This replaces its saved pilot (${classicChoice.pilot}).`}`}</p>
          {classicPlacement.notes.length > 0 && (
            <ul aria-label="Held to the table's edge">
              {classicPlacement.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {ready && kind === "alpha-strike" && alphaChoice && alphaPlacement && (
        <div className="rpg-preview" data-testid="rpg-preview">
          <p>{`On ${alphaChoice.unit ? unitTitle(alphaChoice.unit) : "the unit"}: Skill ${String(alphaPlacement.skill)}, in place of ${String(alphaChoice.skill)}.`}</p>
          {alphaPlacement.notes.length > 0 && (
            <ul aria-label="Held to the table's edge">
              {alphaPlacement.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <p>
        <button type="button" className="bt-button" disabled={!ready} onClick={() => void apply()}>
          Use as pilot
        </button>
      </p>
      {!conversion && <p className="bt-hint">Mend the boxes above first: there are no figures to use yet.</p>}
      <p role="status" className="rpg-status" data-testid="rpg-status">
        {status}
      </p>
      <p role="alert" className="bt-problem">
        {problem}
      </p>
    </section>
  );
}

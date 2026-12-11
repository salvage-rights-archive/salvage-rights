// The Characters section of a book page: a new character, the saved ones (open, sheet, copy, save to a file, delete) and opening a file.
import { useId, useState } from "react";
import type { ChangeEvent } from "react";
import { Link, useNavigate } from "react-router";
import { RPG_EDITIONS } from "../../rpg/convert";
import { build } from "../../rpg/engine/build";
import { newCharacter } from "../../rpg/engine/character";
import type { Character } from "../../rpg/engine/character";
import type { RpgModule } from "../../rpg/engine/module";
import { STORAGE_WRITE_FAILED } from "../storage";
import { characterHref, characterSheetHref } from "./routes";
import { MAX_CHARACTER_FILE_BYTES, characterName, downloadCharacter, fromCharacterFile } from "./storage";
import type { CharacterEntry } from "./storage";
import type { Characters } from "./useCharacters";

/** "MechWarrior, GRN, Gunnery 7 and Piloting 7": what tells one saved character from another. */
function summary(character: Character, module: RpgModule): string {
  const built = build(character, module);
  const first = built.procedure.steps.find((s) => s.kind === "option");
  const kind = first ? module.options.find((o) => o.id === built.picked[first.id]?.[0])?.name : undefined;
  const klass = built.derived.find((d) => d.id === "experience-class")?.value;
  const errors = built.findings.filter((f) => f.level === "error").length;
  return [kind, klass === undefined ? undefined : `experience class ${String(klass)}`, errors > 0 ? `${String(errors)} rules ${errors === 1 ? "error" : "errors"}` : undefined].filter(Boolean).join(", ");
}

function Row({ entry, module, onCopy, onDelete }: { entry: CharacterEntry; module: RpgModule; onCopy: (c: Character) => void; onDelete: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const character = entry.record;
  const name = character ? characterName(character) : "A character that cannot be read";
  return (
    <li className="rpg-character" data-character={entry.id}>
      <div>
        <h3>{character ? <Link to={characterHref(character.edition, character.id)}>{name}</Link> : name}</h3>
        <p className="bt-hint">{character ? summary(character, module) : entry.unreadable}</p>
      </div>
      <p className="bt-actions">
        {character && (
          <>
            <Link className="bt-button bt-button--secondary" to={characterSheetHref(character.edition, character.id)} aria-label={`Record sheet for ${name}`}>
              Record sheet
            </Link>
            <button type="button" className="bt-button bt-button--secondary" aria-label={`Copy ${name}`} onClick={() => { onCopy(character); }}>
              Copy
            </button>
            <button type="button" className="bt-button bt-button--secondary" aria-label={`Save to a file: ${name}`} onClick={() => { downloadCharacter(character); }}>
              Save to a file
            </button>
          </>
        )}
        {confirming ? (
          <>
            <button type="button" className="bt-button" aria-label={`Delete it for good: ${name}`} onClick={onDelete}>
              Delete it for good
            </button>
            <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirming(false); }}>
              Keep it
            </button>
          </>
        ) : (
          <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${name}`} onClick={() => { setConfirming(true); }}>
            Delete
          </button>
        )}
      </p>
    </li>
  );
}

export default function CharacterList({ module, characters }: { module: RpgModule; characters: Characters }) {
  const { storage, entries, loaded, reload } = characters;
  const navigate = useNavigate();
  const fileId = useId();
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");

  /** Runs a change to the store, then reads the list again; a failure says so. */
  const attempt = async (change: () => Promise<void>, done: string) => {
    setStatus("");
    setProblem("");
    try {
      await change();
      await reload();
      setStatus(done);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
    }
  };

  const start = async () => {
    if (!storage) return;
    const made = { ...newCharacter(module.id, module.procedures[0]?.id ?? ""), dataVersion: module.dataVersion };
    try {
      await storage.save(made);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(characterHref(module.id, made.id));
  };

  const copy = (character: Character) => {
    const made = { ...structuredClone(character), id: crypto.randomUUID() };
    made.identity.name = `${characterName(character)} (copy)`;
    void attempt(async () => storage?.save(made), `Copy of ${characterName(character)} saved.`);
  };

  const open = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen || !storage) return;
    setStatus("");
    setProblem("");
    let message = "";
    let parsed: unknown;
    if (chosen.size > MAX_CHARACTER_FILE_BYTES) message = "That file is too large to be a character file.";
    else {
      try {
        parsed = JSON.parse(await chosen.text());
      } catch {
        message = "That file is not a character file.";
      }
    }
    if (!message) {
      const result = fromCharacterFile(parsed);
      if (!result.ok) message = result.message;
      else if (result.record.edition !== module.id) message = `That character is from ${RPG_EDITIONS.find((e) => e.id === result.record.edition)?.title ?? "another book"}. Open the file on that book's page.`;
      else {
        const taken = (await storage.raw(result.record.id)) !== undefined;
        const record = taken ? { ...result.record, id: crypto.randomUUID() } : result.record;
        await attempt(() => storage.save(record), `${characterName(record)} opened from the file and saved.`);
      }
    }
    if (message) setProblem(message);
    input.value = "";
  };

  return (
    <section className="bt-section" aria-labelledby="rpg-characters">
      <h2 id="rpg-characters">Characters</h2>
      <p>Build a character step by step with this book's rules, keep it on this device, and print its record sheet.</p>
      {storage && !storage.persistent && <p className="bt-warning">This browser is not letting us save. Your characters last until you close this tab.</p>}
      <p>
        <button type="button" className="bt-button" disabled={!storage} onClick={() => void start()}>
          New character
        </button>
      </p>
      {loaded && entries.length === 0 ? (
        <p className="bt-hint">No character saved yet.</p>
      ) : (
        <ul className="rpg-characters" aria-label="Your characters">
          {entries.map((entry) => (
            <Row
              key={entry.id}
              entry={entry}
              module={module}
              onCopy={copy}
              onDelete={() => void attempt(async () => storage?.remove(entry.id), "Character deleted.")}
            />
          ))}
        </ul>
      )}
      <div className="bt-field">
        <label htmlFor={fileId}>Open a character file</label>
        <input id={fileId} type="file" accept=".json,application/json" disabled={!storage} onChange={(event) => void open(event)} />
      </div>
      <p role="status" className="rpg-status">
        {status}
      </p>
      <p role="alert" className="bt-problem">
        {problem || characters.problem}
      </p>
    </section>
  );
}

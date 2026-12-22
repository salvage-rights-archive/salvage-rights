// The NPCs section of a book page: the saved NPCs (edit, save to a file, delete), a form to make one in the book's own scheme (name, role,
// attributes, skills, gear), the blocks that ship with the app, and opening an NPC or blocks file. Written once for every edition's module.
import { useCallback, useEffect, useId, useState } from "react";
import type { ChangeEvent } from "react";
import { LICENSED_NON_CANON, standingWords } from "../../rpg/engine/canon";
import type { RpgModule } from "../../rpg/engine/module";
import { npcBlocksFor } from "../../rpg/npc";
import { MAX_NPC_FILE_BYTES, gearChoices, newNpc, npcBlock, npcFindings, npcStanding, readNpcBlocks, skillName } from "../../rpg/npc/npc";
import type { Npc } from "../../rpg/npc/npc";
import { STORAGE_READ_FAILED, STORAGE_WRITE_FAILED } from "../storage";
import { citeText } from "./steps/common";
import { downloadNpc, openNpcStorage } from "./npcStorage";
import type { NpcEntry, NpcStorage } from "./npcStorage";

const MAX_TEXT = 80;
const MAX_NOTES = 4000;

function Editor({ module, initial, onSave, onCancel }: { module: RpgModule; initial: Npc; onSave: (npc: Npc) => void; onCancel: () => void }) {
  const prefix = useId();
  const [npc, setNpc] = useState<Npc>(initial);
  const [skill, setSkill] = useState(module.skills[0]?.id ?? "");
  const [level, setLevel] = useState("1");
  const [fan, setFan] = useState(false);
  const choices = gearChoices(module, fan);
  const [gearId, setGearId] = useState(choices[0]?.def.id ?? "");
  const [line, setLine] = useState("");
  const change = (patch: Partial<Npc>) => { setNpc((n) => ({ ...n, ...patch })); };
  const findings = npcFindings(npc, module).filter((f) => f.level === "warning");
  return (
    <form
      className="rpg-npc-form"
      aria-label={initial.name === "" ? "New NPC" : `Edit ${initial.name}`}
      onSubmit={(event) => {
        event.preventDefault();
        if (npc.name.trim() !== "") onSave({ ...npc, name: npc.name.trim() });
      }}
    >
      <div className="bt-field">
        <label htmlFor={`${prefix}-name`}>NPC name</label>
        <input id={`${prefix}-name`} type="text" maxLength={MAX_TEXT} required value={npc.name} onChange={(e) => { change({ name: e.target.value }); }} />
      </div>
      <div className="bt-field">
        <label htmlFor={`${prefix}-role`}>Role</label>
        <input id={`${prefix}-role`} type="text" maxLength={MAX_TEXT} value={npc.role} onChange={(e) => { change({ role: e.target.value }); }} />
      </div>
      {module.identity.filter((f) => f.id !== "name").map((f) => (
        <div key={f.id} className="bt-field">
          <label htmlFor={`${prefix}-id-${f.id}`}>{f.label}</label>
          <input id={`${prefix}-id-${f.id}`} type="text" maxLength={MAX_TEXT} value={npc.identity[f.id] ?? ""} onChange={(e) => { change({ identity: { ...npc.identity, [f.id]: e.target.value } }); }} />
        </div>
      ))}
      <fieldset className="rpg-fields">
        <legend>Attributes</legend>
        {module.attributes.map((a) => (
          <div key={a.id} className="bt-field">
            <label htmlFor={`${prefix}-attr-${a.id}`}>{a.label}</label>
            <input
              id={`${prefix}-attr-${a.id}`}
              type="number"
              inputMode="numeric"
              min={a.min}
              max={a.max}
              value={npc.attributes[a.id] ?? ""}
              onChange={(e) => {
                const attributes = { ...npc.attributes };
                if (e.target.value === "") delete attributes[a.id];
                else attributes[a.id] = Number(e.target.value);
                change({ attributes });
              }}
            />
          </div>
        ))}
      </fieldset>
      <fieldset className="rpg-fields">
        <legend>Skills</legend>
        <ul aria-label="Skills of this NPC">
          {npc.skills.map((s, i) => (
            <li key={`${s.skill}-${String(i)}`}>
              {skillName(module, s.skill)} {s.level}{" "}
              <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${skillName(module, s.skill)}`} onClick={() => { change({ skills: npc.skills.filter((_, j) => j !== i) }); }}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        <div className="bt-field">
          <label htmlFor={`${prefix}-skill`}>Skill</label>
          <select id={`${prefix}-skill`} value={skill} onChange={(e) => { setSkill(e.target.value); }}>
            {module.skills.map((s) => (
              <option key={s.id} value={s.id}>{s.parent === undefined ? s.name : `${skillName(module, s.parent)}: ${s.name}`}</option>
            ))}
          </select>
        </div>
        <div className="bt-field">
          <label htmlFor={`${prefix}-level`}>Level</label>
          <input id={`${prefix}-level`} type="number" inputMode="numeric" min={0} max={module.scale.levels.max} value={level} onChange={(e) => { setLevel(e.target.value); }} />
        </div>
        <button type="button" className="bt-button bt-button--secondary" disabled={skill === "" || level === ""} onClick={() => { change({ skills: [...npc.skills, { skill, level: Number(level) }] }); }}>
          Add skill
        </button>
      </fieldset>
      <fieldset className="rpg-fields">
        <legend>Gear</legend>
        <ul aria-label="Gear of this NPC">
          {npc.gear.map((g, i) => (
            <li key={`${g.name}-${String(i)}`}>
              {g.name}{g.count > 1 ? ` x ${String(g.count)}` : ""}{" "}
              <button type="button" className="bt-button bt-button--secondary" aria-label={`Remove ${g.name}`} onClick={() => { change({ gear: npc.gear.filter((_, j) => j !== i) }); }}>
                Remove
              </button>
            </li>
          ))}
        </ul>
        <label className="bt-check">
          <input type="checkbox" checked={fan} onChange={(e) => { setFan(e.target.checked); if (gearId === "" || !e.target.checked) setGearId(gearChoices(module, e.target.checked)[0]?.def.id ?? ""); }} />
          Show Fan-made gear
        </label>
        {choices.length > 0 && (
          <>
            <div className="bt-field">
              <label htmlFor={`${prefix}-gear`}>From the equipment list</label>
              <select id={`${prefix}-gear`} value={gearId} onChange={(e) => { setGearId(e.target.value); }}>
                {choices.map(({ def, standing }) => (
                  <option key={def.id} value={def.id}>{standing === "canon" ? def.name : `${def.name} (${standingWords(standing)})`}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="bt-button bt-button--secondary"
              onClick={() => {
                const picked = choices.find((c) => c.def.id === gearId)?.def;
                if (picked) change({ gear: [...npc.gear, { name: picked.name, count: 1, item: picked.id }] });
              }}
            >
              Add item
            </button>
          </>
        )}
        <div className="bt-field">
          <label htmlFor={`${prefix}-line`}>Other gear, as a line</label>
          <input id={`${prefix}-line`} type="text" maxLength={MAX_TEXT} value={line} onChange={(e) => { setLine(e.target.value); }} />
        </div>
        <button type="button" className="bt-button bt-button--secondary" disabled={line.trim() === ""} onClick={() => { change({ gear: [...npc.gear, { name: line.trim(), count: 1 }] }); setLine(""); }}>
          Add line
        </button>
      </fieldset>
      <div className="bt-field">
        <label htmlFor={`${prefix}-notes`}>Notes</label>
        <textarea id={`${prefix}-notes`} maxLength={MAX_NOTES} value={npc.notes} onChange={(e) => { change({ notes: e.target.value }); }} />
      </div>
      {findings.length > 0 && (
        <ul aria-label="Things to look at">
          {findings.map((f) => (
            <li key={f.message}>{f.message}</li>
          ))}
        </ul>
      )}
      <p className="bt-actions">
        <button type="submit" className="bt-button">Save NPC</button>
        <button type="button" className="bt-button bt-button--secondary" onClick={onCancel}>Cancel</button>
      </p>
    </form>
  );
}

function Card({ npc, module }: { npc: Npc; module: RpgModule }) {
  const block = npcBlock(npc, module);
  const standing = npcStanding(npc);
  return (
    <>
      <p className="bt-hint">
        {[block.attributes.map(([k, v]) => `${k ?? ""} ${v ?? ""}`).join(", "), npc.attributeNote, standing === "apocryphal" ? LICENSED_NON_CANON : "", npc.source ? citeText(npc.source.cite ?? { book: npc.source.book, page: npc.source.page }) : ""].filter(Boolean).join(". ")}
      </p>
      {block.skills.length > 0 && <p className="bt-hint">{`Skills: ${block.skills.join(", ")}.`}</p>}
      {block.gear.length > 0 && <p className="bt-hint">{`Gear: ${block.gear.join("; ")}.`}</p>}
    </>
  );
}

export default function NpcSection({ module }: { module: RpgModule }) {
  const [storage, setStorage] = useState<NpcStorage>();
  const [entries, setEntries] = useState<NpcEntry[]>([]);
  const [editing, setEditing] = useState<Npc>();
  const [confirming, setConfirming] = useState<string>();
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");
  const fileId = useId();
  const read = useCallback(async (from: NpcStorage) => {
    setEntries((await from.list()).filter((e) => e.record === undefined || e.record.edition === module.id));
  }, [module.id]);
  useEffect(() => {
    let live = true;
    void (async () => {
      try {
        const opened = await openNpcStorage();
        await read(opened);
        if (live) setStorage(opened);
      } catch {
        if (live) setProblem(STORAGE_READ_FAILED);
      }
    })();
    return () => { live = false; };
  }, [read]);

  const attempt = async (change: () => Promise<void>, done: string) => {
    setStatus("");
    setProblem("");
    try {
      await change();
      if (storage) await read(storage);
      setStatus(done);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
    }
  };
  const saveAll = async (npcs: Npc[]) => {
    if (!storage) return;
    for (const npc of npcs) {
      const taken = (await storage.raw(npc.id)) !== undefined;
      await storage.save(taken && editing?.id !== npc.id ? { ...npc, id: crypto.randomUUID() } : npc);
    }
  };

  const open = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen || !storage) return;
    setStatus("");
    setProblem("");
    if (chosen.size > MAX_NPC_FILE_BYTES) setProblem("That file is too large to be an NPC file.");
    else {
      const parsed = readNpcBlocks(await chosen.text());
      if (!parsed) setProblem("That file is not an NPC file.");
      else {
        const mine = parsed.npcs.filter((n) => n.edition === module.id);
        const other = parsed.npcs.length - mine.length;
        if (mine.length === 0) setProblem(`No NPC in that file is written for this book${other > 0 ? ` (${String(other)} are for other books)` : ""}.`);
        else await attempt(() => saveAll(mine), `${String(mine.length)} NPC${mine.length === 1 ? "" : "s"} opened from the file and saved.${other + parsed.skipped > 0 ? ` ${String(other + parsed.skipped)} left out.` : ""}`);
      }
    }
    input.value = "";
  };

  const blocks = npcBlocksFor(module.id);
  return (
    <section className="bt-section" aria-labelledby="rpg-npcs">
      <h2 id="rpg-npcs">NPCs</h2>
      <p>Keep the people the referee runs: written in this book's own attributes and skills, with their gear, apart from the player characters.</p>
      <p role="status" className="rpg-status">{status}</p>
      <p role="alert" className="bt-problem">{problem}</p>
      {editing ? (
        <Editor
          key={editing.id}
          module={module}
          initial={editing}
          onCancel={() => { setEditing(undefined); }}
          onSave={(npc) => {
            setEditing(undefined);
            void attempt(async () => storage?.save(npc), `${npc.name} saved.`);
          }}
        />
      ) : (
        <p className="bt-actions">
          <button type="button" className="bt-button" disabled={!storage} onClick={() => { setEditing(newNpc(module.id)); }}>
            Add an NPC
          </button>
        </p>
      )}
      <div className="bt-field">
        <label htmlFor={fileId}>Open an NPC file</label>
        <input id={fileId} type="file" accept=".json,application/json" disabled={!storage} onChange={(e) => { void open(e); }} />
      </div>
      {entries.length > 0 && (
        <ul aria-label="Saved NPCs">
          {entries.map((entry) => {
            const npc = entry.record;
            if (!npc) return <li key={entry.id}><p className="bt-hint">{entry.unreadable}</p></li>;
            return (
              <li key={entry.id} className="rpg-character" data-npc={entry.id}>
                <div>
                  <h3>{npc.name === "" ? "Unnamed NPC" : npc.name}{npc.role === "" ? "" : `, ${npc.role}`}</h3>
                  <Card npc={npc} module={module} />
                </div>
                <p className="bt-actions">
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Edit ${npc.name}`} onClick={() => { setEditing(npc); }}>Edit</button>
                  <button type="button" className="bt-button bt-button--secondary" aria-label={`Save to a file: ${npc.name}`} onClick={() => { downloadNpc(npc); }}>Save to a file</button>
                  {confirming === entry.id ? (
                    <>
                      <button type="button" className="bt-button" aria-label={`Delete it for good: ${npc.name}`} onClick={() => { setConfirming(undefined); void attempt(async () => storage?.remove(entry.id), `${npc.name} deleted.`); }}>Delete it for good</button>
                      <button type="button" className="bt-button bt-button--secondary" onClick={() => { setConfirming(undefined); }}>Keep it</button>
                    </>
                  ) : (
                    <button type="button" className="bt-button bt-button--secondary" aria-label={`Delete ${npc.name}`} onClick={() => { setConfirming(entry.id); }}>Delete</button>
                  )}
                </p>
              </li>
            );
          })}
        </ul>
      )}
      {blocks.length > 0 && (
        <>
          <h3 id="rpg-npc-blocks">NPC blocks printed for this book</h3>
          <ul aria-labelledby="rpg-npc-blocks">
            {blocks.map((block) => (
              <li key={block.id}>
                <p>
                  <strong>{block.name}</strong>, {block.role}. <span className="bt-hint">{[npcStanding(block) === "apocryphal" ? LICENSED_NON_CANON : "", block.source ? citeText(block.source.cite ?? { book: block.source.book, page: block.source.page }) : ""].filter(Boolean).join(". ")}</span>
                </p>
                <button type="button" className="bt-button bt-button--secondary" disabled={!storage} aria-label={`Add to my NPCs: ${block.name}`} onClick={() => { void attempt(() => saveAll([{ ...structuredClone(block), id: crypto.randomUUID() }]), `${block.name} added to your NPCs.`); }}>
                  Add to my NPCs
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

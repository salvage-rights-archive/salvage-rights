// "Copy to another edition" for a unit family that saves one record at a time (infantry, battle armor): the button, the dialog that says what the target lacks, the copy saved and opened in
// its own editor with its notes, and the notes shown under the unit when the editor was opened by a copy. The button waits for Save, as the other families' do: the copy is made from what is saved.
import { useEffect, useId, useRef, useState } from "react";
import type { RefObject } from "react";
import { useLocation, useNavigate } from "react-router";
import { copyState, copyTargets } from "../../rules/copy-edition";
import type { Lack } from "../../rules/copy-edition";
import { STORAGE_WRITE_FAILED } from "../storage";
import CopyEdition from "./CopyEdition";
import { COPY_FAILED, cameFromCopy, importNotes, notesTitleOf } from "./copyNotes";

interface Copyable {
  id: string;
  editionId: string;
}

/** What the page that opened this editor said (a copy's notes), shown under the unit, and the focus sent to the heading of a copy. */
export function CopyNotes({ headingRef }: { headingRef: RefObject<HTMLHeadingElement | null> }) {
  const state: unknown = useLocation().state;
  const notes = importNotes(state);
  const fromCopy = cameFromCopy(state);
  const id = useId();
  useEffect(() => {
    // A copy opens at its heading, so a screen reader starts on the copy and not on the button that made it.
    if (fromCopy) headingRef.current?.focus();
  }, [fromCopy, headingRef]);
  if (notes.length === 0) return null;
  return (
    <details className="bt-notes" open={fromCopy}>
      <summary id={id}>{notesTitleOf(state)}</summary>
      <ul>
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </details>
  );
}

export default function CopyAction<R extends Copyable>({
  name,
  record,
  family,
  dirty,
  make,
  save,
  hrefOf,
  setStatus,
  targets,
  nameOf,
}: {
  name: string;
  record: R;
  family: string;
  dirty: boolean;
  /** The copy of the saved record under the target edition, and what the target lacks. */
  make: (target: string) => { record: R; lacks: Lack[] };
  save: (record: R) => Promise<unknown>;
  hrefOf: (id: string) => string;
  setStatus: (text: string) => void;
  /** The editions to offer where the family keeps its own list (AeroTech); the registry list by default. */
  targets?: { id: string; name: string }[];
  /** The name of an edition where the registry does not know it. */
  nameOf?: (id: string) => string;
}) {
  const navigate = useNavigate();
  const [copying, setCopying] = useState(false);
  const hintId = useId();
  const opener = useRef<HTMLButtonElement>(null);
  if ((targets ?? copyTargets(record.editionId, family)).length === 0) return null;
  const copyTo = async (target: string) => {
    setCopying(false);
    // The copy is made outside the save try: a copy that cannot be made is not a save that failed.
    let made: ReturnType<typeof make>;
    try {
      made = make(target);
    } catch {
      setStatus(COPY_FAILED);
      return;
    }
    try {
      await save(made.record);
    } catch {
      setStatus(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(hrefOf(made.record.id), { state: copyState(record.editionId, target, made.lacks, nameOf) });
  };
  return (
    <>
      <button ref={opener} type="button" className="bt-button bt-button--secondary" disabled={dirty} aria-describedby={dirty ? hintId : undefined} onClick={() => { setCopying(true); }}>
        Copy to another edition
      </button>
      {dirty && (
        <span id={hintId} className="sr-visually-hidden">
          Save first: the copy is made from what is saved
        </span>
      )}
      {copying && (
        <CopyEdition
          name={name}
          editionId={record.editionId}
          family={family}
          lacksFor={(target) => make(target).lacks}
          leavesOff
          targets={targets}
          onCopy={(target) => {
            void copyTo(target);
          }}
          onClose={() => {
            setCopying(false);
          }}
        />
      )}
    </>
  );
}

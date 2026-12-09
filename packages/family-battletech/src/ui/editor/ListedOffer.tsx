// The offer an import makes under an edition that lists its suits and platoon types: the file is imported under an edition that builds, and where it matches a
// listed unit (rules/listed-match.ts) this panel says what agrees, what does not, and adds the listed unit beside the import when asked. Read from the router state.
import { useId, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { editionName } from "../../data/editions";
import type { ListedMatch } from "../../rules/listed-match";
import { STORAGE_WRITE_FAILED } from "../storage";

interface Offered {
  id: string;
  editionId: string;
}

function Lines({ title, lines }: { title: string; lines: string[] }) {
  if (lines.length === 0) return null;
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </>
  );
}

export default function ListedOffer<R extends Offered>({ save, hrefOf }: { save: (record: R) => Promise<unknown>; hrefOf: (id: string) => string }) {
  const offer = (useLocation().state as { listedOffer?: ListedMatch<R> } | null)?.listedOffer;
  const navigate = useNavigate();
  const headingId = useId();
  const [problem, setProblem] = useState("");
  if (!offer) return null;
  const edition = editionName(offer.record.editionId);
  const add = async () => {
    const record = { ...offer.record, id: crypto.randomUUID() };
    try {
      await save(record);
    } catch {
      setProblem(STORAGE_WRITE_FAILED);
      return;
    }
    void navigate(hrefOf(record.id), { state: { notes: [...offer.matched, ...offer.differs.map((line) => `Not matched. ${line}`)], notesTitle: "Listed unit notes", copied: true } });
  };
  return (
    <section className="bt-notes" aria-labelledby={headingId}>
      <h2 id={headingId}>{`${edition} lists this: ${offer.name}`}</h2>
      <p>The file is imported as built. You can also add the book's listed unit; the import stays as it is.</p>
      <Lines title="What matched" lines={offer.matched} />
      <Lines title="What did not" lines={offer.differs} />
      <button type="button" className="bt-button bt-button--secondary" onClick={() => { void add(); }}>
        {`Add it under ${edition}`}
      </button>
      <div role="alert" className="bt-problem">{problem}</div>
    </section>
  );
}

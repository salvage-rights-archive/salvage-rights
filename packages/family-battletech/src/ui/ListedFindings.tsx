// The rules check of a unit built from a fixed book entry: errors, warnings and notes with the page each rests on. A finding that names a field offers a button that moves focus to it.
/** What the panel needs of a finding: the families' own finding types all have it. */
interface ListedFinding {
  level: "error" | "warning" | "note";
  check: string;
  message: string;
  cite?: string;
  where?: { field?: string };
}

const GROUPS: { level: ListedFinding["level"]; title: string }[] = [
  { level: "error", title: "Errors" },
  { level: "warning", title: "Warnings" },
  { level: "note", title: "Notes" },
];

export default function ListedFindings({ id, findings, onChoose }: { id: string; findings: ListedFinding[]; /** For a page whose field may not be on screen yet: it brings the field up and focuses it. */ onChoose?: (field: string) => void }) {
  const count = (level: ListedFinding["level"]) => findings.filter((f) => f.level === level).length;
  return (
    <section className="bt-panel bt-findings" aria-labelledby={id}>
      <h2 id={id}>Rules check</h2>
      <p role="status">{findings.length === 0 ? "No problems found." : `${String(count("error"))} errors, ${String(count("warning"))} warnings, ${String(count("note"))} notes`}</p>
      {GROUPS.map(({ level, title }) => {
        const group = findings.filter((f) => f.level === level);
        if (group.length === 0) return null;
        return (
          <div key={level} className={`bt-findings__group bt-findings__group--${level}`}>
            <h3>{title}</h3>
            <ul className="bt-list">
              {group.map((finding, index) => {
                const target = finding.where?.field === undefined ? undefined : `field-${finding.where.field}`;
                return (
                  <li key={`${finding.check}-${String(index)}`} className="bt-finding">
                    {target ? (
                      <button type="button" className="bt-finding__text" onClick={() => { if (onChoose && finding.where?.field !== undefined) onChoose(finding.where.field); else document.getElementById(target)?.focus(); }}>
                        {finding.message}
                      </button>
                    ) : (
                      <span className="bt-finding__text">{finding.message}</span>
                    )}
                    {finding.cite && <span className="bt-finding__cite">{finding.cite}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </section>
  );
}

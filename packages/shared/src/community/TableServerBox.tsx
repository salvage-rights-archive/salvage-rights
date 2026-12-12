import { useId, useRef, useState } from "react";
import { applyServerParam, checkOrigin, clearCustomServer, hostOf, probeTableServer, readCustomServer, setCustomServer } from "../table-server";

/**
 * Where a player says which table server this device uses: our free one (the default) or one of their own. It sits where
 * a player starts or joins a shared table, in Settings and on the "Host your own table" page, and all of them read and
 * write the same value, so every game's shared table uses the server named here.
 *
 * Only a build with a shared table shows it (the host decides; see `hasSharedTable`). The words are the constants below.
 */
export const TABLE_SERVER_BOX = {
  legend: "Table server",
  label: "Your table server address",
  hint: "For a server of your own, start with https:// and give only the host name, for example https://tables.example.org. http://localhost is allowed to try a server on this computer. To go back to ours, choose Use our free server. Everyone at one table must use the same server, and the join link you copy from a table carries yours.",
  free: "Use our free server",
} as const;

export function TableServerBox() {
  const id = useId();
  const inputId = `${id}-address`;
  const hintId = `${id}-hint`;
  const input = useRef<HTMLInputElement>(null);
  // A link may name a server (`?server=`). It is read first, so the box shows what this page will really use.
  const [fromLink] = useState(() => applyServerParam());
  const [saved, setSaved] = useState<string | null>(() => readCustomServer());
  const [text, setText] = useState(() => readCustomServer() ?? "");
  const [status, setStatus] = useState("");
  const [problem, setProblem] = useState("");

  /** The address in the field, or a problem written for the player (and the field takes focus). */
  const checked = (): string | null => {
    const result = checkOrigin(text);
    if (result.ok) {
      setProblem("");
      return result.origin;
    }
    setStatus("");
    setProblem(result.reason);
    input.current?.focus();
    return null;
  };

  const save = () => {
    const origin = checked();
    if (origin === null) return;
    if (!setCustomServer(origin)) {
      setProblem("This browser would not keep the address, so it will last only until you close this tab.");
    }
    setSaved(origin);
    setText(origin);
    setStatus(`Saved. This device now keeps its tables on ${hostOf(origin)}. Everyone at the table must use the same server.`);
  };

  const useFree = () => {
    clearCustomServer();
    setSaved(null);
    setText("");
    setProblem("");
    setStatus("This device uses our free server again.");
  };

  const test = async () => {
    const origin = checked();
    if (origin === null) return;
    setStatus(`Testing ${hostOf(origin)}...`);
    const reachable = await probeTableServer(origin);
    if (reachable) {
      setProblem("");
      setStatus(`Reachable: ${hostOf(origin)} answered as a table server.`);
    } else {
      setStatus("");
      setProblem(
        `Not reachable: nothing answered as a table server at ${hostOf(origin)}. Check the address, that the server is running, and that it allows this site. The Host your own table page says how.`,
      );
    }
  };

  return (
    <fieldset className="sr-server">
      <legend>{TABLE_SERVER_BOX.legend}</legend>
      <p className="sr-server__inuse">
        {saved === null ? "This device uses our free server." : `This device uses your server, ${hostOf(saved)}.`}
        {fromLink.kind === "set" && saved === fromLink.origin ? " The link you opened named it." : ""}
        {fromLink.kind === "cleared" && saved === null ? " The link you opened asked for it." : ""}
      </p>
      <label htmlFor={inputId} className="sr-server__label">
        {TABLE_SERVER_BOX.label}
      </label>
      <input
        ref={input}
        id={inputId}
        className="sr-server__input"
        type="text"
        inputMode="url"
        value={text}
        placeholder="https://tables.example.org"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-describedby={hintId}
        aria-invalid={problem !== "" && checkOrigin(text).ok === false}
        onChange={(event) => {
          setText(event.target.value);
        }}
      />
      <p id={hintId} className="sr-server__hint">
        {TABLE_SERVER_BOX.hint}
      </p>
      <div className="sr-server__actions">
        <button type="button" className="sr-button" onClick={save}>
          Save
        </button>
        <button type="button" className="sr-button sr-button--secondary" onClick={useFree}>
          {TABLE_SERVER_BOX.free}
        </button>
        <button
          type="button"
          className="sr-button sr-button--secondary"
          onClick={() => {
            void test();
          }}
        >
          Test the server
        </button>
      </div>
      <p role="status" className="sr-server__status">
        {status}
      </p>
      <p role="alert" className="sr-server__problem">
        {problem}
      </p>
    </fieldset>
  );
}

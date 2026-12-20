import { useEffect, useState } from "react";
import { Link } from "react-router";
import { DIGESTS_REPOSITORY, keepChoice, removeStored, setKeepChoice, sizeText, storedDigests, useDigestChanges } from "@salvage-rights/shared";
import type { KeepChoice, StoredDigest } from "@salvage-rights/shared";

const CHOICES: { value: KeepChoice; label: string }[] = [
  { value: "ask", label: "Ask me each time" },
  { value: "always", label: "Always keep a copy" },
  { value: "never", label: "Never keep a copy" },
];

const copies = (n: number) => `${String(n)} ${n === 1 ? "copy" : "copies"}`;
const total = (digests: readonly StoredDigest[]) => digests.reduce((sum, digest) => sum + digest.bytes, 0);
const day = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });

/** The copies of the Dig Digests kept on this device. Take a tick off and press the button, and the space is free again. */
export function Stored() {
  const changes = useDigestChanges();
  const [stored, setStored] = useState<StoredDigest[]>();
  const [unticked, setUnticked] = useState<ReadonlySet<string>>(new Set());
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    storedDigests().then(
      (found) => {
        if (live) setStored(found);
      },
      () => {
        if (live) setFailed(true);
      },
    );
    return () => {
      live = false;
    };
  }, [changes]);

  const going = (stored ?? []).filter((digest) => unticked.has(digest.id));
  const tick = (these: readonly StoredDigest[], on: boolean) => {
    const next = new Set(unticked);
    for (const { id } of these) {
      if (on) next.delete(id);
      else next.add(id);
    }
    setUnticked(next);
    setMessage("");
  };
  const remove = () => {
    const freed = `Removed ${copies(going.length)}: ${sizeText(total(going))} free again.`;
    setFailed(false);
    removeStored(going.map((digest) => digest.id)).then(
      () => {
        setUnticked(new Set());
        setMessage(freed);
      },
      () => {
        setFailed(true);
      },
    );
  };

  return (
    <div className="sr-page sr-settings">
      <h1>Stored copies</h1>
      <p>
        Armories, author bays and site write-ups from old fan sites are not part of the app. They live in the{" "}
        <a href={DIGESTS_REPOSITORY} target="_blank" rel="noreferrer">
          Dig Digests
        </a>
        , and the app fetches one when you open it. A copy you keep is listed here and opens without a connection. Units you
        saved yourself are not listed and are never removed here.
      </p>

      <fieldset className="sr-settings__group">
        <legend>When you are done with one</legend>
        {CHOICES.map(({ value, label }) => (
          <label key={value} className="sr-settings__choice">
            <input
              type="radio"
              name="keep-digests"
              checked={keepChoice() === value}
              onChange={() => {
                setKeepChoice(value);
              }}
            />
            {label}
          </label>
        ))}
      </fieldset>

      {failed && <p role="alert">We could not read or change what is stored on this device. Try again.</p>}
      <p role="status">{message}</p>
      {stored !== undefined && stored.length === 0 && <p>No copies are stored on this device.</p>}
      {stored !== undefined && stored.length > 0 && (
        <fieldset className="sr-settings__group">
          <legend>{`On this device: ${copies(stored.length)}, ${sizeText(total(stored))}`}</legend>
          <p className="sr-settings__hint">Take the tick off what you no longer want, then press the button.</p>
          <p>
            <button
              type="button"
              className="sr-settings__button"
              onClick={() => {
                tick(stored, going.length === stored.length);
              }}
            >
              {going.length === stored.length ? "Tick all" : "Untick all"}
            </button>
          </p>
          {stored.map((digest) => (
            <label key={digest.id} className="sr-settings__choice">
              <input
                type="checkbox"
                checked={!unticked.has(digest.id)}
                onChange={(event) => {
                  tick([digest], event.target.checked);
                }}
              />
              {`${digest.title} (${sizeText(digest.bytes)}, stored ${day(digest.keptOn)})`}
            </label>
          ))}
          <p>
            <button type="button" className="sr-settings__button" disabled={going.length === 0} onClick={remove}>
              {going.length === 0 ? "Remove unticked copies" : `Remove ${copies(going.length)} and free ${sizeText(total(going))}`}
            </button>
          </p>
        </fieldset>
      )}
      <p>
        <Link to="/settings">Back to Settings</Link>
      </p>
    </div>
  );
}

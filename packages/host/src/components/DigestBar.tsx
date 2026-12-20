import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { STORED_PATH, dropDigests, keepChoice, keepDigests, leftDigests, sizeText, useDigestChanges } from "@salvage-rights/shared";
import { requestPersistence } from "../pwa";

/**
 * How long a reader has been gone from a digest's pages before we ask. An armory's sheets are part of its digest, so going from
 * the armory to a sheet is not leaving it: the sheet's page takes the digest over in this time.
 */
export const ASK_AFTER_MS = 1500;

const ids = (digests: readonly { id: string }[]) => digests.map((digest) => digest.id);

/**
 * Asks, once its reader has moved on, whether to keep a copy of what was fetched from the Dig Digests. "No" frees the memory.
 * It sits in a polite live region that is always in the page, so a screen reader hears it appear, and it never takes the focus.
 */
export function DigestBar() {
  const { pathname, search } = useLocation();
  const changes = useDigestChanges();
  /** The address the reader has been on long enough. */
  const [settled, setSettled] = useState("");
  const [failed, setFailed] = useState(false);
  const here = pathname + search;

  useEffect(() => {
    const timer = setTimeout(() => {
      setSettled(here);
    }, ASK_AFTER_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [here]);

  const left = settled === here ? leftDigests() : [];
  const choice = keepChoice();

  const keep = (these: readonly string[]) => {
    void keepDigests(these).then(
      () => {
        setFailed(false);
        void requestPersistence();
      },
      () => {
        setFailed(true);
      },
    );
  };

  useEffect(() => {
    if (settled !== here) return;
    const these = ids(leftDigests());
    if (these.length === 0) return;
    if (choice === "never") dropDigests(these);
    if (choice === "always" && !failed) keep(these);
  }, [settled, here, changes, choice, failed]);

  const asking = left.length > 0 && (choice === "ask" || failed);
  const bytes = left.reduce((sum, digest) => sum + digest.bytes, 0);
  const [first] = left;
  return (
    <div className="sr-pwa-bar sr-digest-bar" aria-live="polite">
      {asking && first !== undefined && (
        <div className="sr-pwa-bar__item">
          <span>
            {failed
              ? "We could not store that copy. The browser may be out of space, or it may not let us save."
              : `Keep ${left.length === 1 ? `“${first.title}”` : `the ${String(left.length)} parts you opened`} on this device? (${sizeText(bytes)})`}
          </span>
          <button
            type="button"
            className="sr-pwa-bar__button"
            onClick={() => {
              keep(ids(left));
            }}
          >
            {failed ? "Try again" : "Keep a copy"}
          </button>
          <button
            type="button"
            className="sr-pwa-bar__button"
            onClick={() => {
              setFailed(false);
              dropDigests(ids(left));
            }}
          >
            No, thanks
          </button>
          <Link to={STORED_PATH}>Stored copies</Link>
        </div>
      )}
    </div>
  );
}

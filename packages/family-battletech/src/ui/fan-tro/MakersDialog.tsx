// "Choose creators": whose made-up systems the star map shows. Every maker is in the list; one that is not ticked is hidden from the map and the list.
import { useEffect, useId, useRef } from "react";
import { dialogKeyDown } from "../editor/dialog";
import { setMapMakers, useMapMakers } from "./map-makers";

export interface Maker {
  readonly name: string;
  readonly systems: number;
  /** The nations or stories the systems belong to. */
  readonly settings: readonly string[];
}

export default function MakersDialog({ makers, onClose }: { makers: readonly Maker[]; onClose: () => void }) {
  const { hidden } = useMapMakers();
  const box = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    const opener = document.activeElement;
    close.current?.focus();
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  return (
    <div className="bt-picker-backdrop">
      <div
        ref={box}
        className="bt-picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}title`}
        onKeyDown={(event) => {
          dialogKeyDown(event, box.current, onClose);
        }}
      >
        <h2 id={`${id}title`}>Whose planets to show</h2>
        <p>The map and the list show the systems of the creators you tick, and hide the rest.</p>
        <ul className="ft-makers">
          {makers.map(({ name, systems, settings }) => (
            <li key={name}>
              <label>
                <input
                  type="checkbox"
                  checked={!hidden.includes(name)}
                  onChange={(event) => {
                    setMapMakers({ hidden: event.target.checked ? hidden.filter((one) => one !== name) : [...hidden, name] });
                  }}
                />
                <span>
                  <strong>{name}</strong>
                  <span className="sr-row__meta">{`${settings.filter((one) => one !== name).join(", ") || "A setting of their own"} · ${String(systems)} ${systems === 1 ? "system" : "systems"}`}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <span className="bt-actions">
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              setMapMakers({ hidden: [] });
            }}
          >
            Show all
          </button>
          <button
            type="button"
            className="bt-button bt-button--secondary"
            onClick={() => {
              setMapMakers({ hidden: makers.map((maker) => maker.name) });
            }}
          >
            Hide all
          </button>
          <button ref={close} type="button" className="bt-button" onClick={onClose}>
            Done
          </button>
        </span>
      </div>
    </div>
  );
}

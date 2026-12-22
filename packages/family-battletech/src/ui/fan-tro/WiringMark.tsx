// The mark of an entry or a family on the Fan TROs pages: a green check when it is in every game it applies to, a yellow X when it is in some, an orange X
// when it is in none, and a gray dash for a story, which no game could hold (data/fan-tro-wiring.ts).
import { wiringState } from "../../data/fan-tro-wiring";
import type { Wiring, WiringState } from "../../data/fan-tro-wiring";

export const WIRING_TEXT: Readonly<Record<WiringState, string>> = {
  all: "In every game it applies to",
  some: "In some of its games, not all",
  none: "Not in any game yet",
  story: "A story or background: nothing to build",
};

/** "Classic: yes. Alpha Strike: not yet." */
export const wiringWords = (wiring: Wiring): string => (wiring.length === 0 ? "None: a story or background." : wiring.map((one) => `${one.game}: ${one.wired ? "yes" : "not yet"}.`).join(" "));

const Glyph = ({ state }: { state: WiringState }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" focusable="false" aria-hidden="true">
    <path d={state === "all" ? "M3 8.5 6.5 12 13 4.5" : state === "story" ? "M3 8H13" : "M4 4 12 12M12 4 4 12"} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function StateMark({ state, detail }: { state: WiringState; detail?: string }) {
  const label = detail === undefined ? WIRING_TEXT[state] : `${WIRING_TEXT[state]}. ${detail}`;
  return (
    <span className={`ft-mark ft-mark--${state}`} role="img" aria-label={label} title={label}>
      <Glyph state={state} />
    </span>
  );
}

/** An entry's mark, which also says which games. */
export const WiringMark = ({ wiring }: { wiring: Wiring }) => (wiring.length === 0 ? <StateMark state="story" /> : <StateMark state={wiringState(wiring)} detail={wiringWords(wiring)} />);

/** What the marks mean. */
export function MarkKey() {
  return (
    <ul className="ft-key" aria-label="What the marks mean">
      {(["all", "some", "none", "story"] as const).map((state) => (
        <li key={state}>
          <span className={`ft-mark ft-mark--${state}`}>
            <Glyph state={state} />
          </span>{" "}
          {WIRING_TEXT[state]}
        </li>
      ))}
    </ul>
  );
}

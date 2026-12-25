// The buttons of the optional rules beside a unit on the map board (maps/clubbing.ts, maps/infantry-attacks.ts, maps/salvage.ts, maps/ejection.ts), each shown only while its rule is on for that unit, and the words for what the rules
// leave on it: a club in its hands, a locked shoulder, infantry climbing it.
import { useState } from "react";
import type { BoardOrder } from "../../maps/board-actions";
import { clubProblem, clubbingFor, grabProblem, limbWords, limbsAt } from "../../maps/clubbing";
import { LOCATION_WORDS } from "../../maps/damage";
import { bailoutWords, climbProblem, ejectProblem, ejectionFor, pivotProblem, returnProblem } from "../../maps/ejection";
import type { HexCoord, MapFile } from "../../maps/format";
import { assaultProblem, infantryRuleFor, ridersProblem, type AssaultHow } from "../../maps/infantry-attacks";
import type { PlayRules } from "../../maps/play-options";
import { isOut } from "../../maps/damage";
import { salvageFor, salvageWords } from "../../maps/salvage";
import type { BoardUnit } from "../../maps/units";

/** An attack that waits for its target: what the page writes, the units it may be made on, and the order a picked hex gives. */
export interface Aim {
  label: string;
  open: (units: readonly BoardUnit[]) => BoardUnit[];
  order: (from: HexCoord, to: HexCoord) => BoardOrder;
}

const place = (unit: BoardUnit): HexCoord => ({ column: unit.column, row: unit.row });

/** What the optional rules have left on a unit, in words; empty when nothing. */
export function optionWords(held: BoardUnit): string {
  return [
    held.club === undefined ? "" : `Holds ${limbWords(held.club)} as a club.`,
    held.frozen === undefined ? "" : `Its ${LOCATION_WORDS[held.frozen] ?? "arm"} is locked at the shoulder.`,
    held.riders === undefined ? "" : `${held.riders.unit.name} is climbing it.`,
    held.foam === undefined ? "" : `Foam on its heat sinks: ${String(held.foam)} less heat sunk a turn.`,
    held.dispersed === true ? "Dispersed." : "",
    bailoutWords(held),
    held.salvage === undefined ? "" : salvageWords(held.salvage),
  ]
    .filter((part) => part !== "")
    .join(" ");
}

interface Props {
  held: BoardUnit;
  units: readonly BoardUnit[];
  map: MapFile;
  rules: PlayRules;
  turn: number;
  /** The side whose turn it is. */
  active: 0 | 1;
  /** Whether this device gives the unit's orders, and the side it moves on a shared table (null on one device). */
  mine: boolean;
  ownSide: 0 | 1 | null;
  /** Sends an order for a side. */
  onOrder: (order: BoardOrder, side: 0 | 1) => void;
  onAim: (aim: Aim) => void;
}

function OrderButton({ text, name, onClick }: { text: string; name: string; onClick: () => void }) {
  return (
    <>
      <button type="button" className="bt-button bt-button--secondary" aria-label={`${text}: ${name}`} onClick={onClick}>
        {text}
      </button>{" "}
    </>
  );
}

function ClubOrders({ held, units, map, rules, onOrder, onAim }: Props) {
  const [heat, setHeat] = useState(7);
  const settings = clubbingFor(rules, held);
  if (settings === null || held.role !== "mech") return null;
  const limb = limbsAt(units, held)[0];
  const swing = (overhead: boolean): void => {
    onAim({
      label: overhead ? "swings its club overhead" : "swings its club",
      open: (all) => all.filter((unit) => clubProblem(map, held, unit, rules) === null),
      order: (from, to) => ({ kind: "club", from, to, overhead }),
    });
  };
  return (
    <>
      {limb !== undefined && grabProblem(units, held, rules) === null && (
        <OrderButton text={`Pick up ${limbWords(limb)}`} name={held.name} onClick={() => onOrder({ kind: "grab", at: place(held) }, held.side)} />
      )}
      {held.club !== undefined && <OrderButton text="Swing the club" name={held.name} onClick={() => swing(false)} />}
      {held.club !== undefined && (settings.shoulder ?? 0) >= 0.5 && <OrderButton text="Overhead swing" name={held.name} onClick={() => swing(true)} />}
      {held.frozen !== undefined && (
        <>
          <label>
            Heat to free the shoulder{" "}
            <select value={heat} aria-label={`Heat to free the shoulder: ${held.name}`} onChange={(event) => setHeat(Number(event.target.value))}>
              {Array.from({ length: 11 }, (_, index) => index + 2).map((points) => (
                <option key={points} value={points}>
                  {points}
                </option>
              ))}
            </select>
          </label>{" "}
          <OrderButton text="Free the shoulder" name={held.name} onClick={() => onOrder({ kind: "thaw", at: place(held), heat }, held.side)} />
        </>
      )}
    </>
  );
}

function PlatoonOrders({ held, map, rules, onOrder, onAim }: Props) {
  const settings = infantryRuleFor(rules, held);
  if (settings === null || held.troopers === undefined) return null;
  const on = (id: string): boolean => (settings[id] ?? 0) >= 0.5;
  const aim = (how: AssaultHow, label: string, leg?: "left" | "right"): void => {
    onAim({
      label,
      open: (all) => all.filter((unit) => assaultProblem(map, held, unit, how, rules) === null),
      order: (from, to) => ({ kind: "assault", from, to, how, ...(leg === undefined ? {} : { leg }) }),
    });
  };
  return (
    <>
      {on("sinks") && <OrderButton text="Attack heat sinks" name={held.name} onClick={() => aim("sinks", "attacks heat sinks")} />}
      {on("foam") && <OrderButton text="Throw Insol-Grenades" name={held.name} onClick={() => aim("foam", "throws Insol-Grenades")} />}
      {on("actuators") && <OrderButton text="Attack left leg actuators" name={held.name} onClick={() => aim("actuators", "attacks left leg actuators", "left")} />}
      {on("actuators") && <OrderButton text="Attack right leg actuators" name={held.name} onClick={() => aim("actuators", "attacks right leg actuators", "right")} />}
      {on("swarm") && <OrderButton text="Swarm a 'Mech" name={held.name} onClick={() => aim("swarm", "swarms")} />}
      {on("disperse") && held.dispersed !== true && <OrderButton text="Disperse" name={held.name} onClick={() => onOrder({ kind: "disperse", at: place(held) }, held.side)} />}
    </>
  );
}

function RiderOrders({ held, turn, mine, ownSide, onOrder }: Props) {
  const riders = held.riders;
  if (riders === undefined) return null;
  const { unit } = riders;
  const theirs = ownSide === null || unit.side === ownSide;
  return (
    <>
      {mine && <OrderButton text="Shake off the infantry" name={held.name} onClick={() => onOrder({ kind: "shake", at: place(held) }, held.side)} />}
      {theirs && ridersProblem(held, turn) === null && (
        <>
          <OrderButton text={`${unit.name} attacks the 'Mech`} name={held.name} onClick={() => onOrder({ kind: "riders", at: place(held), target: "mech" }, unit.side)} />
          <OrderButton text={`${unit.name} attacks the warrior`} name={held.name} onClick={() => onOrder({ kind: "riders", at: place(held), target: "warrior" }, unit.side)} />
        </>
      )}
    </>
  );
}

function WarriorOrders({ held, map, rules, onOrder }: Props) {
  if (ejectionFor(rules, held) === null) return null;
  const at = place(held);
  const eject = (pivot: -1 | 0 | 1): void => onOrder({ kind: "eject", at, pivot }, held.side);
  const seat = ejectProblem(map, held, rules) === null;
  const turns = seat && pivotProblem(held) === null;
  return (
    <>
      {seat && <OrderButton text="Eject" name={held.name} onClick={() => eject(0)} />}
      {turns && <OrderButton text="Turn the torso left and eject" name={held.name} onClick={() => eject(-1)} />}
      {turns && <OrderButton text="Turn the torso right and eject" name={held.name} onClick={() => eject(1)} />}
      {climbProblem(held, rules) === null && <OrderButton text="Climb out by hand" name={held.name} onClick={() => onOrder({ kind: "climb", at }, held.side)} />}
      {returnProblem(held, rules) === null && <OrderButton text="Climb back in" name={held.name} onClick={() => onOrder({ kind: "return", at }, held.side)} />}
    </>
  );
}

/** Either side may search a wreck, so the button goes to the side whose turn it is. */
function WreckOrders({ held, rules, active, ownSide, onOrder }: Props) {
  if (salvageFor(rules, held) === null || held.role !== "mech" || held.slots === undefined || held.salvage !== undefined || !isOut(held) || (ownSide !== null && ownSide !== active)) return null;
  return <OrderButton text="Search the wreck for parts" name={held.name} onClick={() => onOrder({ kind: "salvage", at: place(held) }, active)} />;
}

export default function OptionalOrders(props: Props) {
  return (
    <>
      {props.mine && <ClubOrders {...props} />}
      {props.mine && <PlatoonOrders {...props} />}
      {props.mine && <WarriorOrders {...props} />}
      <RiderOrders {...props} />
      <WreckOrders {...props} />
    </>
  );
}

// The buttons of the optional attack rules (Stardate Vol. 3 Nos. 2 and 4): shown only while the rule is on, each giving the order the board plays, and the platoon's own buttons on the 'Mech it climbs.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { emptyMap } from "../../maps/format";
import { CLUBBING_ID } from "../../maps/options/clubbing";
import { INFANTRY_ATTACKS_ID } from "../../maps/options/infantry-against-mechs";
import { NO_RULES, NO_SELECTION, withOption, withSetting } from "../../maps/play-options";
import { rulesFor } from "../../maps/play-options-registry";
import { EJECTION_ID } from "../../maps/options/ejection";
import { SALVAGE_ID } from "../../maps/options/mech-salvage";
import { slotsOf, testMech } from "../../maps/test-mech";
import type { BoardUnit } from "../../maps/units";
import OptionalOrders, { optionWords, type Aim } from "./OptionalOrders";

afterEach(cleanup);

const map = emptyMap("Field", 8, 8);
const both = withOption(withOption(NO_SELECTION, CLUBBING_ID, true), INFANTRY_ATTACKS_ID, true);
const rules = rulesFor(both, "total-warfare");
const arm = slotsOf().LA!;
const club = { code: "LA", of: "Wreck", hazards: [] };
const red = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "r", name: "Red", side: 0, column: 4, row: 5, facing: 0, slots: { ...slotsOf(), RA: arm }, ...patch });
const blue = (patch: Partial<BoardUnit> = {}): BoardUnit => testMech({ id: "b", name: "Blue", side: 1, column: 4, row: 4, facing: 3, ...patch });
const foot: BoardUnit = { id: "f", name: "Foot Platoon", tons: 0, side: 0, column: 4, row: 5, facing: 0, role: "infantry", move: 1, spent: 0, troopers: { left: 28, full: 28, divisor: 1, mechanized: false, hit: 0.5 } };

function show(held: BoardUnit, units: BoardUnit[], patch: Partial<Parameters<typeof OptionalOrders>[0]> = {}) {
  const onOrder = vi.fn();
  const aims: Aim[] = [];
  render(<OptionalOrders held={held} units={units} map={map} rules={rules} turn={2} active={0} mine={true} ownSide={null} onOrder={onOrder} onAim={(aim) => aims.push(aim)} {...patch} />);
  return { onOrder, aims };
}
const names = (): (string | null)[] => screen.queryAllByRole("button").map((button) => button.textContent);

describe("the buttons of the optional attack rules", () => {
  it("shows nothing while the rules are off", () => {
    show(red({ club }), [red({ club }), blue()], { rules: NO_RULES });
    expect(names()).toEqual([]);
  });

  it("picks up a limb that lies in the hex", () => {
    const held = red({ limbs: [{ ...club, column: 4, row: 5 }] });
    const { onOrder } = show(held, [held, blue()]);
    fireEvent.click(screen.getByRole("button", { name: "Pick up the left arm of Wreck: Red" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "grab", at: { column: 4, row: 5 } }, 0);
  });

  it("aims a swing at the enemy in the next hex, and an overhead one where shoulders can lock", () => {
    const held = red({ club });
    const { aims } = show(held, [held, blue()]);
    expect(names()).toEqual(["Swing the club", "Overhead swing"]);
    fireEvent.click(screen.getByRole("button", { name: "Overhead swing: Red" }));
    expect(aims[0]?.open([held, blue(), blue({ id: "far", row: 2 })]).map((unit) => unit.id)).toEqual(["b"]);
    expect(aims[0]?.order({ column: 4, row: 5 }, { column: 4, row: 4 })).toEqual({ kind: "club", from: { column: 4, row: 5 }, to: { column: 4, row: 4 }, overhead: true });
    cleanup();
    show(held, [held], { rules: rulesFor(withSetting(both, CLUBBING_ID, "shoulder", 0), "total-warfare") });
    expect(names()).toEqual(["Swing the club"]);
  });

  it("frees a locked shoulder for the heat chosen", () => {
    const held = red({ frozen: "RA" });
    const { onOrder } = show(held, [held]);
    fireEvent.change(screen.getByLabelText("Heat to free the shoulder: Red"), { target: { value: "9" } });
    fireEvent.click(screen.getByRole("button", { name: "Free the shoulder: Red" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "thaw", at: { column: 4, row: 5 }, heat: 9 }, 0);
    expect(optionWords(held)).toBe("Its right arm is locked at the shoulder.");
  });

  it("gives a platoon its attacks, less those switched off", () => {
    const { aims, onOrder } = show(foot, [foot, blue()]);
    expect(names()).toEqual(["Attack heat sinks", "Throw Insol-Grenades", "Attack left leg actuators", "Attack right leg actuators", "Swarm a 'Mech", "Disperse"]);
    fireEvent.click(screen.getByRole("button", { name: "Attack right leg actuators: Foot Platoon" }));
    expect(aims[0]?.order({ column: 4, row: 5 }, { column: 4, row: 4 })).toMatchObject({ kind: "assault", how: "actuators", leg: "right" });
    expect(aims[0]?.open([foot, blue()]).map((unit) => unit.id)).toEqual(["b"]);
    fireEvent.click(screen.getByRole("button", { name: "Disperse: Foot Platoon" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "disperse", at: { column: 4, row: 5 } }, 0);
    cleanup();
    show(foot, [foot], { rules: rulesFor(withSetting(both, INFANTRY_ATTACKS_ID, "swarm", 0), "total-warfare") });
    expect(names()).not.toContain("Swarm a 'Mech");
  });

  it("offers the side whose turn it is a search of a wreck, once, and then shows what was found", () => {
    const salvage = rulesFor(withOption(NO_SELECTION, SALVAGE_ID, true), "total-warfare");
    const dead = blue({ pilotHits: 6 });
    const { onOrder } = show(dead, [dead], { rules: salvage, mine: false, ownSide: 0 });
    fireEvent.click(screen.getByRole("button", { name: "Search the wreck for parts: Blue" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "salvage", at: { column: 4, row: 4 } }, 0);
    cleanup();
    show(dead, [dead], { rules: salvage, mine: true, ownSide: 1 });
    expect(names()).toEqual([]);
    cleanup();
    show(blue(), [blue()], { rules: salvage });
    expect(names()).toEqual([]);
    cleanup();
    const searched = { ...dead, salvage: [{ part: "armor", left: 42, got: 21 }] };
    show(searched, [searched], { rules: salvage });
    expect(names()).toEqual([]);
    expect(optionWords(searched)).toMatch(/^Salvage: armor 21 of 42\./);
  });

  it("offers the warrior the seat, the torso turn and the hatch, and the way back in", () => {
    const ejection = rulesFor(withOption(NO_SELECTION, EJECTION_ID, true), "total-warfare");
    const { onOrder } = show(blue(), [blue()], { rules: ejection });
    expect(names()).toEqual(["Eject", "Turn the torso left and eject", "Turn the torso right and eject", "Climb out by hand"]);
    fireEvent.click(screen.getByRole("button", { name: "Turn the torso left and eject: Blue" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "eject", at: { column: 4, row: 4 }, pivot: -1 }, 1);
    cleanup();
    show(blue(), [blue()], { rules: ejection, mine: false });
    expect(names()).toEqual([]);
    cleanup();
    const empty = blue({ bailout: { at: { column: 4, row: 4 }, points: 3 } });
    const back = show(empty, [empty], { rules: ejection });
    expect(names()).toEqual(["Climb back in"]);
    fireEvent.click(screen.getByRole("button", { name: "Climb back in: Blue" }));
    expect(back.onOrder).toHaveBeenCalledWith({ kind: "return", at: { column: 4, row: 4 } }, 1);
    expect(optionWords(empty)).toBe("Its warrior stands beside it: 3 of 60 points taken.");
  });

  it("gives each side its own buttons on a 'Mech with infantry on it", () => {
    const held = blue({ riders: { unit: foot, boarded: 1 } });
    // At a shared table the 'Mech's player may shake them off; the platoon's player attacks.
    show(held, [held], { mine: true, ownSide: 1 });
    expect(names()).toEqual(["Shake off the infantry"]);
    cleanup();
    const { onOrder } = show(held, [held], { mine: false, ownSide: 0 });
    expect(names()).toEqual(["Foot Platoon attacks the 'Mech", "Foot Platoon attacks the warrior"]);
    fireEvent.click(screen.getByRole("button", { name: "Foot Platoon attacks the warrior: Blue" }));
    expect(onOrder).toHaveBeenCalledWith({ kind: "riders", at: { column: 4, row: 4 }, target: "warrior" }, 0);
    cleanup();
    show(held, [held], { mine: false, ownSide: 0, turn: 1 });
    expect(names()).toEqual([]);
    expect(optionWords(held)).toBe("Foot Platoon is climbing it.");
  });
});

// The air strike panel: nothing while the rule is off, then the call, the choice of fighters, the wait, and the attack.
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AIR_FIGHTERS } from "../../maps/air-strikes";
import { AIR_STRIKES_ID } from "../../maps/options/air-strikes";
import { NO_RULES, NO_SELECTION, withOption, withScope } from "../../maps/play-options";
import { rulesFor } from "../../maps/play-options-registry";
import { NO_AIR, startTurn, type AirSupport } from "../../maps/turn";
import AirStrikes from "./AirStrikes";

afterEach(cleanup);

const on = withOption(NO_SELECTION, AIR_STRIKES_ID, true);
const rules = rulesFor(on, "total-warfare");
const seydlitz = AIR_FIGHTERS.find((one) => one.name.includes("SYD Z1"))!;

function show(air: Partial<AirSupport> = {}, patch: Partial<Parameters<typeof AirStrikes>[0]> = {}) {
  const onOrder = vi.fn();
  render(<AirStrikes rules={rules} units={[]} turn={{ ...startTurn(1), turn: 5, air: { ...NO_AIR, ...air } }} sideNames={["Red", "Blue"]} mayAct={true} onOrder={onOrder} {...patch} />);
  return onOrder;
}

describe("the air strike panel", () => {
  it("shows nothing while the rule is off, and no call for a side without it", () => {
    show({}, { rules: NO_RULES });
    expect(screen.queryByRole("heading", { name: "Air strikes" })).toBeNull();
    cleanup();
    show({}, { rules: rulesFor(withScope(on, AIR_STRIKES_ID, { kind: "side", side: 1 }), "total-warfare") });
    expect(screen.queryByRole("button")).toBeNull();
    cleanup();
    show({}, { mayAct: false });
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("calls, and reads out the answer or the refusal", () => {
    const onOrder = show();
    fireEvent.click(screen.getByRole("button", { name: "Call an air strike for Red" }));
    expect(onOrder.mock.calls[0]?.[0]).toEqual({ kind: "airCall" });
    const done = onOrder.mock.calls[0]?.[1] as (problem: string | null, lines: string[]) => void;
    act(() => done(null, ["90 tons of fighters"]));
    expect(screen.getByRole("status").textContent).toBe("90 tons of fighters");
    act(() => done("It is not your turn.", []));
    expect(screen.getByRole("status").textContent).toContain("It is not your turn.");
  });

  it("chooses fighters within the tons and sends them", () => {
    const onOrder = show({ made: [1, 0], calls: [35, null] });
    expect(screen.getByRole("button", { name: "Send the fighters" })).toHaveProperty("disabled", true);
    fireEvent.change(screen.getByLabelText("Fighter"), { target: { value: seydlitz.id } });
    fireEvent.change(screen.getByLabelText("Bombs, up to 4"), { target: { value: "2" } });
    expect(screen.getByText(/Thrust with this load: 10/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add this fighter" }));
    // 15 tons are left, and no fighter is that light.
    expect(screen.queryByLabelText("Fighter")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Send the fighters" }));
    expect(onOrder.mock.calls[0]?.[0]).toEqual({ kind: "airPick", wings: [{ id: seydlitz.id, bombs: 2 }] });
    fireEvent.click(screen.getByRole("button", { name: `Leave out ${seydlitz.name}, number 1` }));
    expect(screen.getByLabelText("Fighter")).toBeTruthy();
  });

  it("lists who is on the way, and flies only one that has arrived", () => {
    const wing = { side: 0 as const, id: seydlitz.id, bombs: 2 };
    const onOrder = show({ made: [1, 0], wings: [{ ...wing, due: 9 }, { ...wing, due: 5 }] });
    expect(screen.getByText(`Red: ${seydlitz.name}, 2 bombs, arrives on turn 9`)).toBeTruthy();
    expect(screen.getByText(`Red: ${seydlitz.name}, 2 bombs, over the field`)).toBeTruthy();
    expect(screen.getByLabelText("Fighter").querySelectorAll("option")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Hex, column"), { target: { value: "4" } });
    fireEvent.change(screen.getByLabelText("Row"), { target: { value: "6" } });
    fireEvent.change(screen.getByLabelText("Flying toward"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Send it in" }));
    expect(onOrder.mock.calls[0]?.[0]).toEqual({ kind: "airAttack", wing: 1, how: "strike", at: { column: 4, row: 6 }, side: 3, count: 1 });
    fireEvent.change(screen.getByLabelText("Attack"), { target: { value: "bomb" } });
    fireEvent.change(screen.getByLabelText("Bombs to drop"), { target: { value: "9" } });
    fireEvent.click(screen.getByRole("button", { name: "Send it in" }));
    expect(onOrder.mock.calls[1]?.[0]).toMatchObject({ how: "bomb", count: 2 });
    cleanup();
    show({ made: [1, 0], wings: [{ ...wing, due: 9 }] });
    expect(screen.queryByRole("button", { name: "Send it in" })).toBeNull();
  });
});

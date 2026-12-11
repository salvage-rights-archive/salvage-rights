import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord } from "../../rules/fixtures";
import CalculatorPanel from "./CalculatorPanel";

afterEach(cleanup);

describe("the calculator and a pilot saved with the 'Mech", () => {
  it("opens with the saved pilot's skills, says where they came from, and removes the pilot on request", async () => {
    const catalog = await loadCatalog();
    const onPilot = vi.fn();
    const record = bipedRecord({ editionId: "total-warfare", pilot: { name: "Ann Lee", gunnery: 2, piloting: 3, from: "from A Time of War" } });
    render(<CalculatorPanel record={record} catalog={catalog} onPilot={onPilot} />);
    expect((screen.getByLabelText("Gunnery") as HTMLSelectElement).value).toBe("2");
    expect((screen.getByLabelText("Piloting") as HTMLSelectElement).value).toBe("3");
    expect(screen.getByTestId("saved-pilot").textContent).toContain("Ann Lee, Gunnery 2, Piloting 3 (from A Time of War)");
    await userEvent.click(screen.getByRole("button", { name: "Remove the saved pilot" }));
    expect(onPilot).toHaveBeenCalledWith(undefined);
  });

  it("starts at Gunnery 4 and Piloting 5 with no pilot, and holds a saved 8 to 7 under a BV1 edition", async () => {
    const catalog = await loadCatalog();
    render(<CalculatorPanel record={bipedRecord({ editionId: "total-warfare" })} catalog={catalog} />);
    expect((screen.getByLabelText("Gunnery") as HTMLSelectElement).value).toBe("4");
    expect(screen.queryByTestId("saved-pilot")).toBeNull();
    cleanup();
    render(<CalculatorPanel record={bipedRecord({ editionId: "master-rules-revised", pilot: { gunnery: 8, piloting: 8 } })} catalog={catalog} />);
    expect((screen.getByLabelText("Gunnery") as HTMLSelectElement).value).toBe("7");
  });
});

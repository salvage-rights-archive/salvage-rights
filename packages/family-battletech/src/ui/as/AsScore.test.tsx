import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { newTable } from "../../rules/as-table";
import type { TableState } from "../../rules/as-table";
import { newAsUnit } from "../../rules/as-unit";
import AsScore from "./AsScore";

const cards = [{ ...newAsUnit("x").card, type: "BM", pv: 30 }];

function Harness() {
  const start = newTable("f", cards);
  const [table, setTable] = useState<TableState>({ ...start, units: start.units.map((u) => ({ ...u, play: { ...u.play, destroyed: true } })) });
  return <AsScore table={table} cards={cards} names={["Brawler"]} change={setTable} />;
}

describe("the kill scoring panel", () => {
  it("scores our loss for them and the kills we add for us, by type or by PV", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    expect(screen.getByText("You: 0 VP. They: 5 VP.")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Type"), "CV");
    await user.click(screen.getByRole("button", { name: "Add the kill" }));
    expect(screen.getByText("You: 3 VP. They: 5 VP.")).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Method"), "pv");
    await user.type(screen.getByLabelText("Base PV"), "24");
    await user.click(screen.getByRole("button", { name: "Add the kill" }));
    expect(screen.getByText("You: 24 VP. They: 30 VP.")).toBeTruthy();
  });
});

import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { ARMOURY_RPG, STABLES_MULTIPLIERS, STABLES_RPG } from "../../data/solaris7-campaigns";
import RulePage from "./RulePage";

afterEach(cleanup);
const open = (id: string) => render(<MemoryRouter initialEntries={[`/?id=${id}`]}><RulePage /></MemoryRouter>);

describe("the campaign games of the old Solaris7 site", () => {
  it("have a multiplier table that favors the weaker pilot and gives 1 to equals", () => {
    const value = (cell: string) => (cell.includes("/") ? Number(cell.split("/")[0]) / Number(cell.split("/")[1]) : Number(cell));
    expect(STABLES_MULTIPLIERS).toHaveLength(10);
    STABLES_MULTIPLIERS.forEach((row, i) => {
      expect([row.length, row[i]]).toEqual([10, "1"]);
      expect(row.map(value)).toEqual(row.map(value).sort((a, b) => b - a));
    });
  });

  it("have as many cells in each row as the head", () => {
    for (const { parts } of [ARMOURY_RPG, STABLES_RPG]) for (const { table } of parts) for (const row of table?.rows ?? []) expect(row).toHaveLength(table?.head.length ?? 0);
  });

  it("open as rule pages, credit first, with the saved articles and the tables", () => {
    open("armoury-rpg");
    expect(screen.getByRole("heading", { level: 1, name: "The Armoury RPG" })).toBeTruthy();
    expect(screen.getByText(/^The Armoury RPG is Ghast's/)).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /saved page$/ })).toHaveLength(5);
    const row = within(screen.getByRole("table", { name: "Specialists" })).getByRole("rowheader", { name: "4" }).closest("tr");
    expect(row?.textContent).toBe("4Systems650TAG, Beagle probe, ECM, Targeting Computer");
    cleanup();
    open("stables-rpg");
    expect(screen.getByRole("heading", { level: 1, name: "The Solaris VII Stables RPG" })).toBeTruthy();
    expect(screen.getAllByRole("table")).toHaveLength(2);
  });
});

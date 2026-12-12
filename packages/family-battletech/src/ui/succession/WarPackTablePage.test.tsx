import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import WarPackTablePage from "./WarPackTablePage";

afterEach(cleanup);

function renderPage() {
  render(
    <MemoryRouter>
      <WarPackTablePage />
    </MemoryRouter>,
  );
}

describe("the war pack shared table page", () => {
  it("offers every pack with the number of players it seats", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("War packs: shared table");
    const picker = screen.getByLabelText("War pack") as HTMLSelectElement;
    expect(picker.options).toHaveLength(14);
    expect([...picker.options].some((option) => option.textContent?.includes("up to 11 players"))).toBe(true);
    expect(screen.getByRole("button", { name: "Start a table" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Join the table" })).toBeTruthy();
  });

  it("opens on the pack in the address", () => {
    render(
      <MemoryRouter initialEntries={["/battletech/succession-wars/war-packs/shared-table?pack=shatteredfortress"]}>
        <WarPackTablePage />
      </MemoryRouter>,
    );
    const picker = screen.getByLabelText("War pack") as HTMLSelectElement;
    expect(picker.value).toBe("shatteredfortress");
    expect(screen.getByText(/11 seats/)).toBeTruthy();
  });
});

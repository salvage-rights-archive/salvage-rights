// The refit panel: shows the class of the changes since the saved version, with and without a kit, and says nothing when nothing differs.
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord, mount } from "../../rules/fixtures";
import RefitPanel, { minutesText } from "./RefitPanel";

afterEach(cleanup);
const catalog = await loadCatalog();

describe("The refit panel", () => {
  it("shows nothing while the 'Mech is as saved", () => {
    const record = bipedRecord();
    const { container } = render(<RefitPanel before={record} after={record} catalog={catalog} />);
    expect(container.textContent).toBe("");
  });

  it("names the class, the multiplier and modifier with and without a kit, and the page", () => {
    const before = bipedRecord();
    const after = bipedRecord({ mounts: [...before.mounts, mount("extra", "medium-laser", "LT", 5)] });
    render(<RefitPanel before={before} after={after} catalog={catalog} />);
    expect(screen.getByRole("status").textContent).toMatch(/Class C/);
    const table = screen.getByRole("table");
    const cell = (row: string, column: number) => screen.getByRole("rowheader", { name: row }).parentElement?.querySelectorAll("td")[column]?.textContent;
    expect([cell("Time multiplier", 0), cell("Time multiplier", 1)]).toEqual(["×5", "×2.5"]);
    expect([cell("Skill check modifier", 0), cell("Skill check modifier", 1)]).toEqual(["+3", "+1"]);
    expect(table.textContent).toMatch(/Loses one level at once/);
    expect(screen.getByRole("region", { name: /Refit class, with/ }).getAttribute("tabindex")).toBe("0");
    expect(screen.getByText(/Class C: Added/).parentElement?.textContent).toMatch(/Campaign Operations.*p\. 211/);
  });

  it("says the book leaves a change of weight to the players", () => {
    const before = bipedRecord();
    render(<RefitPanel before={before} after={{ ...before, tons: 55 }} catalog={catalog} />);
    expect(screen.getByRole("heading", { name: "The book leaves this to the players" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toMatch(/Nothing the book counts as a refit/);
  });

  it("spells minutes with the hours they come to", () => {
    expect(minutesText(5500)).toBe("5,500 minutes (91 h 40 min)");
    expect(minutesText(45)).toBe("45 minutes (45 min)");
  });
});

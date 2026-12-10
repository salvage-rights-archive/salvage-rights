// The Manual's DropShip sheets (PDF pages 95-97) as ready-made fixed units: the list on the AeroTech home, the sheet page, and the sheet's own figures drawn. No ship
// is saved, edited or built: the edition has no DropShip construction. Fixtures are the data itself; the figures are asserted in data/manual-1987-dropships.test.ts.
import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { MANUAL_1987_DROPSHIPS } from "../../data/manual-1987-dropships";
import DropShipSheetPage from "./DropShipSheetPage";
import ReadyMadeDropShips from "./ReadyMadeDropShips";
import { AERO_DROPSHIP, dropShipHref } from "./routes";

afterEach(cleanup);

const open = (id: string) =>
  render(
    <MemoryRouter initialEntries={[dropShipHref(id)]}>
      <Routes>
        <Route path={AERO_DROPSHIP} element={<DropShipSheetPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe("the ready-made DropShips list", () => {
  it("offers the three of the Manual, each with a link to its sheet", () => {
    render(
      <MemoryRouter>
        <ReadyMadeDropShips editionId="manual-1987" />
      </MemoryRouter>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.textContent).toMatch(/Ready-made DropShips/);
    const links = screen.getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")]);
    expect(links).toEqual([
      ["Open the Leopard sheet", "/battletech/aerotech/dropship?id=leopard"],
      ["Open the Union sheet", "/battletech/aerotech/dropship?id=union"],
      ["Open the Overlord sheet", "/battletech/aerotech/dropship?id=overlord"],
    ]);
    expect(screen.getByText(/Leopard class/).parentElement?.textContent).toMatch(/thrust 4, overthrust 6, structural integrity 7, 80 heat sinks, 13 fire factors, sheet on PDF page 95/);
  });

  it("offers nothing under an edition whose book prints none", () => {
    const { container } = render(
      <MemoryRouter>
        <ReadyMadeDropShips editionId="compendium-1990" />
      </MemoryRouter>,
    );
    expect(container.textContent).toBe("");
  });
});

describe("a DropShip sheet", () => {
  it.each(MANUAL_1987_DROPSHIPS.map((s) => [s.id, s] as const))("%s: draws the header, one box for each integrity point and heat sink, and every armor box the data holds", (_id, ship) => {
    const { container } = open(ship.id);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(`${ship.name} class DropShip record sheet`);
    const svg = container.querySelector("svg[data-form='dropship']");
    expect(svg?.getAttribute("data-ship")).toBe(ship.id);
    expect(svg?.querySelectorAll("[data-si-box]")).toHaveLength(ship.structuralIntegrity);
    expect(svg?.querySelectorAll("[data-heat-box]")).toHaveLength(ship.heatSinks);
    const groups = [...(svg?.querySelectorAll("[data-armor-group]") ?? [])];
    expect(groups).toHaveLength(ship.armor.length);
    for (const g of groups) expect(g.querySelectorAll("rect"), g.getAttribute("data-armor-group") ?? "").toHaveLength(Number(g.getAttribute("data-boxes")));
    const texts = [...(svg?.querySelectorAll("text") ?? [])].map((t) => t.textContent);
    expect(texts).toContain(`${ship.name.toUpperCase()} CLASS DROPSHIP`);
    expect(texts).toContain(`Thrust: ${String(ship.thrust)}`);
    expect(texts).toContain(`Overthrust: ${String(ship.overthrust)}`);
    expect(texts).toContain(`Structural Integrity: ${String(ship.structuralIntegrity)}`);
    expect(texts).toContain(`Total Heat Sinks ${String(ship.heatSinks)}`);
  });

  it("prints each arc's block with its fire factors and weapons as the sheet words them", () => {
    const { container } = open("union");
    const nose = container.querySelector('svg [data-arc="nose"]');
    expect([...(nose?.querySelectorAll("text") ?? [])].map((t) => t.textContent)).toEqual(["Nose Weapons", "Fire Factors: 7", "2 Autocannon/5s", "2 LRM-20 racks", "2 Medium lasers", "1 PPC"]);
    expect(container.querySelectorAll("svg [data-arc]")).toHaveLength(6);
    expect(container.querySelector('svg [data-arc="left-rear"] text')?.textContent).toBe("Left side rear Weapons");
  });

  it("carries the whole sheet as text below, with the armor boxes by area and what the book does not print", () => {
    const { container } = open("leopard");
    const text = container.querySelector(".bt-sheet-text") as HTMLElement;
    expect(within(text).getByText("Not printed on the sheet")).toBeTruthy();
    expect(text.textContent).toMatch(/nose: 100/);
    expect(text.textContent).toMatch(/fuselage: 140/);
    expect(text.textContent).toMatch(/Not named by the sheet's key: 60/);
    expect(within(text).getByRole("table").textContent).toMatch(/Nose5/);
  });

  it("says the ship is not offered, with the way back, for an unknown id", () => {
    open("zeus");
    expect(screen.getByText("That DropShip is not offered by this edition.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to AeroTech" })).toBeTruthy();
  });

  it("is a fixed unit: no edit link and no save", () => {
    open("overlord");
    expect(screen.queryByRole("link", { name: /edit/i })).toBeNull();
    expect(screen.getByRole("button", { name: "Print" })).toBeTruthy();
  });
});

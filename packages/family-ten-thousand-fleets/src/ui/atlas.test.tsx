import {
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { GALAXY_SYSTEMS } from "../data/galaxy";
import AtlasBodyPage from "./AtlasBodyPage";
import AtlasHomePage from "./AtlasHomePage";
import AtlasSystemPage from "./AtlasSystemPage";

afterEach(cleanup);

function Where() {
  const location = useLocation();
  return <p data-testid="where">{`${location.pathname}${location.search}`}</p>;
}

const at = (path: string, page: React.ReactNode) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      {page}
      <Where />
    </MemoryRouter>,
  );

describe("the galaxy map", () => {
  it("draws every system as a button and opens the one that is clicked", () => {
    at("/atlas/home", <AtlasHomePage />);

    expect(
      screen.getByRole("heading", { name: "Ten Thousand Fleets: Atlas" }),
    ).toBeTruthy();
    // One node per system on the plate, each a focusable button with a name of its own.
    const nodes = screen.getAllByTestId("atlas-system");
    expect(nodes).toHaveLength(26);
    // Every node is a named button, not a painted dot.
    expect(
      nodes.filter((node) => (node.getAttribute("aria-label") ?? "").includes("bodies")),
    ).toHaveLength(nodes.length);

    fireEvent.click(screen.getByRole("button", { name: /^Vidako,/ }));
    expect(screen.getByTestId("where").textContent).toMatch(/\/atlas\/system\?id=vidako$/);
  });

  it("marks the systems with a known jump gate and says what the mark means", () => {
    const { container } = at("/atlas/home", <AtlasHomePage />);

    const gates = GALAXY_SYSTEMS.filter((system) => system.gate).length;
    expect(gates).toBeGreaterThan(0);
    expect(container.querySelectorAll(".tkf-star__gate")).toHaveLength(gates);
    expect(screen.getByText(/dashed ring: a system with a known jump gate/)).toBeTruthy();
  });

  it("zooms from the buttons and shows the new scale", () => {
    at("/atlas/home", <AtlasHomePage />);
    expect(screen.getByText(/^100%/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(screen.getByText(/^130%/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Recentre" }));
    expect(screen.getByText(/^100%/)).toBeTruthy();
  });

  it("filters the infodex by polity", () => {
    at("/atlas/home", <AtlasHomePage />);
    // Terra is both a system and a body, so the name matches the entry and its body link.
    expect(screen.getAllByRole("link", { name: "Terra" }).length).toBeGreaterThan(0);

    fireEvent.change(screen.getByLabelText("Polity"), {
      target: { value: "pirate" },
    });

    expect(screen.getByRole("link", { name: "Ranarsalr" })).toBeTruthy();
    expect(screen.queryAllByRole("link", { name: "Terra" })).toHaveLength(0);
  });
});

describe("a system chart", () => {
  it("lists the bodies and opens one", () => {
    at("/atlas/system?id=vidako", <AtlasSystemPage />);

    expect(screen.getByRole("heading", { name: "Vidako" })).toBeTruthy();
    expect(screen.getAllByText(/Pinnacle Station/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Academy world; repairs escorts/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^Pinnacle Station,/ }));
    expect(screen.getByTestId("where").textContent).toMatch(
      /\/atlas\/body\?system=vidako&body=pinnacle$/,
    );
  });

  it("says so when the system is not charted", () => {
    at("/atlas/system?id=astraea", <AtlasSystemPage />);
    expect(screen.getByText(/not on the plate/)).toBeTruthy();
  });
});

describe("a body chart", () => {
  it("shows the body's figures and the sites charted on it", () => {
    at("/atlas/body?system=vidako&body=vidako-iv", <AtlasBodyPage />);

    expect(screen.getByRole("heading", { name: "Vidako IV" })).toBeTruthy();
    // Once on the chart and once in the site list.
    expect(screen.getAllByText("San Teodoro").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Imperial Mech Academy").length).toBeGreaterThan(0);
    expect(screen.getByText(/12° N · 32° W/)).toBeTruthy();
    expect(screen.getByText(/Academy world; repairs escorts/)).toBeTruthy();
  });

  it("says a body has no charted sites rather than inventing them", () => {
    at("/atlas/body?system=terra&body=luna", <AtlasBodyPage />);
    expect(screen.getByText(/No sites charted on this body/)).toBeTruthy();
    expect(screen.getByText("proposal")).toBeTruthy();
  });

  it("says so when the body is not charted", () => {
    at("/atlas/body?system=vidako&body=nowhere", <AtlasBodyPage />);
    expect(screen.getByText(/That body is not charted/)).toBeTruthy();
  });
});

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { warPackById } from "../../table/games/war-pack-data";
import WarPackMap from "./WarPackMap";

describe("the war pack map", () => {
  it("draws a front line only between different owners", () => {
    const pack = warPackById("shatteredfortress");
    const owners: Record<string, string | null> = {};
    for (const region of pack.regions) owners[region.id] = "Federated Suns";
    owners["New Avalon"] = "Draconis Combine";
    owners["Deia"] = "Draconis Combine";
    const { container } = render(
      <WarPackMap pack={pack} owners={owners} legal={[]} selected={null} caption="test" onSelect={() => {}} />,
    );
    const front = container.querySelector('[data-border="New Avalon-Robinson"]');
    expect(front?.getAttribute("data-front")).toBe("yes");
    const internal = container.querySelector('[data-border="Deia-New Avalon"]');
    expect(internal?.getAttribute("data-front")).toBe("no");
  });

  it("puts the units under a world and draws an arrow from the world that attacks", () => {
    const pack = warPackById("reunification");
    const owners: Record<string, string | null> = {};
    for (const region of pack.regions) owners[region.id] = region.owners[pack.startYear] ?? null;
    const { container } = render(
      <WarPackMap
        pack={pack}
        owners={owners}
        legal={["Taurus"]}
        selected="Taurus"
        caption="test"
        onSelect={() => {}}
        units={{ Taurus: 7, Terra: 3 }}
        source="Terra"
      />,
    );
    expect(container.querySelector('[data-units="Taurus"]')?.textContent).toContain("7");
    expect(container.querySelector('[data-units="Canopus"]')).toBeNull();
    expect(container.querySelector('[aria-label="Taurus, Taurian Concordat, 7 units"]')).not.toBeNull();
    expect(container.querySelector('[data-attack="Terra>Taurus"]')).not.toBeNull();
  });

  it("draws no attack arrow at a world that is not a legal target", () => {
    const pack = warPackById("reunification");
    const owners: Record<string, string | null> = {};
    for (const region of pack.regions) owners[region.id] = region.owners[pack.startYear] ?? null;
    const { container } = render(
      <WarPackMap pack={pack} owners={owners} legal={[]} selected="Taurus" caption="test" onSelect={() => {}} source="Terra" />,
    );
    expect(container.querySelector('[data-attack]')).toBeNull();
  });

  it("draws a printed map with no buttons", () => {
    const pack = warPackById("jihad");
    const owners: Record<string, string | null> = {};
    for (const region of pack.regions) owners[region.id] = region.owners[pack.startYear] ?? null;
    const { container } = render(
      <WarPackMap pack={pack} owners={owners} legal={[]} selected={null} caption="test" onSelect={() => {}} readOnly />,
    );
    expect(container.querySelectorAll('[role="button"]')).toHaveLength(0);
    expect(container.querySelector("[aria-label='The Jihad map']")).not.toBeNull();
  });

  it("colours the new sides by their faction", () => {
    const pack = warPackById("jihad");
    const owners: Record<string, string | null> = {};
    for (const region of pack.regions) owners[region.id] = region.owners[pack.startYear] ?? null;
    owners["Terra"] = "word-of-blake";
    owners["Tukayyid"] = "comstar";
    const { container } = render(
      <WarPackMap pack={pack} owners={owners} legal={[]} selected={null} caption="test" onSelect={() => {}} />,
    );
    const circles = [...container.querySelectorAll("circle:not([role='button'])")];
    expect(circles[0]?.getAttribute("fill")).toBe("#e11d48");
    expect(circles[3]?.getAttribute("fill")).toBe("#e5e7eb");
  });
});

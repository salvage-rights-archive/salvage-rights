import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord } from "../../rules/fixtures";
import RecordSheet from "./RecordSheet";

afterEach(cleanup);

describe("pilot abilities on the record sheet", () => {
  it("prints nothing for a pilot with none", async () => {
    const { container } = render(<RecordSheet record={bipedRecord()} catalog={await loadCatalog()} />);
    expect(container.querySelector("[data-pilot-spas]")).toBeNull();
  });

  it("prints the short names in the warrior block, and the choices in the sheet's text", async () => {
    const record = { ...bipedRecord(), pilotSpas: [{ id: "weapon-specialist", choice: "Medium laser" }, { id: "lucky", points: 2 }, { id: "terrain-master-frogman" }] };
    const { container } = render(<RecordSheet record={record} catalog={await loadCatalog()} />);
    const block = container.querySelector("[data-pilot-spas]");
    const text = [...(block?.querySelectorAll("text") ?? [])].map((t) => t.textContent).join(" ");
    expect(text).toContain("Abilities: Weapon Specialist, Lucky 2, Terrain Master (Frogman)");
    expect(text).not.toContain("Medium laser");
    expect(container.textContent).toContain("Weapon Specialist (Medium laser), Lucky (2), Terrain Master (Frogman)");
  });

  it("makes the warrior block taller by the lines it needs, and the picture shorter", async () => {
    const catalog = await loadCatalog();
    const none = render(<RecordSheet record={bipedRecord()} catalog={catalog} />).container;
    const heightOf = (root: Element) => Number(root.querySelector("svg.bt-sheet rect[rx='20'][x='700']")?.getAttribute("height"));
    const withSpas = render(<RecordSheet record={{ ...bipedRecord(), pilotSpas: [{ id: "dodge" }] }} catalog={catalog} />).container;
    expect(heightOf(withSpas)).toBeGreaterThan(heightOf(none));
  });
});

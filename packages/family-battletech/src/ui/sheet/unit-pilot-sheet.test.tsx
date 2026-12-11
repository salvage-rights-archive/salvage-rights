import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { loadCatalog } from "../../rules/catalog";
import { bipedRecord } from "../../rules/fixtures";
import RecordSheet from "./RecordSheet";

afterEach(cleanup);

const pilotTexts = (root: Element) => Object.fromEntries([...root.querySelectorAll("[data-pilot]")].map((t) => [t.getAttribute("data-pilot"), t.textContent]));

describe("a pilot saved with the unit, on the record sheet", () => {
  it("fills the Warrior Data with the name and skills, and leaves it blank for a unit with none", async () => {
    const catalog = await loadCatalog();
    const blank = render(<RecordSheet record={bipedRecord()} catalog={catalog} />).container;
    expect(blank.querySelector("[data-pilot='gunnery']")).toBeNull();
    const filled = render(<RecordSheet record={{ ...bipedRecord(), pilot: { name: "Ann Lee", gunnery: 3, piloting: 4 } }} catalog={catalog} />).container;
    expect(pilotTexts(filled)).toMatchObject({ name: "Ann Lee", gunnery: "3", piloting: "4" });
    expect(filled.textContent).toContain("Ann Lee, Gunnery 3, Piloting 4");
  });

  it("gives way to a pilot handed in by the force page", async () => {
    const catalog = await loadCatalog();
    const forced = render(<RecordSheet record={{ ...bipedRecord(), pilot: { gunnery: 3, piloting: 4 } }} catalog={catalog} pilot={{ name: "Kai", gunnery: 2, piloting: 2, frayed: false, handler: false }} />).container;
    expect(pilotTexts(forced)).toMatchObject({ name: "Kai", gunnery: "2", piloting: "2" });
  });
});

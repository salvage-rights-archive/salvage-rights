import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { battleValueOf } from "../../rules/battle-value";
import { battleValue } from "../../rules/bv";
import { loadCatalog } from "../../rules/catalog";
import { unitCost } from "../../rules/cost";
import { mordelBiped, mount } from "../../rules/fixtures";
import type { MechRecord } from "../../rules/mech";
import { fromMordel } from "../../rules/mordel";
import CalculatorPanel from "./CalculatorPanel";

afterEach(cleanup);

/** The made-up Mordel biped read against the real catalog, so that every item has a row. */
const bipedRecord = async (): Promise<MechRecord> => {
  const result = fromMordel(mordelBiped(), await loadCatalog(), "total-warfare", "2026-01-01T00:00:00Z", () => "calc-1");
  if (!result.ok) throw new Error(result.message);
  return result.record;
};
const panel = async (record: MechRecord) => {
  const catalog = await loadCatalog();
  render(<CalculatorPanel record={record} catalog={catalog} />);
  return { catalog, region: screen.getByRole("region", { name: "BV2 (Battle Value 2) and cost" }) };
};
const grouped = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2 });

describe("The Battle Value and cost panel", () => {
  it("shows the engines' Battle Value and cost with separators, and cites the book", async () => {
    const record = await bipedRecord();
    const { catalog, region } = await panel(record);
    expect(within(region).getByTestId("bv-total").textContent).toBe(grouped(battleValue(record, catalog).total));
    expect(within(region).getByTestId("cost-total").textContent).toBe(`${grouped(unitCost(record, catalog).total)} C-bills`);
    expect(region.textContent).toContain("TechManual (Catalyst Game Labs), p. 285, errata v8.0");
    expect(region.textContent).not.toContain("Incomplete");
  });

  it("works out a record with a shared-weight item, a per-mech item and an item sold by size, and adds up what they weigh", async () => {
    const base = await bipedRecord();
    const catalog = await loadCatalog();
    const items = [
      { ...mount("talons", "talons-clan", "LL", null), techBase: "clan" as const },
      { ...mount("pack", "jump-pack-is", "CT", null), amount: 4.5 },
      { ...mount("shield", "blue-shield-is", "RT", null) },
    ];
    const record = { ...base, year: 3070, mounts: [...base.mounts, ...items] };
    const { region } = await panel(record);
    // Items whose book gives no Battle Value or cost leave a total that says "at least"; what is figured still shows.
    expect(within(region).getByTestId("bv-total").textContent).toContain(grouped(battleValue(record, catalog).total));
    expect(within(region).getByTestId("cost-total").textContent).toContain(grouped(unitCost(record, catalog).total));
    expect(unitCost(record, catalog).total).toBeGreaterThan(unitCost(base, catalog).total);
  });

  it("changes the Battle Value with the pilot's skills and the cost with the OmniMech box", async () => {
    const record = await bipedRecord();
    const user = userEvent.setup();
    const { catalog, region } = await panel(record);
    await user.selectOptions(within(region).getByLabelText("Gunnery"), "2");
    expect(within(region).getByTestId("bv-total").textContent).toBe(grouped(battleValue(record, catalog, { gunnery: 2, piloting: 5 }).total));
    await user.click(within(region).getByRole("checkbox", { name: /OmniMech/ }));
    expect(within(region).getByTestId("cost-total").textContent).toBe(`${grouped(unitCost(record, catalog, { omni: true }).total)} C-bills`);
  });

  it("opens and closes a breakdown with a button that says whether it is open", async () => {
    const user = userEvent.setup();
    const { region } = await panel(await bipedRecord());
    const toggle = within(region).getByRole("button", { name: "Show BV2 breakdown" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await user.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(within(region).getByText("Defensive battle rating")).toBeTruthy();
  });

  it("says plainly that an item with no figure leaves the totals incomplete and lists it", async () => {
    const base = await bipedRecord();
    const odd = { id: "odd", equipmentId: "no-such-item", name: "Frobnicator", techBase: "inner-sphere" as const, location: "CT" as const, slot: null };
    const user = userEvent.setup();
    const { region } = await panel({ ...base, mounts: [...base.mounts, odd] });
    expect(region.textContent).toContain("Incomplete: 1 item has no BV2 figure");
    expect(within(region).getByTestId("bv-total").textContent).toMatch(/^at least /);
    expect(within(region).getByTestId("cost-total").textContent).toMatch(/^at least /);
    await user.click(within(region).getByRole("button", { name: "Show items with no BV2 figure" }));
    expect(within(region).getByText(/Frobnicator: /)).toBeTruthy();
  });

  it("shows both figures and the difference when Mordel gives another Battle Value", async () => {
    const base = await bipedRecord();
    const source = base.source;
    if (!source) throw new Error("no source");
    const record = { ...base, source: { ...source, values: { ...source.values, battleValue: 1 } } };
    const { catalog, region } = await panel(record);
    const ours = battleValue(record, catalog).baseBv;
    expect(region.textContent).toContain(`Mordel gives 1; we work out ${grouped(ours)}`);
    expect(region.textContent).toContain(`a difference of ${grouped(ours - 1)}`);
  });

  it("calls the figure BV2 in the summary for a record whose edition id the tool does not know", async () => {
    const record = { ...(await bipedRecord()), editionId: "no-such-edition" };
    const catalog = await loadCatalog();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const status = within(screen.getByRole("region", { name: /^BV2 \(Battle Value 2\)/ })).getByRole("status");
    await waitFor(() => { expect(status.textContent).toMatch(/^BV2 [\d,]+/); }, { timeout: 3000 });
    expect(status.textContent).not.toContain("Battle Value");
  });
});

describe("The Battle Value under Master Rules, Revised", () => {
  it("is BV1: labelled so, worked by that book, with its breakdown and a cite line naming the book and pp. 152-159", async () => {
    const record = { ...(await bipedRecord()), editionId: "master-rules-revised" };
    const catalog = await loadCatalog();
    const user = userEvent.setup();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const region = screen.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
    expect(within(region).getByTestId("bv-total").textContent).toContain(grouped(battleValueOf(record, catalog).total));
    expect(within(region).getByTestId("bv-total").textContent).not.toContain(grouped(battleValue(record, catalog).total));
    expect(region.textContent).toContain("BV1: BattleTech Master Rules, Revised Edition (FanPro), pp. 152-159.");
    expect(region.textContent).not.toContain("Battle Value v4.1");
    await user.click(within(region).getByRole("button", { name: "Show BV1 breakdown" }));
    expect(within(region).getByText("Tonnage")).toBeTruthy();
    expect(within(region).getByText("Base weapon rating")).toBeTruthy();
    expect(within(region).getByText("Defensive battle rating")).toBeTruthy();
    expect(within(region).queryByText("Gyro")).toBeNull();
  });
  it("keeps the current edition's figure, breakdown and cite line as they were", async () => {
    const record = await bipedRecord();
    const catalog = await loadCatalog();
    const user = userEvent.setup();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const region = screen.getByRole("region", { name: "BV2 (Battle Value 2) and cost" });
    expect(region.textContent).toContain("BV2: TechManual (Catalyst Game Labs), Battle Value v4.1 (replaces pp. 302-314), tables pp. 315-317.");
    await user.click(within(region).getByRole("button", { name: "Show BV2 breakdown" }));
    expect(within(region).getByText("Gyro")).toBeTruthy();
    expect(within(region).queryByText("Tonnage")).toBeTruthy(); // BV2's offensive tonnage row
    expect(within(region).queryByText("Base weapon rating")).toBeNull();
  });
  it("shows no Battle Value for an OmniMech base", async () => {
    const base = await bipedRecord();
    const omni = { chassisId: "x", configurationId: "y", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: [] };
    render(<CalculatorPanel record={{ ...base, editionId: "master-rules-revised", omni }} catalog={await loadCatalog()} />);
    const region = screen.getByRole("region", { name: /and cost/ });
    expect(within(region).queryByTestId("bv-total")).toBeNull();
    expect(region.textContent).toContain("The base has no BV1");
  });
});

describe("The cost cite line under Master Rules, Revised", () => {
  it("names that book and its pages for the cost, where the current books name TechManual", async () => {
    const record = { ...(await bipedRecord()), editionId: "master-rules-revised" };
    const catalog = await loadCatalog();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const region = screen.getByRole("region", { name: /and cost/ });
    expect(region.textContent).toContain("Cost: BattleTech Master Rules, Revised Edition (FanPro), pp. 149-151. ");
    expect(region.textContent).not.toContain("p. 285");
    expect(within(region).getByTestId("cost-total").textContent).toBe(`${grouped(unitCost(record, catalog).total)} C-bills`);
  });
  it("shows the OmniMech conversion cost as its own line, as the book does", async () => {
    const record = { ...(await bipedRecord()), editionId: "master-rules-revised" };
    const user = userEvent.setup();
    const catalog = await loadCatalog();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const region = screen.getByRole("region", { name: /and cost/ });
    await user.click(within(region).getByRole("checkbox", { name: /OmniMech/ }));
    expect(within(region).getByTestId("cost-total").textContent).toBe(`${grouped(unitCost(record, catalog, { omni: true }).total)} C-bills`);
    await user.click(within(region).getByRole("button", { name: /cost breakdown/ }));
    const line = within(region).getAllByRole("listitem").find((item) => item.textContent.includes("OmniMech conversion"));
    expect(line?.textContent).toContain("BattleTech Master Rules, Revised Edition (FanPro), p. 149");
  });
  it("words the OmniMech box as a quarter added before the final multiplier, not as x 1.25, and keeps x 1.25 under a current edition", async () => {
    const record = await bipedRecord();
    const catalog = await loadCatalog();
    const { unmount } = render(<CalculatorPanel record={{ ...record, editionId: "master-rules-revised" }} catalog={catalog} />);
    const box = within(screen.getByRole("region", { name: /and cost/ })).getByRole("checkbox", { name: /OmniMech/ });
    const label = box.closest("label")?.textContent ?? "";
    expect(label).not.toContain("1.25");
    expect(label).toContain("quarter");
    expect(label).toContain("before the final multiplier");
    unmount();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    expect(within(screen.getByRole("region", { name: /and cost/ })).getByRole("checkbox", { name: /OmniMech/ }).closest("label")?.textContent).toContain("x 1.25");
  });
  it("shows the conversion line, the quarter and no checkbox for an OmniMech configuration record", async () => {
    const base = await bipedRecord();
    const omni = { chassisId: "x", configurationId: "y", code: "A", baseHeatSinks: 10, baseMountIds: [] };
    const record = { ...base, editionId: "master-rules-revised", omni };
    const user = userEvent.setup();
    const catalog = await loadCatalog();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const region = screen.getByRole("region", { name: /and cost/ });
    expect(within(region).queryByRole("checkbox", { name: /OmniMech/ })).toBeNull();
    expect(region.textContent).toContain("a quarter of the structural, weapon and equipment cost is added before the final multiplier");
    expect(region.textContent).toContain("p. 149");
    expect(unitCost(record, catalog).conversion).toBeGreaterThan(0);
    expect(within(region).getByTestId("cost-total").textContent).toBe(`${grouped(unitCost(record, catalog).total)} C-bills`);
    await user.click(within(region).getByRole("button", { name: /cost breakdown/ }));
    const line = within(region).getAllByRole("listitem").find((item) => item.textContent.includes("OmniMech conversion"));
    expect(line?.textContent).toContain(grouped(unitCost(record, catalog).conversion));
  });
});

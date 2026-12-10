import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { battleValueOf } from "../../rules/battle-value";
import { battleValue } from "../../rules/bv";
import { loadCatalog } from "../../rules/catalog";
import { unitCost } from "../../rules/cost";
import { bipedRecord as fixtureBiped, mordelBiped, mount } from "../../rules/fixtures";
import { editRecord, setMyomer } from "../../rules/mech";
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

describe("An older edition's item in the panel", () => {
  const lrm = (ammo: string): MechRecord => fixtureBiped({
    editionId: "total-warfare",
    techBase: "clan",
    year: null,
    rulesLevel: "licensed-noncanon",
    mounts: [mount("lrm", "lrm-5-clan", "RT", 0), mount("ammo", ammo, "LT", 0)],
  });
  it("shows the BV1 of the older edition beside the derived BV2, on the record that carries the item", async () => {
    const { catalog, region } = await panel(lrm("ammo-swarm-i-clan"));
    const beside = within(region).getByTestId("bv1-beside").textContent ?? "";
    expect(beside).toMatch(/^BV1 [\d,]+ \(Master Rules, Revised\)$/);
    expect(sheetNumber(beside)).toBeGreaterThan(0);
    expect(within(region).getByTestId("bv-derived").textContent).toContain("Swarm-I LRM Ammo");
    expect(catalog.rowFor("ammo-swarm-i-clan", "total-warfare")?.rulesLevel).toBe("licensed-noncanon");
  });
  it("shows the BV2 alone on a record with no older item", async () => {
    const { region } = await panel(lrm("ammo-lrm-5-clan"));
    expect(within(region).getByTestId("bv-total").textContent).not.toBe("");
    expect(within(region).queryByTestId("bv1-beside")).toBeNull();
    expect(within(region).queryByTestId("bv-derived")).toBeNull();
  });
});

const sheetNumber = (text: string) => Number(/\d[\d,]*/.exec(text)?.[0].replaceAll(",", "") ?? NaN);

describe("A book that prints no price", () => {
  it("says so, and shows no total and no borrowed figure", async () => {
    const record = fixtureBiped({
      editionId: "second-edition",
      techBase: "inner-sphere",
      year: null,
      rulesLevel: "standard",
      mounts: [mount("ml", "medium-laser-is", "RA", 0)],
    });
    render(<CalculatorPanel record={record} catalog={await loadCatalog()} />);
    expect(screen.getByTestId("balance-note").textContent).toBe("The book prints no Battle Value and no price.");
    expect(screen.queryByTestId("cost-total")).toBeNull();
    expect(screen.queryByTestId("cost-borrowed")).toBeNull();
  });
});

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
  it("never compares a mordel.net figure with BV1 or shows it as the unit's own: it is BV2, and is said to be", async () => {
    const base = await bipedRecord();
    const source = base.source;
    if (!source) throw new Error("no source");
    const record = { ...base, editionId: "master-rules-revised", source: { ...source, values: { ...source.values, battleValue: 1 } } };
    const catalog = await loadCatalog();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const region = screen.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
    expect(region.textContent).not.toContain("Mordel gives");
    expect(region.textContent).not.toContain("difference");
    expect(within(region).queryByTestId("bv-printed")).toBeNull();
    expect(within(region).getByTestId("bv-total").textContent).toBe(grouped(battleValueOf(record, catalog).total));
    expect(region.textContent).toContain("mordel.net gives BV2 1, a different system, so it is not compared with the BV1 above.");
  });
  it("shows no Battle Value for an OmniMech base", async () => {
    const base = await bipedRecord();
    const omni = { chassisId: "x", configurationId: "y", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: [] };
    render(<CalculatorPanel record={{ ...base, editionId: "master-rules-revised", omni }} catalog={await loadCatalog()} />);
    const region = screen.getByRole("region", { name: /and cost/ });
    expect(within(region).queryByTestId("bv-total")).toBeNull();
    expect(region.textContent).toContain("The base has no BV1");
  });
  it("gives the OmniMech base note of this book's own page (p. 129), not TechManual's", async () => {
    const base = await bipedRecord();
    const omni = { chassisId: "x", configurationId: "y", code: "Base", isBase: true as const, baseHeatSinks: 10, baseMountIds: [] };
    const { unmount } = render(<CalculatorPanel record={{ ...base, editionId: "master-rules-revised", omni }} catalog={await loadCatalog()} />);
    const note = within(screen.getByRole("region", { name: /and cost/ })).getByText(/^The base has no BV1/).textContent;
    expect(note).toContain("BattleTech Master Rules, Revised Edition (FanPro), p. 129");
    expect(note).not.toContain("TechManual");
    unmount();
    render(<CalculatorPanel record={{ ...base, omni }} catalog={await loadCatalog()} />);
    expect(within(screen.getByRole("region", { name: /and cost/ })).getByText(/^The base has no BV2/).textContent).toContain("TechManual p. 44");
  });
  it("offers the skill table's 0 to 7 under BV1, and 0 to 8 under BV2", async () => {
    const record = await bipedRecord();
    const catalog = await loadCatalog();
    const { unmount } = render(<CalculatorPanel record={{ ...record, editionId: "master-rules-revised" }} catalog={catalog} />);
    const options = (label: string) => within(screen.getByRole("region", { name: /and cost/ })).getByLabelText<HTMLSelectElement>(label).options;
    expect([...options("Gunnery")].map((o) => o.value)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7"]);
    expect([...options("Piloting")].map((o) => o.value)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7"]);
    unmount();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    expect([...options("Gunnery")].map((o) => o.value)).toEqual(["0", "1", "2", "3", "4", "5", "6", "7", "8"]);
  });
  it("hides the triple-strength myomer modifier under BV1, where the myomer is only a movement input, and keeps it under BV2", async () => {
    const catalog = await loadCatalog();
    const record = editRecord(await bipedRecord(), (d) => {
      setMyomer(d, "tsm", catalog);
    });
    const user = userEvent.setup();
    const { unmount } = render(<CalculatorPanel record={{ ...record, editionId: "master-rules-revised" }} catalog={catalog} />);
    await user.click(screen.getByRole("button", { name: "Show BV1 breakdown" }));
    expect(screen.queryByText("Triple-strength myomer")).toBeNull();
    unmount();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    await user.click(screen.getByRole("button", { name: "Show BV2 breakdown" }));
    expect(screen.getByText("Triple-strength myomer")).toBeTruthy();
  });
  it("shows the heat working in the BV1 breakdown: the maximum heat and what makes it, the capacity, X and Y, and a weapon's notes", async () => {
    const catalog = await loadCatalog();
    const record = editRecord({ ...(await bipedRecord()), editionId: "master-rules-revised" }, (d) => {
      for (const n of [1, 2, 3, 4]) d.mounts.push({ id: `hot-${String(n)}`, equipmentId: "large-laser-is", name: "Large Laser", techBase: "inner-sphere", location: n % 2 ? "LA" : "RA", slot: null });
      d.mounts.push({ id: "back", equipmentId: "medium-laser-is", name: "Rear Laser", techBase: "inner-sphere", location: "CT", slot: null, rear: true });
      d.mounts.push({ id: "srm", equipmentId: "srm-4-is", name: "Short Missiles", techBase: "inner-sphere", location: "LT", slot: null });
      d.mounts.push({ id: "art", equipmentId: "artemis-iv-is", name: "Artemis", techBase: "inner-sphere", location: "LT", slot: null, linkedTo: "srm" });
    });
    const bv = battleValueOf(record, catalog);
    const o = bv.offensive;
    expect(o.heatAdjusted).toBeDefined();
    const user = userEvent.setup();
    render(<CalculatorPanel record={record} catalog={catalog} />);
    const region = screen.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
    await user.click(within(region).getByRole("button", { name: "Show BV1 breakdown" }));
    const row = (name: string) => within(region).getByText(name).closest("div")?.querySelector("dd")?.textContent;
    expect(row("Maximum potential heat")).toBe(`${grouped(o.totalWeaponHeat)} weapons + ${grouped(o.movementHeat)} movement = ${grouped(o.totalWeaponHeat + o.movementHeat)}`);
    expect(row("Heat sink capacity")).toBe(grouped(o.heatSinkCapacity ?? NaN));
    expect(row("Heat adjustment X")).toBe(grouped(o.heatAdjusted?.x ?? NaN));
    expect(row("Heat adjustment Y")).toBe(grouped(o.heatAdjusted?.y ?? NaN));
    expect(within(region).getByText("Rear Laser: 23 (half, rear arc)")).toBeTruthy();
    expect(within(region).getByText("Short Missiles: 46.8 (full; Artemis IV: x1.2)")).toBeTruthy();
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
    // The label is the short word, so it is not clipped in the side panel; the explanation is a hint the box is described by.
    expect(box.closest("label")?.textContent).toBe("OmniMech");
    const hint = document.getElementById(box.getAttribute("aria-describedby") ?? "")?.textContent ?? "";
    expect(hint).not.toContain("1.25");
    expect(hint).toContain("quarter");
    expect(hint).toContain("before the final multiplier");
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

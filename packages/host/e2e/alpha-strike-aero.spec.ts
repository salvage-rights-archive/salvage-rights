import type { Page } from "@playwright/test";
import { DEV, expect, expectPage, openTab, test } from "./fixtures";

const ALPHA = "/battletech/alpha-strike";
const AERO = "/battletech/aerotech";

// Two made-up current-edition units, in the app's own unit file format: an aerospace fighter and a spheroid DropShip.
const FIGHTER = {
  schema: 1,
  id: "e2e-fighter",
  editionId: "tw-tm-so",
  name: { chassis: "Probe", model: "PF-1" },
  unitType: "aerospace-fighter",
  techBase: "inner-sphere",
  year: 3067,
  tons: 50,
  thrust: { safe: 6 },
  engine: { type: "standard" },
  fuelTons: 5,
  armor: { type: "standard", tons: 5, points: { NO: 30, LW: 30, RW: 30, AF: 30 } },
  heatSinks: { type: "single", count: 0 },
  mounts: [
    { id: "m0", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" },
    { id: "m1", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "LW" },
    { id: "m2", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "RW" },
  ],
  notes: {},
};
const DROPSHIP = {
  schema: 1,
  id: "e2e-dropship",
  editionId: "tw-tm-so",
  name: { chassis: "Probe", model: "PD-1" },
  unitType: "dropship",
  shape: "spheroid",
  use: "military",
  techBase: "inner-sphere",
  year: 3067,
  tons: 3000,
  thrust: { safe: 4 },
  engine: { type: "standard" },
  si: 20,
  crew: 130,
  fuelTons: 0,
  armor: { type: "standard", tons: 20, points: { NO: 100, LS: 100, RS: 100, AF: 100 } },
  heatSinks: { type: "double", count: 300 },
  mounts: [
    { id: "m0", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "NO" },
    { id: "m1", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "FL" },
    { id: "m2", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "FR" },
    { id: "m3", equipmentId: "medium-laser-is", name: "Medium Laser", arc: "AF" },
  ],
  notes: {},
};

async function importUnit(page: Page, record: typeof FIGHTER | typeof DROPSHIP) {
  await page.goto(`${DEV}${AERO}/home`);
  const input = page.getByLabel("Import a file", { exact: true });
  await expect(input).toBeEnabled();
  const file = { app: "salvage-rights", kind: "aero-unit", version: 1, record };
  await input.setInputFiles({ name: `${record.id}.aero.json`, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(file)) });
  await expect(page.getByRole("link", { name: `Open ${record.name.chassis} ${record.name.model}` })).toBeVisible();
}

test("convert a saved fighter and a saved DropShip to Alpha Strike and open their cards", async ({ page }) => {
  test.setTimeout(120_000);
  await importUnit(page, FIGHTER);
  await importUnit(page, DROPSHIP);

  await page.goto(`${DEV}${ALPHA}/home`);
  const pick = page.getByLabel("Aerospace unit", { exact: true });
  await expectPage(pick.locator("option")).toHaveCount(3);

  // The fighter: thrust 6, armor 4 (120 points over 30), structure from its Structural Integrity.
  await openTab(page, "Import and convert");
  await pick.selectOption({ label: "Probe PF-1" });
  await page.getByRole("button", { name: "Work out the aerospace card" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Point Value" })).toContainText("BOMB2");
  await page.getByRole("button", { name: "Open the aerospace card to review" }).click();
  await expect(page.getByRole("heading", { name: "Card preview" })).toBeVisible();
  const card = page.locator(".as-card");
  await expect(card.getByText("THR", { exact: true })).toBeVisible();
  await expect(card.locator("dd", { hasText: "6a" })).toBeVisible();
  await expect(card.getByText("TH", { exact: true })).toBeVisible();
  await expect(card.getByText("AF", { exact: true })).toBeVisible();
  await expect(card.getByRole("table", { name: "Firing arcs" })).toHaveCount(0);

  // The DropShip: its card has the firing arcs of a spheroid craft.
  await page.goto(`${DEV}${ALPHA}/home`);
  await expectPage(page.getByLabel("Aerospace unit", { exact: true }).locator("option")).toHaveCount(3);
  await openTab(page, "Import and convert");
  await page.getByLabel("Aerospace unit", { exact: true }).selectOption({ label: "Probe PD-1" });
  await page.getByRole("button", { name: "Work out the aerospace card" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Point Value" })).toContainText("VLG");
  await page.getByRole("button", { name: "Open the aerospace card to review" }).click();
  await expect(page.getByRole("heading", { name: "Card preview" })).toBeVisible();
  const arcs = page.getByRole("table", { name: "Firing arcs" });
  await expect(arcs).toBeVisible();
  for (const name of ["Nose", "Left Side", "Right Side", "Aft"]) await expect(arcs.getByRole("rowheader", { name })).toBeVisible();
  await expect(page.locator(".as-card").locator("dd", { hasText: "4p" })).toBeVisible();
});

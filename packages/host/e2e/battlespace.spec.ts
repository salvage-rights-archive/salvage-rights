// BattleSpace's catalog in the browser: the AeroTech home lists its ninety printed designs under BattleSpace (1993), one DropShip is taken into Your
// AeroTech units as OFFICIAL with its Sourcebook page, and its record sheet and editor are opened; the list and the sheet are scanned with axe at 320 px.
import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, openTab, test, showDesign } from "./fixtures";
import type { Locator } from "@playwright/test";

/** The designs a list holds: a chassis entry (ui/fan-tro/chassis-groups.ts) stands for each model in its chooser. */
const designsIn = (rows: Locator) => rows.evaluateAll((items) => items.reduce((n, li) => n + (li.querySelector(":scope > .ft-model select")?.querySelectorAll("option").length ?? 1), 0));

const HOME = `${DEV}/battletech/aerotech/home`;

test("BattleSpace lists its printed designs; a DropShip is added, its sheet and editor opened", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(HOME);
  await expect(page.getByLabel("Import a file")).toBeEnabled();

  const form = page.getByRole("form", { name: "Build a new unit" });
  await openTab(page, "Build a new unit");
  await form.getByLabel("Edition").selectOption("battlespace");
  await openTab(page, "Ready-made");
  const ready = page.locator(".bt-ready");
  await expectPage(ready.getByRole("heading", { level: 3, name: /ready-made units/ })).toBeVisible();
  // The 95 printed designs, Stardate's 7, and the 8 Sampson craft from the Archaeology-TRO: fan work goes to every edition, and
  // BattleSpace has no rules levels to hold it back. Each says which it is.
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }))).toBe(110);
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Fan-made, not OFFICIAL" }))).toBe(8);
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }).filter({ hasNotText: "OFFICIAL" }))).toBe(0);
  await expect.poll(() => designsIn(ready.getByRole("region", { name: "DropShips", includeHidden: true }).getByRole("listitem", { includeHidden: true }))).toBe(24);
  // The magazine designs stand in a section of their own, after the book's.
  await expect(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Cavalier" }).first()).toContainText("OFFICIAL");
  await expect(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Fury, p. 42, OFFICIAL" })).toHaveCount(1);
  await expect(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Lorelei" })).toContainText("OFFICIAL");
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);

  await showDesign(page, "Add Fury");
  await ready.getByRole("button", { name: "Add Fury" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added Fury to your AeroTech units." })).toBeVisible();
  await openTab(page, "My units");
  const group = page.getByRole("group", { name: "BattleSpace (1993)" });
  await expect(group.getByRole("link", { name: "Open Fury" })).toBeVisible();
  await group.getByRole("link", { name: "Record sheet of Fury" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Fury record sheet" })).toBeVisible();
  const sheet = page.getByRole("article", { name: "BattleSpace record sheet of Fury" });
  await expect(sheet.getByRole("group", { name: "Fore armor, 13 boxes" })).toBeVisible();
  await expect(sheet.getByRole("row", { name: /Nose PPC 10 1 1/ })).toBeVisible();
  const sheetAxe = await new AxeBuilder({ page }).analyze();
  expect(sheetAxe.violations).toEqual([]);

  await page.getByRole("link", { name: "Edit" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Fury" })).toBeVisible();
  await expect(page.getByText("Built under: BattleSpace (1993)")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Line 2 heat" })).toHaveValue("10");
});

test("a BattleSpace fighter is built from scratch, saved, its sheet opened and scanned with axe in both themes", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto(HOME);
  await expect(page.getByLabel("Import a file")).toBeEnabled();
  const form = page.getByRole("form", { name: "Build a new unit" });
  await openTab(page, "Build a new unit");
  await form.getByLabel("Name").fill("Test Sabre");
  await form.getByLabel("Edition").selectOption("battlespace");
  await form.getByLabel("Type").selectOption("aerospace-fighter");
  await form.getByRole("button", { name: "Start building" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Test Sabre" })).toBeVisible();
  await expect(page.getByText("Built under: BattleSpace (1993)")).toBeVisible();

  await page.getByRole("textbox", { name: "Mass (tons)" }).fill("25");
  await page.getByRole("textbox", { name: "Safe Thrust" }).fill("11");
  // Maximum Thrust follows Safe Thrust as the AeroTech Overthrust (p. 78): 11 times 1.5, rounded up.
  await expect(page.getByRole("textbox", { name: "Maximum Thrust" })).toHaveValue("17");
  await page.getByRole("textbox", { name: "Fuel (tons)" }).fill("5");
  await expect(page.getByRole("textbox", { name: "Fuel (thrust points)" })).toHaveValue("75");
  await page.getByRole("textbox", { name: "AeroTech armor points (all but the cockpit)" }).fill("80");
  await page.getByRole("button", { name: "Set the Armor Value from these points" }).click();
  await expect(page.getByRole("textbox", { name: "Armor Value" })).toHaveValue("2");
  await page.getByRole("textbox", { name: "Heat sinks" }).fill("10");

  await page.getByRole("button", { name: "Add a bay built from weapons" }).click();
  await page.getByRole("textbox", { name: "Line 1 arc" }).fill("Nose");
  await page.getByLabel("Add a weapon to line 1").selectOption({ label: "Medium Laser (Inner Sphere, p. 69)" });
  await expect(page.getByText(/built from the Master Weapons Table.*heat 3; Short 1/)).toBeVisible();

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Test Sabre record sheet" })).toBeVisible();
  const sheet = page.getByRole("article", { name: "BattleSpace record sheet of Test Sabre" });
  await expect(sheet.getByRole("row", { name: /Nose Laser 3/ })).toBeVisible();
  const path = new URL(page.url()).pathname.replace(/^\/salvage-rights/, "") + new URL(page.url()).search;

  for (const theme of ["Light", "Dark"] as const) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1, name: "Test Sabre record sheet" })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme, the sheet`).toEqual([]);
  }
});

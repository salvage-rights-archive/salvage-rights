// BattleSpace's catalog in the browser: the AeroTech home lists its ninety printed designs under BattleSpace (1993), one DropShip is taken into Your
// AeroTech units as OFFICIAL with its Sourcebook page, and its record sheet and editor are opened; the list and the sheet are scanned with axe at 320 px.
import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, test } from "./fixtures";

const HOME = `${DEV}/battletech/aerotech/home`;

test("BattleSpace lists its printed designs; a DropShip is added, its sheet and editor opened", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(HOME);
  await expect(page.getByLabel("Import a file")).toBeEnabled();

  const form = page.getByRole("form", { name: "Build a new unit" });
  await form.getByLabel("Edition").selectOption("battlespace");
  const ready = page.locator(".bt-ready");
  await expectPage(ready.getByRole("heading", { level: 3, name: /ready-made units/ })).toBeVisible();
  await expect(ready.getByRole("listitem")).toHaveCount(90);
  await expect(ready.getByRole("listitem").filter({ hasNotText: "OFFICIAL" })).toHaveCount(0);
  await expect(ready.getByRole("region", { name: "DropShips" }).getByRole("listitem")).toHaveCount(24);
  await expect(ready.getByRole("listitem").filter({ hasText: "Fury, p. 42, OFFICIAL" })).toBeVisible();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);

  await ready.getByRole("button", { name: "Add Fury" }).click();
  await expect(page.getByRole("status")).toHaveText("Added Fury to your AeroTech units.");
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

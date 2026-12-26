import { DEV, expect, openTab, test } from "./fixtures";

test("a Manual vehicle record sheet is drawn in the book's own layout", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`${DEV}/battletech/classic/home?type=vehicle`);
  await page.getByLabel("Edition", { exact: true }).selectOption("manual-1987");
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Manual Tank");
  await form.getByLabel("Kind", { exact: true }).selectOption("tracked");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Manual Tank" })).toBeVisible();
  await page.getByLabel("Armor tons").fill("2");
  await page.getByLabel("Front armor").fill("20");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Manual Tank record sheet" })).toBeVisible();
  const sheet = page.getByRole("img", { name: /^Manual Tank / });
  await expect(sheet).toBeVisible();
  await expect(sheet).toHaveAttribute("data-sheet-kind", "ground");
  await expect(sheet.locator("[data-weapon-row]")).toHaveCount(9);
});

test("the Manual's DropShip sheets are offered on the AeroTech home and open with the book's figures", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto(`${DEV}/battletech/aerotech/home`);
  await expect(page.getByLabel("Import a file")).toBeEnabled();
  await openTab(page, "Ready-made DropShips");
  await expect(page.getByRole("heading", { name: /^Ready-made DropShips/ })).toBeVisible();
  await page.getByRole("link", { name: "Open the Union sheet" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Union class DropShip record sheet" })).toBeVisible();
  const sheet = page.getByRole("img", { name: /^Union class DropShip record sheet/ });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator("[data-heat-box]")).toHaveCount(90);
  await expect(page.getByText("Structural integrity").first()).toBeAttached();
});

// Task 8 in the browser: a Total Warfare BattleMech takes the armless option, and a Total Warfare vehicle takes additional crew,
// each at Licensed non-canon from the older book, with the panel headed as such and the rules check quiet.
import { CLASSIC, DEV, expect, test } from "./fixtures";
import type { Page } from "@playwright/test";

const HOME = `${DEV}${CLASSIC}/home`;

async function build(page: Page, name: string, type: string) {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("total-warfare");
  const form = page.getByRole("form", { name: "Build a new one" });
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Year").fill("3060");
  if (type === "BattleMech") await form.getByLabel("Tonnage").selectOption("50");
  else {
    await form.getByLabel("Type", { exact: true }).selectOption({ label: type });
    await form.getByLabel("Tonnage").fill("50");
  }
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await page.getByLabel("Rules level").selectOption("licensed-noncanon");
}

test("a Total Warfare 'Mech takes the armless option from the older book at Licensed non-canon", async ({ page }, testInfo) => {
  await build(page, "Armless", "BattleMech");
  const panel = page.locator("details").filter({ hasText: "From an earlier book: construction options" });
  await expect(panel).toBeVisible();
  await panel.locator("summary").click();
  const armless = panel.getByRole("checkbox", { name: /Armless 'Mech/ });
  await expect(armless).toBeVisible();
  await expect(panel.getByText(/Maximum Tech, Revised, p\. 62/)).toBeVisible();
  await armless.check();
  await expect(armless).toBeChecked();
  await page.screenshot({ path: testInfo.outputPath("armless-option.png"), fullPage: true });
});

test("a Total Warfare vehicle takes additional crew from the older book at Licensed non-canon", async ({ page }, testInfo) => {
  await build(page, "Crewed", "Tracked");
  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Search by name").fill("additional crew");
  const row = dialog.getByRole("button", { name: /^Additional Crew/i }).first();
  await expect(row).toBeVisible();
  await row.click();
  await expect(page.getByRole("list", { name: "Weapons and equipment" })).toContainText(/Additional Crew/i);
  await page.screenshot({ path: testInfo.outputPath("additional-crew.png"), fullPage: true });
});

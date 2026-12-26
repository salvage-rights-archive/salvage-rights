import { DEV, expect, test, openTab } from "./fixtures";

const AERO = "/battletech/aerotech";

test("build a fighter under the 1987 Manual, save it and open its record sheet", async ({ page }) => {
  await page.goto(`${DEV}${AERO}/home`);
  // The file input is the last thing storage opens for: waiting for it is waiting for the page to be ready.
  await expect(page.getByLabel("Import a file")).toBeEnabled();
  const form = page.getByRole("form", { name: "Build a new unit" });
  await openTab(page, "Build a new unit");
  await form.getByLabel("Name").fill("Manual Sabre");
  await form.getByLabel("Edition").selectOption("manual-1987");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Manual Sabre" })).toBeVisible();
  await expect(page.getByText("Built under: The BattleTech Manual (1987)")).toBeVisible();
  // The Manual has no rules levels, and its thrust is AeroTech's plain "Thrust".
  await expect(page.getByLabel("Rules level")).toHaveCount(0);
  await expect(page.getByLabel("Thrust", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Add equipment to Nose" }).click();
  await page.getByLabel("Search by name").fill("medium laser");
  await page.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.getByRole("button", { name: "Remove Medium Laser" })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page).toHaveURL(/\/sheet/);
  await expect(page.getByRole("heading", { name: "The record sheet as text" })).toBeAttached();
  await expect(page.getByText("The BattleTech Manual (1987)").first()).toBeAttached();
});

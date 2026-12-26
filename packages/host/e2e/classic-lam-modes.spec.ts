import { CLASSIC, DEV, expect, openTab, test } from "./fixtures";

// A Land-Air 'Mech's three modes under two books: the editor's panel and the second sheet give each mode's figures and name the book they follow.
const HOME = `${DEV}${CLASSIC}/home`;

test("build a Land-Air 'Mech under the Manual: the modes panel and the second sheet give its 30 fuel points and no bombs", async ({ page }) => {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("manual-1987");
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Wasp");
  await form.getByLabel("Configuration").selectOption({ label: "Land-Air 'Mech" });
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wasp");
  const panel = page.getByRole("region", { name: "Land-Air 'Mech modes" });
  await expect(panel.getByText("The rules of The BattleTech Manual: The Rules of Warfare.")).toBeVisible();
  await expect(panel.locator('[data-lam-mode="Fighter"]')).toContainText("Fuel points30");
  await expect(panel.locator('[data-lam-mode="AirMech"]')).not.toContainText("Flank");
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wasp record sheet");
  await expect(page.getByRole("img", { name: "Wasp record sheet" })).toBeVisible();
  const second = page.getByRole("region", { name: "Wasp: Land-Air 'Mech modes" });
  await expect(second.locator('[data-lam-mode="Fighter"]')).toContainText("Bombsnone");
  await expect(second.locator('[data-lam-not-printed]')).toContainText("Bomb bays and bomb ordnance");
  await expect(second.locator('[data-lam-table="Critical Hit Conversion Limitation Table"]')).toContainText("No conversions allowed");
});

test("build a Land-Air 'Mech under the current rules: AirMech Cruise and Flank, Safe and Maximum Thrust, 80 fuel points", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Hawk");
  await form.getByLabel("Rules level").selectOption("experimental");
  await form.getByLabel("Configuration").selectOption({ label: "Land-Air 'Mech" });
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hawk");
  const panel = page.getByRole("region", { name: "Land-Air 'Mech modes" });
  await expect(panel.getByText("The rules of Interstellar Operations: Alternate Eras.")).toBeVisible();
  await expect(panel.locator('[data-lam-mode="AirMech"]')).toContainText("Flank");
  await expect(panel.locator('[data-lam-mode="Fighter"]')).toContainText("Fuel points80");
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("img", { name: "Hawk record sheet" })).toBeVisible();
  const second = page.getByRole("region", { name: "Hawk: Land-Air 'Mech modes" });
  await expect(second.locator('[data-lam-mode="Fighter"]')).toContainText("Safe Thrust");
  await expect(second.locator('[data-lam-mode="Fighter"]')).toContainText("Maximum Thrust");
  await expect(second.locator('[data-lam-table="LAM Critical Hit Table"]')).toContainText("Pilot Killed");
  await expect(second.locator('[data-lam-table="LAM Fighter Hit Location Table"]')).toContainText("Center Torso");
  await expect(second.locator('[data-lam-alpha]')).toContainText("ASCE p. 177");
  await expect(page.locator('svg [data-hits="Avionics"]')).toHaveCount(1);
  await expect(page.locator('svg [data-skills="aerospace"]')).toHaveCount(1);
});

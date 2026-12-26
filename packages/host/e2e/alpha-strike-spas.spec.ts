import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, openTab, saveAsUnit, test } from "./fixtures";

const ALPHA = "/battletech/alpha-strike";

// The pilot abilities (ASCE pp. 92-101, errata v7.02) in the play aids and at the table.
test("pilot abilities change the Target Number in the calculator and show in the table, in both themes without axe violations", async ({ page }) => {
  test.setTimeout(120_000);
  for (const theme of ["Light", "Dark"] as const) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await page.goto(`${DEV}${ALPHA}/aids`);
    await openTab(page, "Pilot abilities");
    await expectPage(page.getByLabel("Attacker: Jumping Jack")).toBeVisible();
    const status = page.getByRole("status").first();
    // Skill 4, moved, Medium range, target TMM 2: Target Number 8.
    await expect(status).toContainText("Target Number 8");
    await page.getByLabel("Attacker movement").selectOption("jump");
    await expect(status).toContainText("Target Number 10");
    await page.getByLabel("Attacker: Jumping Jack").check();
    await expect(status).toContainText("Target Number 9");
    await expect(status).toContainText("Jumping Jack");
    await page.getByLabel("Attacker movement").selectOption("ground");
    await page.getByLabel("Attacker: Sniper").check();
    await expect(status).toContainText("Target Number 7");
    await page.getByLabel("Target: Dodge").check();
    await page.getByLabel("Attack", { exact: true }).selectOption({ index: 1 });
    await expect(status).toContainText("Dodge");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `aids, ${theme}`).toEqual([]);
  }
});

test("a unit with abilities lists them at the table with what they do", async ({ page }) => {
  test.setTimeout(90_000);
  await saveAsUnit(page, DEV, "Archer", 35);
  await page.goto(`${DEV}${ALPHA}/home`);
  await openTab(page, "Forces");
  await page.getByRole("button", { name: "Start a new force" }).click();
  await page.getByLabel("Unit", { exact: true }).selectOption({ label: "Archer (PV 35)" });
  await page.getByRole("button", { name: "Add to force" }).click();
  await page.getByLabel("Add a pilot ability", { exact: false }).first().selectOption("speed-demon");
  await page.getByRole("button", { name: /Add ability for/ }).click();
  await page.getByRole("link", { name: "Play at the table" }).click();
  await expectPage(page.getByRole("heading", { name: "Pilot abilities" })).toBeVisible();
  await expect(page.getByText(/Speed Demon/).first()).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, "table").toEqual([]);
});

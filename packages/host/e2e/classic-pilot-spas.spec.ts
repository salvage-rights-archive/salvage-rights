import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, MECH_NAME, expect, expectPage, importMech, test } from "./fixtures";

// A 'Mech's pilot is given two Campaign Operations special pilot abilities; they print on the record sheet and survive the page being opened again.

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

async function scan(page: Page, theme: string, where: string) {
  await expectPage.poll(() => page.evaluate(() => document.body.className.split(" ").filter((c) => c !== "bt-gothic").join(" ")), { message: `${theme} theme kept on ${where}` }).toBe(theme.toLowerCase());
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, `${theme} theme, ${where}`).toEqual([]);
}

test("give a 'Mech's pilot two special pilot abilities, see them on the sheet, and pass axe in both themes", async ({ page }) => {
  test.setTimeout(150_000);
  await importMech(page, DEV);
  const editor = new URL(page.url());
  const editorPath = `${editor.pathname.replace(/^\/salvage-rights/, "")}${editor.search}`;
  const calc = page.getByRole("region", { name: "BV2 (Battle Value 2) and cost" });
  const panel = calc.getByRole("region", { name: "Pilot abilities" });

  // A Veteran pilot (Gunnery 3, Piloting 4) may have two abilities of up to 4 points.
  await calc.getByLabel("Gunnery").selectOption("3");
  await calc.getByLabel("Piloting").selectOption("4");
  await expect(panel).toContainText("Veteran pilot: up to 2 abilities and 4 points");
  await panel.getByLabel("Add an ability").selectOption({ label: "Dodge (2 points, p. 74)" });
  await panel.getByRole("button", { name: "Add ability" }).click();
  await panel.getByLabel("Add an ability").selectOption({ label: "Weapon Specialist (3 points, p. 82)" });
  await panel.getByRole("button", { name: "Add ability" }).click();
  await expect(panel.getByRole("status")).toHaveText("2 abilities, 5 points");
  // Five points is over the Veteran's four, and Weapon Specialist has no weapon chosen yet: findings, not errors.
  await expect(panel.getByRole("list", { name: "What the rules say of these abilities" })).toContainText("up to 4 points of abilities; this one has 5 points");
  await expect(panel).toContainText("Weapon Specialist needs a choice");
  await panel.getByLabel(/^Weapon Specialist: /).fill("Medium laser");
  await panel.getByRole("button", { name: "Remove Dodge" }).click();
  await panel.getByLabel("Add an ability").selectOption({ label: "Melee Master (2 points, p. 77)" });
  await panel.getByRole("button", { name: "Add ability" }).click();
  await expect(panel.getByRole("status")).toHaveText("2 abilities, 5 points");
  await panel.getByRole("button", { name: "Remove Melee Master" }).click();
  await panel.getByLabel("Add an ability").selectOption({ label: "Hopper (1 point, p. 76)" });
  await panel.getByRole("button", { name: "Add ability" }).click();
  await expect(panel.getByRole("status")).toHaveText("2 abilities, 4 points");
  await expect(panel.getByRole("list", { name: "What the rules say of these abilities" })).toHaveCount(0);

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(MECH_NAME);
  await expect(calc.getByRole("region", { name: "Pilot abilities" })).toContainText("Weapon Specialist");

  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${MECH_NAME} record sheet`);
  const sheet = page.getByRole("img", { name: `${MECH_NAME} record sheet` });
  await expect(sheet.locator("[data-pilot-spas]")).toContainText(/Abilities:\s*Weapon Specialist,\s*Hopper/);
  const sheetPath = `${new URL(page.url()).pathname.replace(/^\/salvage-rights/, "")}${new URL(page.url()).search}`;

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${DEV}${editorPath}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    await scan(page, theme, "the editor with pilot abilities");
    await page.goto(`${DEV}${sheetPath}`);
    await expect(page.getByRole("img", { name: `${MECH_NAME} record sheet` }).locator("[data-pilot-spas]")).toBeVisible();
    await scan(page, theme, "the record sheet with pilot abilities");
  }
});

test("the editor offers each ability its choice and Lucky its points", async ({ page }) => {
  await importMech(page, DEV);
  const calc = page.getByRole("region", { name: "BV2 (Battle Value 2) and cost" });
  const panel = calc.getByRole("region", { name: "Pilot abilities" });
  await calc.getByLabel("Gunnery").selectOption("1");
  await calc.getByLabel("Piloting").selectOption("1");
  await panel.getByLabel("Add an ability").selectOption({ label: "Lucky (1-4 points, p. 77)" });
  await panel.getByRole("button", { name: "Add ability" }).click();
  await panel.getByLabel("Lucky points").selectOption("3");
  await panel.getByLabel("Add an ability").selectOption({ label: "Range Master (2 points, p. 78)" });
  await panel.getByRole("button", { name: "Add ability" }).click();
  await panel.getByLabel(/^Range Master: /).selectOption("Long");
  await expect(panel.getByRole("status")).toHaveText("2 abilities, 5 points");
  // A Heroic pilot may have three abilities and six points: nothing to say.
  await expect(panel.getByRole("list", { name: "What the rules say of these abilities" })).toHaveCount(0);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("img", { name: `${MECH_NAME} record sheet` }).locator("[data-pilot-spas]")).toContainText(/Lucky 3,\s*Range\s*Master/);
});

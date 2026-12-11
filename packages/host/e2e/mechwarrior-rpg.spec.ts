import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, expectPage, test } from "./fixtures";

// The MechWarrior RPG page turns a character into a wargame pilot, shows the book page of each figure, and works in both themes and at phone width.

const PAGE = `${DEV}/battletech/mechwarrior-rpg/pilot`;

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

async function scan(page: Page, theme: string, where: string) {
  await expectPage.poll(() => page.evaluate(() => document.body.className.split(" ").filter((c) => c !== "bt-gothic").join(" ")), { message: `${theme} theme kept on ${where}` }).toBe(theme.toLowerCase());
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Character to pilot");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, `${theme} theme, ${where}`).toEqual([]);
}

test("the character to pilot page shows a figure with its source for each book, and passes axe in both themes", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto(PAGE);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Character to pilot");
  const book = page.getByLabel("Which book is the character from?");
  const options = await book.locator("option").count();
  expect(options).toBe(6);
  for (let i = 0; i < options; i++) {
    await book.selectOption({ index: i });
    const result = page.getByRole("region", { name: "What the wargame uses" });
    await expect(result).toContainText(/Gunnery/);
    await expect(result).toContainText(/Source:/);
  }

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(PAGE);
    await scan(page, theme, "the character to pilot page");
  }
});

test("the character to pilot page fits a 320 px screen and its controls are big enough to touch", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(PAGE);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Character to pilot");
  const wider = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(wider, "no sideways scrolling at 320 px").toBe(false);
  for (const control of await page.locator("main select, main input[type=number], main button").all()) {
    const box = await control.boundingBox();
    if (box) expect(box.height, "touch target height").toBeGreaterThanOrEqual(44);
  }
});

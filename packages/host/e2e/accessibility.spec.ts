import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { SITE, addGame, expect, expectPage, gamesShown, test } from "./fixtures";

const THEMES = ["Light", "Dark"] as const;

async function chooseTheme(page: Page, theme: (typeof THEMES)[number]) {
  await page.goto(`${SITE}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

/** The theme must have come back from storage, or the audit would run against the wrong one. */
async function scan(page: Page, theme: string, where: string) {
  await expectPage.poll(() => page.evaluate(() => document.body.className), { message: `${theme} theme kept on ${where}` }).toBe(theme.toLowerCase());
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, `${theme} theme, ${where}`).toEqual([]);
}

test("no page has axe violations in either theme", async ({ page }) => {
  test.setTimeout(90_000);
  for (const theme of THEMES) {
    await chooseTheme(page, theme);
    for (const path of ["/", "/modules", "/about", "/about/images", "/settings", "/nope"]) {
      await page.goto(`${SITE}${path}`);
      if (path === "/" || path === "/modules") await gamesShown(page);
      await scan(page, theme, path);
    }
  }
});

test("the front page with games on it and the question before a removal have no axe violations in either theme", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "games are added in Chromium");
  test.setTimeout(90_000);
  await addGame(page, SITE, "Yard One");
  for (const theme of THEMES) {
    await chooseTheme(page, theme);
    await page.goto(`${SITE}/`);
    await gamesShown(page);
    await page.getByTestId("dig-dispatches").locator("summary").click();
    await scan(page, theme, "the front page with a game");
    await page.goto(`${SITE}/modules`);
    await page.getByRole("button", { name: "Remove Yard One" }).click();
    await page.getByRole("checkbox", { name: "Delete my saved work too" }).check();
    await scan(page, theme, "the question before a removal");
  }
});

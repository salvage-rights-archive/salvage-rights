import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, putAsTableForce, test } from "./fixtures";

async function expectNoViolations(page: Page, paths: string[]) {
  for (const theme of ["Light", "Dark"]) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    for (const path of paths) {
      await page.goto(`${DEV}${path}`);
      await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
      await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, `${theme} theme, ${path}`).toEqual([]);
    }
  }
}

// One round of an Alpha Strike campaign in the browser: the tile's home, a campaign from a force, its scenario and its recovery, each page
// without axe violations and without a sideways scroll at 320 px.
test("an Alpha Strike campaign runs from its tile to the recovery, clean in both themes and at 320 px", async ({ page }, info) => {
  test.setTimeout(180_000);
  const fits = async (name: string) => {
    await page.screenshot({ path: info.outputPath(`${name}-wide.png`), fullPage: true });
    await page.setViewportSize({ width: 320, height: 700 });
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, name).toBe(widths.client);
    await page.screenshot({ path: info.outputPath(`${name}-320.png`), fullPage: true });
    await page.setViewportSize({ width: 1280, height: 900 });
  };
  const here = () => {
    const url = new URL(page.url());
    return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
  };

  await putAsTableForce(page);
  await page.goto(`${DEV}/battletech/campaign-play/home`);
  await expect(page.getByRole("link", { name: "Open Aces campaigns" })).toHaveAttribute("href", /\/battletech\/aces\/campaigns$/);
  await fits("home");
  await page.getByRole("link", { name: "Open Alpha Strike campaigns" }).click();
  await expect(page.getByRole("button", { name: "Start the campaign" })).toBeVisible();
  await fits("list");
  await page.getByRole("button", { name: "Start the campaign" }).click();
  await page.getByRole("button", { name: "Start the scenario" }).click();
  await expect(page.getByRole("heading", { name: "Scenario 1 is being fought" })).toBeVisible();
  await fits("battle");
  const campaign = here();
  await expectNoViolations(page, ["/battletech/campaign-play/home", "/battletech/campaign-play/alpha-strike", campaign]);

  await page.goto(`${DEV}${campaign}`);
  await page.getByLabel("Days (0.5 to 30)").fill("21");
  await page.getByLabel("It ended the scenario").first().selectOption("destroyed");
  await page.getByLabel(/Your own 2D6 rolls/).fill("12, 12");
  await page.getByRole("button", { name: "End the scenario and roll for crews and salvage" }).click();
  await expect(page.getByRole("heading", { name: "Recovery after scenario 1" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Replacements and training" })).toBeVisible();
  await fits("recovery");
  await expectNoViolations(page, [campaign]);
});

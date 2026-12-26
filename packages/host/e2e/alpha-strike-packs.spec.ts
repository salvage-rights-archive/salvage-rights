import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, expectPage, openTab, test } from "./fixtures";

const PACKS = `${DEV}/battletech/alpha-strike/packs`;

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

test("open a Force Pack, read its cards, add its force and see the formation check, with axe in both themes", async ({ page }, testInfo) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(PACKS);
  await expectPage(page.getByRole("heading", { name: "Alpha Strike Force Packs" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Inner Sphere lances" })).toBeVisible();
  await openTab(page, "Clan Stars");
  await expect(page.getByRole("heading", { name: "Clan Stars" })).toBeVisible();

  await openTab(page, "Inner Sphere lances");
  await page.getByRole("link", { name: "Open Command Lance" }).click();
  await expectPage(page.getByRole("heading", { name: "Command Lance", level: 1 })).toBeVisible();
  await expect(page.getByText("The pack name gives the Command Lance (p. 120).")).toBeVisible();

  // The cards as printed: the Marauder MAD-3R card reads PV 35, and the pack holds eight cards in two sets of four.
  const cards = page.locator("svg.as-cardface");
  await expect(cards).toHaveCount(8);
  await expect(page.getByRole("img", { name: /^Marauder MAD-3R: PV 35 at Skill 4, armor 6, structure 6/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /^Stinger STG-5M: PV 15 at Skill 4, armor 2, structure 2/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Cards, Command Lance, set 1" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Cards, Command Lance, set 2" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("pack-320.png"), fullPage: true });

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${PACKS}?id=is-command`);
    await expectPage(page.getByRole("heading", { name: "Command Lance", level: 1 })).toBeVisible();
    await expect(cards).toHaveCount(8);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme, pack page`).toEqual([]);
  }

  await page.getByRole("button", { name: "Add this pack as a force" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Command Lance is added to your forces." })).toBeVisible();
  await page.getByRole("link", { name: "Open the force" }).click();
  await expectPage(page.getByRole("heading", { name: "Groups and formations" })).toBeVisible();
  await expect(page.getByText("Meets the Command Lance requirements", { exact: false }).first()).toBeVisible();
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${DEV}/battletech/alpha-strike/force?id=pack-is-command`);
    await expectPage(page.getByRole("heading", { name: "Groups and formations" })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme, force page`).toEqual([]);
  }

  // The pack comes back from the list, and a pack that does not meet its formation says why.
  await page.goto(`${PACKS}?id=is-heavy-recon`);
  await expectPage(page.getByRole("heading", { name: "Heavy Recon Lance", level: 1 })).toBeVisible();
  await expect(page.getByText("Set 1 does not meet the Heavy Recon Lance", { exact: false })).toBeVisible();
});

// Level Three of Master Rules, Revised (Maximum Tech, Revised) in a real browser: the level control with the books' names and descriptions, a Level Three 'Mech with an XXL engine, a Thunderbolt and patchwork
// armor, its record sheet, its Battle Value steps, with axe in both themes and no sideways scroll at 320 px.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { CLASSIC, DEV, expect, expectPage, test } from "./fixtures";

const HOME = `${DEV}${CLASSIC}/home`;

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

/** The theme must have come back from storage, or the audit would run against the wrong one. */
async function scan(page: Page, theme: string, where: string) {
  await expectPage.poll(() => page.evaluate(() => document.body.className.split(" ").filter((c) => c !== "bt-gothic").join(" ")), { message: `${theme} theme kept on ${where}` }).toBe(theme.toLowerCase());
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, `${theme} theme, ${where}`).toEqual([]);
}

const noSidewaysScroll = async (page: Page, where: string) => {
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll, `scroll width on ${where}`).toBe(widths.client);
};

test("the level control under the edition names Level Two, Level Three and the levels above, each with its description", async ({ page }) => {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  const level = form.getByLabel("Rules level");
  await expect(level.locator("option")).toHaveText(["Level Two", "Level Three", "Licensed non-canon", "Fan-made", "Unlimited"]);
  await expect(level).toHaveValue("standard");
  await expect(form.getByText("What a tournament plays. BattleTech Master Rules, Revised Edition (FanPro), p. 6.")).toBeVisible();
  await level.selectOption("experimental");
  await expect(form.getByText("Adds the optional rules and equipment, for play beyond the tournament game. Maximum Tech, Revised, p. 6.")).toBeVisible();
  // Nothing the edition and the level do not offer shows: no Introductory, Advanced or Experimental.
  await expect(level.locator("option", { hasText: /^(Introductory|Advanced|Experimental)$/ })).toHaveCount(0);
});

test("build a Level Three 'Mech with an XXL engine, a Thunderbolt and patchwork armor; see its sheet and its Battle Value steps; scan it in both themes and at 320 px", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  await form.getByLabel("Name").fill("Thorn");
  await form.getByLabel("Tonnage").selectOption("60");
  await form.getByLabel("Rules level").selectOption("experimental");
  await form.getByRole("button", { name: "Start building" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Thorn");
  await expect(page.getByLabel("Rules level")).toHaveValue("experimental");

  // The XXL engine is Maximum Tech's, so it shows at Level Three only.
  await expect(page.getByLabel("Engine type").locator("option", { hasText: "XXL" }).first()).toBeAttached();
  await page.getByLabel("Engine type").selectOption("xxl");

  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("status")).toContainText("at Level Three or below");
  await dialog.getByLabel("Search by name").fill("Thunderbolt 10");
  await dialog.getByRole("button", { name: /^Thunderbolt 10/ }).first().click();
  await expect(page.locator(".bt-tray").getByRole("button", { name: "Actions for Thunderbolt 10" })).toBeVisible();
  await page.keyboard.press("Escape");

  // Patchwork armor is a Level Three option here (Maximum Tech p. 75).
  await page.getByText("Patchwork armor", { exact: true }).click();
  await expect(page.getByText(/Maximum Tech, Revised, p\. 75/)).toBeVisible();
  await page.getByLabel("Left Arm armor type").selectOption("ferro-fibrous");

  // At Level Three the findings do not ask for more than the unit is built at.
  const findings = page.getByRole("region", { name: "Rules check" });
  await expect(findings).not.toContainText("needs Level Three");
  const calc = page.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
  await expect(calc.getByTestId("bv-total")).toHaveText(/^\d/);
  await calc.getByRole("button", { name: "Show BV1 breakdown" }).click();
  await expect(calc).toContainText("Thunderbolt");

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const editor = new URL(page.url());
  const editorPath = `${editor.pathname.replace(/^\/salvage-rights/, "")}${editor.search}`;
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thorn record sheet");
  const sheet = page.getByRole("img", { name: "Thorn record sheet" });
  await expect(sheet.locator("text", { hasText: /^Rules level: Level Three$/ })).toHaveCount(1);
  await expect(sheet.locator("text", { hasText: /^BV1:/ })).toBeVisible();

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${DEV}${editorPath}`);
    await scan(page, theme, "the Level Three editor");
  }
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${DEV}${editorPath}`);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  await noSidewaysScroll(page, "the Level Three editor at 320 px");
});

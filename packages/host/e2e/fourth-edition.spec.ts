// Task 8 in the browser: the Fourth Edition box's twenty-four ready-made 'Mechs, on the Classic home under that edition alone. The Commando
// is taken into Your 'Mechs as a design of the edition, OFFICIAL with its sheet named, copied out to the 1998 book and back; the home is
// scanned with axe at 320 px in both themes. Screenshots are Playwright's own, under `test-results`.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { CLASSIC, DEV, expect, expectPage, openTab, test } from "./fixtures";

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

test("the box's ready-made 'Mechs are listed under the Fourth Edition alone; one is taken into Your 'Mechs, copied out and back, and the home is scanned at 320 px in both themes", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.goto(HOME);
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Classic BattleTech");
  // The page opens on Total Warfare and is settled (the empty list is drawn), and the box's sheets are none of that edition's: the list only mounts once the
  // catalog has loaded, so it is the settled form, after a design of the 4th has shown it, that proves it absent here.
  const edition = page.getByLabel("Edition", { exact: true });
  await expectPage(page.getByText("No 'Mechs saved yet.")).toBeVisible();
  await expect(edition).toHaveValue("total-warfare");
  await expect(page.locator(".bt-ready")).toHaveCount(0);

  await edition.selectOption("fourth-edition");
  const ready = page.locator(".bt-ready");
  await openTab(page, "Ready-made");
  await expectPage(ready.getByRole("heading", { level: 3, name: /ready-made 'Mechs/ })).toBeVisible();

  // The twenty-four sheets, each OFFICIAL, grouped under the year its sheet prints (ruling 29) in ascending order.
  // The box's own year sections are taken apart from "More designs for this edition", where the FASA-era BattleTechnology designs follow
  // (canon in the Fourth Edition, so OFFICIAL too).
  const more = ready.getByRole("region", { name: "More designs for this edition" });
  const sheets = ready.locator("section").filter({ hasNot: page.getByRole("heading", { name: "More designs for this edition" }) });
  await expectPage(sheets.getByRole("listitem")).toHaveCount(24);
  await expect(sheets.getByRole("listitem").filter({ hasNotText: "OFFICIAL" })).toHaveCount(0);
  // The count grows with each BattleTechnology tranche, so the list is held to being there and all OFFICIAL, not to a number.
  await expect(more.getByRole("listitem").first()).toBeVisible();
  await expect(more.getByRole("listitem").filter({ hasNotText: "OFFICIAL" })).toHaveCount(0);
  const years = (await sheets.getByRole("heading", { level: 4 }).allTextContents()).map(Number);
  expect(years).toEqual([...years].sort((a, b) => a - b));
  expect(new Set(years).size).toBe(years.length);
  // The Commando's sheet prints 2463, and its row carries the sheet's number and the box's mark.
  const commandoYear = ready.getByRole("region", { name: "2463" });
  await expect(commandoYear.getByRole("listitem")).toContainText("COM-2D Commando, sheet S 2, OFFICIAL");
  await commandoYear.getByRole("button", { name: "Add COM-2D Commando" }).click();

  // Taken, it is a design of this edition in the player's own list, with the sheet's tonnage and the box's mark.
  await expect(page.getByRole("status").filter({ hasText: "Added Commando to your 'Mechs." })).toBeVisible();
  await openTab(page, "Your 'Mechs");
  const mine = page.getByRole("region", { name: "Your 'Mechs" });
  const taken = mine.locator("li").filter({ hasText: "Commando COM-2D" });
  await expect(taken).toHaveCount(1);
  await expect(taken).toContainText("25 tons");
  await expect(taken).toContainText("OFFICIAL");
  await expect(taken).toContainText("Built under BattleTech (Fourth Edition)");

  // Out to the 1998 book: the copy is saved and opens in the editor.
  await taken.getByRole("button", { name: "Copy to another edition: Commando COM-2D" }).click();
  const out = page.getByRole("dialog", { name: "Copy Commando COM-2D to another edition" });
  await expectPage(out).toBeVisible();
  await out.getByLabel("Copy to").selectOption("master-rules-1998");
  await out.getByRole("button", { name: "Make the copy" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toContainText("Commando");
  await page.goto(HOME);
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Classic BattleTech");
  const copy = mine.locator("li").filter({ hasText: "COM-2D (copy)" });
  await expect(copy).toHaveCount(1);
  await expect(copy).toContainText("Built under Master Rules (1998)");

  // And back: the copy of the copy is a design of the Fourth Edition again.
  await copy.getByRole("button", { name: "Copy to another edition: Commando COM-2D (copy)" }).click();
  const back = page.getByRole("dialog", { name: "Copy Commando COM-2D (copy) to another edition" });
  await expectPage(back).toBeVisible();
  await back.getByLabel("Copy to").selectOption("fourth-edition");
  await back.getByRole("button", { name: "Make the copy" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toContainText("Commando");
  await page.goto(HOME);
  const rows = page.getByRole("region", { name: "Your 'Mechs" }).locator("li");
  await expectPage(rows).toHaveCount(3);
  await expect(rows.filter({ hasText: "Built under BattleTech (Fourth Edition)" })).toHaveCount(2);

  // The home with the box's list and the taken designs, at 1280 px and at 320 px, in both themes.
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${HOME}?tab=ready`);
    await expectPage(page.getByRole("heading", { level: 3, name: /ready-made 'Mechs/ })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath(`ready-made-1280-${theme.toLowerCase()}.png`), fullPage: true });
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`${HOME}?tab=ready`);
    await expectPage(page.getByRole("region", { name: "Your 'Mechs", includeHidden: true }).locator("li")).toHaveCount(3);
    await scan(page, theme, "the ready-made list at 320 px");
    await noSidewaysScroll(page, "the Classic home at 320 px");
    await page.screenshot({ path: testInfo.outputPath(`ready-made-320-${theme.toLowerCase()}.png`), fullPage: true });
  }
});

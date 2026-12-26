// Task 8 in the browser: a Total Warfare BattleMech at Licensed non-canon takes the armless option from Maximum Tech, Revised and a Clan
// Swarm-I round; its sheet shows both Battle Values, the derived mark and the older book. A Total Warfare vehicle takes additional crew
// from the same older book. Each is scanned with axe in both themes and at 320 px; screenshots go to renders-pending\master-rules.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { CLASSIC, DEV, expect, expectPage, openTab, test } from "./fixtures";

const HOME = `${DEV}${CLASSIC}/home`;

async function build(page: Page, name: string, type: string, techBase?: "clan") {
  await page.goto(type === "Tracked" ? `${HOME}?type=vehicle` : HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("total-warfare");
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Year").fill("3060");
  if (techBase) await form.getByLabel("Tech base").selectOption(techBase);
  if (type === "BattleMech") await form.getByLabel("Tonnage").selectOption("50");
  else {
    await form.getByLabel("Kind", { exact: true }).selectOption({ label: type });
    await form.getByLabel("Tonnage").fill("50");
  }
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await page.getByLabel("Rules level").selectOption("licensed-noncanon");
}

/** Adds one item from the catalog's dialog, named by its search text and the start of its row's accessible name. */
async function add(page: Page, search: string, row: RegExp) {
  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Search by name").fill(search);
  await dialog.getByRole("button", { name: row }).first().click();
  await expect(dialog).toBeHidden();
}

/** Places an unplaced item in a named slot. */
async function place(page: Page, name: string, at: string) {
  await page.getByRole("button", { name: `Actions for ${name}`, exact: true }).first().click();
  await page.getByRole("button", { name: `Place ${name}`, exact: true }).click();
  await page.getByRole("button", { name: `Place ${name} in ${at}`, exact: true }).click();
}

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

test("a Total Warfare 'Mech takes the armless option and a Clan Swarm-I round; see both Battle Values, the derived mark and the older book; scan it in both themes and at 320 px", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await build(page, "Armless", "BattleMech", "clan");

  // The engine holds eight of the ten heat sinks; the other two are placed, as a finished record has them.
  await place(page, "Heat Sink", "Left Leg slot 6");
  await place(page, "Heat Sink", "Right Leg slot 6");

  // A Clan LRM launcher and the Swarm-I round Maximum Tech prints, at Licensed non-canon.
  await add(page, "LRM 5", /^LRM 5 Clan/);
  await place(page, "LRM 5", "Left Torso slot 1");
  await add(page, "Swarm-I", /^Swarm-I LRM Ammo Clan/);
  await place(page, "Swarm-I LRM Ammo", "Left Torso slot 2");

  const panel = page.locator("details").filter({ hasText: "From an earlier book: construction options" });
  await expect(panel).toBeVisible();
  await panel.locator("summary").click();
  const armless = panel.getByRole("checkbox", { name: /Armless 'Mech/ });
  await expect(armless).toBeVisible();
  await expect(panel.getByText(/Maximum Tech, Revised, p\. 62/)).toBeVisible();
  await armless.check();
  await expect(armless).toBeChecked();

  // The option brings no error at its own level, and the arm armor went with the arms.
  const findings = page.getByRole("region", { name: "Rules check" });
  await expect(findings.locator(".bt-findings__summary")).toContainText("0 errors");
  await expect(findings.getByRole("heading", { name: "Errors" })).toHaveCount(0);
  await expect(page.getByLabel("LA, Left Arm armor")).toHaveCount(0);
  await expect(page.getByLabel("RA, Right Arm armor")).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Left Arm actuators" })).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Right Arm actuators" })).toHaveCount(0);

  // The panel shows the older book's BV1 beside the derived BV2.
  const calc = page.getByRole("region", { name: "BV2 (Battle Value 2) and cost" });
  await expect(calc.getByTestId("bv-derived")).toContainText("Swarm-I LRM Ammo");
  // The older book dates nothing, so the copy leaves the year off and the older figure is a minimum for this record.
  await expect(calc.getByTestId("bv1-beside")).toHaveText(/^BV1 (at least )?[\d,]+ \(Master Rules, Revised\)$/);

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const editor = new URL(page.url());
  const editorPath = `${editor.pathname.replace(/^\/salvage-rights/, "")}${editor.search}`;
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Armless record sheet");
  const sheet = page.getByRole("img", { name: "Armless record sheet" });
  await expect(sheet.locator("text", { hasText: /derived: Swarm-I LRM Ammo/ })).toBeVisible();
  await expect(sheet.locator("text", { hasText: /^BV1 (at least )?[\d,]+ \(Master Rules, Revised\)$/ })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("armless-sheet-1280-light.png"), fullPage: true });
  const sheetUrl = new URL(page.url());
  const sheetPath = `${sheetUrl.pathname.replace(/^\/salvage-rights/, "")}${sheetUrl.search}`;

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [editorPath, sheetPath]) {
      await page.goto(`${DEV}${path}`);
      await scan(page, theme, `the apocryphal 'Mech at ${path}`);
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${DEV}${editorPath}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Armless");
    await page.screenshot({ path: testInfo.outputPath(`armless-editor-1280-${theme.toLowerCase()}.png`), fullPage: true });
  }

  await chooseTheme(page, "Light");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${DEV}${editorPath}`);
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Armless");
  await noSidewaysScroll(page, "the apocryphal 'Mech at 320 px");
  await page.screenshot({ path: testInfo.outputPath("armless-editor-320-light.png"), fullPage: true });
});

test("a Total Warfare vehicle takes additional crew from the older book at Licensed non-canon", async ({ page }, testInfo) => {
  await build(page, "Crewed", "Tracked");
  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Search by name").fill("additional crew");
  const row = dialog.getByRole("button", { name: /^Additional Crew/i }).first();
  await expect(row).toBeVisible();
  await row.click();
  await expect(page.getByRole("list", { name: "Weapons and equipment" })).toContainText(/Additional Crew/i);
  await page.screenshot({ path: testInfo.outputPath("additional-crew.png"), fullPage: true });
});

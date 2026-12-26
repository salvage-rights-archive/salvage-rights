// Master Rules (1998) on screen: the new-unit form offers it and its four levels, a 'Mech, a tank, a foot rifle platoon and an Elemental Point
// are built under it and show the book's own pages, a 'Mech is copied to Revised and back, and the screens pass axe in both themes and do not
// scroll sideways at 320 px (plan 1998, task 13). Screenshots go to renders-pending\master-rules.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { CLASSIC, DEV, expect, expectPage, openTab, test } from "./fixtures";

const HOME = `${DEV}${CLASSIC}/home`;
const EDITION = "master-rules-1998";
const NAME = "Master Rules (1998)";

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

/** The theme must have come back from storage, or the audit would run against the wrong one (read with evaluate: see accessibility.spec.ts). */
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

/** Picks the edition on the Classic home and hands back the new-unit form. */
async function pickEdition(page: Page, kind = "") {
  await page.goto(kind === "" ? HOME : `${HOME}?type=${kind}`);
  await page.getByLabel("Edition", { exact: true }).selectOption(EDITION);
  return page.getByRole("form", { name: "Build a new one" });
}

/** Starts a unit of the type under the edition and returns the editor's path. */
async function start(page: Page, name: string, type: string, fill: (form: ReturnType<Page["getByRole"]>) => Promise<void> = async () => undefined): Promise<string> {
  const kind = { Tracked: "vehicle", "Conventional infantry": "infantry", "Battle armor": "battle-armor" }[type] ?? "";
  const form = await pickEdition(page, kind);
  await openTab(page, "New");
  await form.getByLabel("Name").fill(name);
  if (kind === "vehicle") await form.getByLabel("Kind", { exact: true }).selectOption({ label: type });
  else if (kind === "") await form.getByLabel("Type", { exact: true }).selectOption({ label: type });
  await fill(form);
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const url = new URL(page.url());
  return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
}

/** The edition's own levels, in its own words: the book's Level Two, Maximum Tech (1999)'s Level Three, and the three our walk reaches. */
async function expectLevels(page: Page) {
  await expect(page.getByLabel("Rules level").locator("option")).toHaveText(["Level Two", "Level Three", "Licensed non-canon", "Fan-made", "Unlimited"]);
}

test("build a 'Mech under Master Rules (1998), see its pages and levels, and copy it to Revised and back", async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  const form = await pickEdition(page);
  // Both older editions are offered by name in the Edition selector, Revised beside 1998.
  await expect(page.getByLabel("Edition", { exact: true }).locator("option")).toContainText(["Master Rules, Revised", NAME]);
  await openTab(page, "New");
  await expect(form.getByLabel("Type", { exact: true }).locator("option")).toContainText(["BattleMech"]);
  for (const label of ["Year", "Era"]) await expect(form.getByLabel(label)).toHaveCount(0);
  // Nothing is built before the edition is picked: the form's own level control is the edition's.
  await expectLevels(page);

  await form.getByLabel("Name").fill("Wyvern Walker");
  await form.getByLabel("Tonnage").selectOption("45");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Wyvern Walker" })).toBeVisible();
  await expect(page.getByText(`Built under: ${NAME}`)).toBeVisible();
  await expectLevels(page);
  for (const label of ["Year", "Era"]) await expect(page.getByLabel(label)).toHaveCount(0);

  // The equipment picker offers the book's rows, and the calculator cites the 1998 book.
  await page.getByRole("button", { name: "Add equipment" }).click();
  const picker = page.getByRole("dialog");
  await picker.getByLabel("Search by name").fill("medium laser");
  await picker.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.locator(".bt-tray").getByRole("button", { name: "Actions for Medium Laser" })).toBeVisible();
  const calc = page.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
  await expect(calc).toContainText("Cost: BattleTech Master Rules");
  await expect(calc.getByTestId("bv-total")).toHaveText(/^\d/);
  await page.screenshot({ path: testInfo.outputPath("1998-mech-editor-1280.png"), fullPage: true });

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Record sheet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy to another edition" })).toBeEnabled();

  // To Revised and back: the copy under each shows that edition, and comes back at Level Two.
  await page.getByRole("button", { name: "Copy to another edition" }).click();
  const dialog = page.getByRole("dialog", { name: /^Copy Wyvern Walker to another edition$/ });
  await expect(dialog.getByLabel("Copy to").locator("option")).toContainText(["Master Rules, Revised"]);
  await dialog.getByLabel("Copy to").selectOption("master-rules-revised");
  await dialog.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wyvern Walker (copy)");
  await expect(page.getByText("Built under: Master Rules, Revised")).toBeVisible();
  await expect(page.getByLabel("Rules level")).toHaveValue("standard");
  await page.getByRole("button", { name: "Copy to another edition" }).click();
  const back = page.getByRole("dialog", { name: /^Copy Wyvern Walker \(copy\) to another edition$/ });
  await back.getByLabel("Copy to").selectOption(EDITION);
  await back.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Wyvern Walker (copy) (copy)");
  await expect(page.getByText(`Built under: ${NAME}`)).toBeVisible();
  await expect(page.getByLabel("Rules level")).toHaveValue("standard");
  await page.screenshot({ path: testInfo.outputPath("1998-mech-copied-back-1280.png"), fullPage: true });
});

test("build a tank, a foot rifle platoon and an Elemental Point under the edition, each with the book's own figures", async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  // A vehicle's tonnage is typed, where a 'Mech's is picked from the ladder.
  await start(page, "1998 Tank", "Tracked", async (form) => {
    await form.getByLabel("Tonnage").fill("40");
  });
  await expect(page.getByText(`Built under: ${NAME}`)).toBeVisible();
  await expectLevels(page);
  await page.screenshot({ path: testInfo.outputPath("1998-tank-editor-1280.png"), fullPage: true });

  await start(page, "1998 Rifles", "Conventional infantry", async (form) => {
    await form.getByLabel("Platoon type").selectOption({ label: "Foot platoon, rifles" });
  });
  // The platoon editor names the edition through the book's own figures rather than a "Built under" line.
  await expect(page.getByLabel("Platoon type")).toHaveValue("foot-rifle");
  const platoon = page.getByRole("region", { name: "Platoon figures" });
  // The book's foot rifle platoon as the 1998 printing gives it: 600,000 C-bills on p. 137 and 23 Battle Value on p. 142.
  await expect(platoon).toContainText("Cost 600,000 C-bills (p. 137)");
  await expect(platoon).toContainText("BV1 23 (p. 142)");
  // A Clan platoon's unscaled figure is the 1998 book's rule, on its own p. 143 (Revised's p. 156 is not its page).
  await page.getByLabel("Tech base").selectOption({ label: "Clan" });
  await expect(platoon).toContainText("our reading of p. 143");
  await expect(platoon).not.toContainText("p. 156");
  await page.screenshot({ path: testInfo.outputPath("1998-platoon-editor-1280.png"), fullPage: true });

  await start(page, "1998 Point", "Battle armor", async (form) => {
    await form.getByLabel("Tech base").selectOption({ label: "Clan" });
    await form.getByLabel("Suit", { exact: true }).selectOption({ label: "Elemental" });
  });
  await expect(page.getByRole("combobox", { name: "Suit", exact: true })).toHaveValue("elemental");
  await expect(page.getByRole("button", { name: /Choose a weapon set for the Elemental/ })).toBeVisible();
  await page.getByLabel("Weapon set").selectOption({ label: "Small laser" });
  const suit = page.getByRole("region", { name: "Suit figures" });
  await expect(suit).toContainText("3,500,000 C-bills");
  await page.screenshot({ path: testInfo.outputPath("1998-elemental-editor-1280.png"), fullPage: true });
});

test("build a Level Three 'Mech with the 1999 book's targeting computer, unpriced on its price list", async ({ page }) => {
  test.setTimeout(180_000);
  const form = await pickEdition(page);
  await openTab(page, "New");
  await form.getByLabel("Name").fill("1998 Computer");
  await form.getByLabel("Tonnage").selectOption("50");
  // Maximum Tech (1999) is the edition's Level Three book, in the 1998 screen's own level list.
  await form.getByLabel("Rules level").selectOption("experimental");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "1998 Computer" })).toBeVisible();
  await expect(page.getByLabel("Rules level")).toHaveValue("experimental");

  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Search by name").fill("Medium Laser");
  await dialog.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.locator(".bt-tray").getByRole("button", { name: "Actions for Medium Laser" })).toBeVisible();
  // The picker closes once an item is added; the computer is a second visit. It is Level Three's, so it is on offer at the level chosen.
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Add equipment" }).click();
  await dialog.getByLabel("Search by name").fill("Targeting Computer");
  await dialog.getByRole("button", { name: /^Targeting Computer/ }).first().click();
  await expect(page.locator(".bt-tray").getByRole("button", { name: "Actions for Targeting Computer" })).toBeVisible();
  await page.keyboard.press("Escape");

  // The cost is the 1998 book's elsewhere; the computer is the one thing that book prices nothing of, on the 1999 list.
  const calc = page.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
  await expect(calc).toContainText("Incomplete: 1 item has no price");
  await calc.getByText("items with no price").click();
  await expect(calc).toContainText("Maximum Tech, p. 87");
  const findings = page.getByRole("region", { name: "Rules check" });
  await expect(findings).not.toContainText("Revised");
});

test("the edition's home, editor and sheet have no axe violations in either theme and do not scroll sideways at 320 px", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const editorPath = await start(page, "1998 Scan", "BattleMech", async (form) => {
    await form.getByLabel("Tonnage").selectOption("45");
  });
  // Save waits for a design with something in it: one item, as the Revised scan does.
  await page.getByRole("button", { name: "Add equipment" }).click();
  const picker = page.getByRole("dialog");
  await picker.getByLabel("Search by name").fill("medium laser");
  await picker.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.locator(".bt-tray").getByRole("button", { name: "Actions for Medium Laser" })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("1998 Scan record sheet");
  const sheetUrl = new URL(page.url());
  const sheetPath = `${sheetUrl.pathname.replace(/^\/salvage-rights/, "")}${sheetUrl.search}`;
  // HOME carries the origin already; the scan list takes paths, as the editor and sheet paths are.
  await scanEverywhere(page, testInfo, "mech", [`${CLASSIC}/home`, editorPath, sheetPath]);
});

/** Scans each path with axe in both themes at 1280 px and again at 320 px, where it must also not scroll sideways (plan 1998, task 13). */
async function scanEverywhere(page: Page, testInfo: { outputPath: (name: string) => string }, label: string, paths: readonly string[]) {
  for (const width of [1280, 320] as const) {
    await page.setViewportSize({ width, height: width === 320 ? 700 : 900 });
    for (const theme of ["Light", "Dark"] as const) {
      await chooseTheme(page, theme);
      for (const path of paths) {
        await page.goto(`${DEV}${path}`);
        await scan(page, theme, `${path} at ${String(width)} px`);
        if (width === 320) await noSidewaysScroll(page, path);
      }
      await page.screenshot({ path: testInfo.outputPath(`1998-${label}-${String(width)}-${theme.toLowerCase()}.png`), fullPage: true });
    }
  }
  await page.setViewportSize({ width: 1280, height: 900 });
}

test("the edition's tank, platoon and battle armor screens and their sheets have no axe violations in either theme, at 1280 and at 320 px", async ({ page }, testInfo) => {
  test.setTimeout(300_000);
  const tankEditor = await start(page, "1998 Scan Tank", "Tracked", async (form) => {
    await form.getByLabel("Tonnage").fill("40");
  });
  await page.getByLabel("Armor tons").fill("5");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const tankSheet = tankEditor.replace("vehicle-editor", "vehicle-sheet");

  const platoonEditor = await start(page, "1998 Scan Rifles", "Conventional infantry", async (form) => {
    await form.getByLabel("Platoon type").selectOption({ label: "Foot platoon, rifles" });
  });
  const pid = new URL(page.url()).searchParams.get("id") ?? "";

  const suitEditor = await start(page, "1998 Scan Point", "Battle armor", async (form) => {
    await form.getByLabel("Tech base").selectOption({ label: "Clan" });
    await form.getByLabel("Suit", { exact: true }).selectOption({ label: "Elemental" });
  });
  await page.getByLabel("Weapon set").selectOption({ label: "Small laser" });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const bid = new URL(page.url()).searchParams.get("id") ?? "";

  await scanEverywhere(page, testInfo, "units", [
    tankEditor,
    tankSheet,
    platoonEditor,
    `${CLASSIC}/infantry-sheet?id=${encodeURIComponent(pid)}`,
    suitEditor,
    `${CLASSIC}/battlearmor-sheet?id=${encodeURIComponent(bid)}`,
  ]);
});

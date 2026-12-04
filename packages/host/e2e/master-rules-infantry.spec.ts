// Infantry and battle armor under BattleTech Master Rules, Revised Edition (FanPro 35000) in a real browser: the new-unit form, the editors, the record sheets and the copy to another edition and back,
// each with axe in both themes and no sideways scroll at 320 px.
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

async function pickEdition(page: Page) {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  return page.getByRole("form", { name: "Build a new one" });
}

/** Starts a platoon under the edition; returns the editor's path. */
async function startPlatoon(page: Page, name: string, type: string, techBase = "Inner Sphere"): Promise<string> {
  const form = await pickEdition(page);
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Type", { exact: true }).selectOption({ label: "Conventional infantry" });
  await form.getByLabel("Tech base").selectOption({ label: techBase });
  await form.getByLabel("Platoon type").selectOption({ label: type });
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const url = new URL(page.url());
  return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
}

/** Starts a suit unit under the edition; returns the editor's path. */
async function startSuit(page: Page, name: string, suit: string, techBase: string): Promise<string> {
  const form = await pickEdition(page);
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Type", { exact: true }).selectOption({ label: "Battle armor" });
  await form.getByLabel("Tech base").selectOption({ label: techBase });
  await form.getByLabel("Suit", { exact: true }).selectOption({ label: suit });
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const url = new URL(page.url());
  return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
}

test("build a platoon of the book's types, see its figures with their pages, and open its sheet", async ({ page }) => {
  test.setTimeout(120_000);
  await startPlatoon(page, "Relay Jumpers", "Jump platoon, portable lasers", "Clan");
  await expect(page.getByLabel("Platoon type")).toHaveValue("jump-laser");
  for (const label of ["Squads", "Troopers a squad", "Secondary weapon", "Armor kit", "Year", "Era"]) await expect(page.getByLabel(label)).toHaveCount(0);
  // The edition has rules levels of its own (Level Two and Level Three), so the editor shows the control: it is no construction field.
  await expect(page.getByLabel("Rules level")).toHaveValue("standard");
  const figures = page.getByRole("region", { name: "Platoon figures" });
  await expect(figures).toContainText("25 troopers (Clan platoon, p. 61)");
  await expect(figures).toContainText("Damage 13 at full strength (p. 62)");
  await expect(figures).toContainText("Cost 2,400,000 C-bills (p. 150)");
  await expect(figures).toContainText("BV1 41 (p. 155)");
  await page.getByLabel("Trained against 'Mechs").check();
  await expect(figures).toContainText("Cost 12,000,000 C-bills (p. 150)");
  await expect(figures).toContainText("BV1 71 (p. 155)");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay Jumpers record sheet");
  await expect(page.getByRole("img", { name: /Record sheet of Relay Jumpers/ })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "25 troopers; movement 2 Jump / 1 Ground" })).toBeVisible();
});

test("build a suit unit, choose its weapon set, and open its sheet", async ({ page }) => {
  test.setTimeout(120_000);
  await startSuit(page, "Relay Point", "Elemental", "Clan");
  await expect(page.getByRole("combobox", { name: "Suit", exact: true })).toHaveValue("elemental");
  await expect(page.getByRole("button", { name: /Choose a weapon set for the Elemental/ })).toBeVisible();
  await page.getByLabel("Weapon set").selectOption({ label: "Small laser" });
  const figures = page.getByRole("region", { name: "Suit figures" });
  await expect(figures).toContainText("Armor 10 points, plus 1 for the trooper (p. 63)");
  await expect(figures).toContainText("Cost 3,500,000 C-bills (p. 150)");
  await expect(figures).toContainText("BV1 279 (p. 155)");
  await page.getByLabel("Troopers", { exact: true }).fill("3");
  await expect(figures).toContainText("BV1 167 (p. 155)");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay Point record sheet");
  await expect(page.getByRole("img", { name: /Record sheet of Relay Point/ })).toBeVisible();
});

test("the Notes panel follows the Identity panel in both editors at 1280 px, with no gap left by the taller panel beside it", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const start of [() => startPlatoon(page, "Gap Platoon", "Jump platoon, portable lasers", "Clan"), () => startSuit(page, "Gap Suit", "Elemental", "Clan")]) {
    await start();
    const identity = await page.getByRole("heading", { level: 2, name: "Identity" }).locator("xpath=ancestor::section[1]").boundingBox();
    const notes = await page.getByRole("heading", { level: 2, name: "Notes", exact: true }).locator("xpath=ancestor::section[1]").boundingBox();
    expect(identity).not.toBeNull();
    expect(notes).not.toBeNull();
    // The panels are in one column, the notes directly under the identity, a space of at most 32 px between them (the grid gap).
    expect(Math.abs((notes?.x ?? 0) - (identity?.x ?? 99))).toBeLessThan(2);
    expect((notes?.y ?? 0) - ((identity?.y ?? 0) + (identity?.height ?? 0))).toBeLessThanOrEqual(32);
    expect((notes?.y ?? 0) - ((identity?.y ?? 0) + (identity?.height ?? 0))).toBeGreaterThanOrEqual(0);
  }
});

test("copy a platoon and a suit unit to Total Warfare and back", async ({ page }) => {
  test.setTimeout(180_000);
  await startPlatoon(page, "Copy Rifles", "Foot platoon, rifles");
  await page.getByRole("button", { name: "Copy to another edition" }).click();
  const dialog = page.getByRole("dialog", { name: /^Copy Copy Rifles to another edition$/ });
  await expect(dialog.getByLabel("Copy to")).toBeFocused();
  await dialog.getByLabel("Copy to").selectOption("total-warfare");
  await expect(dialog.getByRole("list", { name: "What Total Warfare / TechManual does not have" })).toContainText("Rifle");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, "the infantry copy dialog").toEqual([]);
  await dialog.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Copy Rifles (copy)");
  await expect(page.getByLabel("Squads")).toBeVisible();
  await expect(page.getByText("Copy notes")).toBeVisible();
  await page.getByRole("button", { name: "Copy to another edition" }).click();
  const back = page.getByRole("dialog");
  await back.getByLabel("Copy to").selectOption("master-rules-revised");
  await expect(back.getByRole("list")).toContainText("Platoon construction");
  await back.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Copy Rifles (copy) (copy)");
  await expect(page.getByLabel("Platoon type")).toBeVisible();
  await expect(page.getByRole("button", { name: /Choose a platoon type/ })).toBeVisible();

  await startSuit(page, "Copy Kage", "Kage", "Inner Sphere");
  await page.getByLabel("Weapon set").selectOption({ label: "Compact TAG" });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("button", { name: "Copy to another edition" }).click();
  const suit = page.getByRole("dialog");
  await suit.getByLabel("Copy to").selectOption("total-warfare");
  await expect(suit.getByRole("list")).toContainText("4 jump MP");
  await suit.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Copy Kage (copy)");
  await expect(page.getByLabel("Weight class")).toHaveValue("light");
});

test("the infantry and battle armor screens under the edition have no axe violations in either theme and do not scroll sideways at 320 px", async ({ page }) => {
  test.setTimeout(300_000);
  const platoonEditor = await startPlatoon(page, "Scan Platoon", "Motorized platoon, flamers");
  const pid = new URL(page.url()).searchParams.get("id") ?? "";
  const suitEditor = await startSuit(page, "Scan Suit", "Fenrir", "Inner Sphere");
  await page.getByLabel("Weapon set").selectOption({ label: "Three small lasers" });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const bid = new URL(page.url()).searchParams.get("id") ?? "";
  const pages = [HOME.replace(DEV, ""), platoonEditor, `${CLASSIC}/infantry-sheet?id=${encodeURIComponent(pid)}`, suitEditor, `${CLASSIC}/battlearmor-sheet?id=${encodeURIComponent(bid)}`];
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of pages) {
      await page.goto(`${DEV}${path}`);
      await scan(page, theme, path);
    }
    await page.goto(`${DEV}${platoonEditor}`);
    await page.getByRole("button", { name: "Copy to another edition" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scan(page, theme, "the infantry copy dialog");
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of pages) {
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    await noSidewaysScroll(page, path);
  }
});

/** The gaps in pixels between each figure line from the Battle Value line on (the note lines) and the line above it, in a figures panel. */
async function noteGaps(page: Page, panel: string): Promise<number[]> {
  await expectPage(page.getByRole("region", { name: panel })).toContainText("BV1");
  return page.getByRole("region", { name: panel }).locator("li").evaluateAll((items) => {
    const boxes = items.map((li) => ({ text: li.textContent ?? "", box: li.getBoundingClientRect() }));
    const at = boxes.findIndex((b) => /^BV1 /.test(b.text));
    return boxes.slice(at + 1).map((b, i) => b.box.top - (boxes[at + i]?.box.bottom ?? 0));
  });
}

test("the note lines in the figures panels are set apart from the figures and from each other, in both themes at 320 px", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 900 });
  const platoon = await startPlatoon(page, "Note Platoon", "Foot platoon, rifles", "Clan");
  await startSuit(page, "Note Suit", "Kage", "Inner Sphere");
  await page.getByLabel("Weapon set").selectOption({ label: "Compact TAG" });
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const suitId = new URL(page.url()).searchParams.get("id") ?? "";
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${DEV}${platoon}`);
    const platoonGaps = await noteGaps(page, "Platoon figures");
    expect(platoonGaps.length, `the platoon notes in the ${theme} theme`).toBeGreaterThanOrEqual(1);
    for (const gap of platoonGaps) expect(gap, `a platoon note's gap in the ${theme} theme`).toBeGreaterThanOrEqual(8);
    await scan(page, theme, "the platoon editor with its notes");
    await page.goto(`${DEV}${CLASSIC}/battlearmor-editor?id=${encodeURIComponent(suitId)}`);
    const suitGaps = await noteGaps(page, "Suit figures");
    expect(suitGaps.length, `the suit notes in the ${theme} theme`).toBeGreaterThanOrEqual(2);
    for (const gap of suitGaps) expect(gap, `a suit note's gap in the ${theme} theme`).toBeGreaterThanOrEqual(8);
    await scan(page, theme, "the suit editor with its notes");
    await noSidewaysScroll(page, "the suit editor at 320 px");
  }
});

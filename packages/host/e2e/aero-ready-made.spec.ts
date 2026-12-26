// The AeroTech editions' printed designs in the browser: the list on the AeroTech home under each edition that has one (AeroTech 1986's ten, AeroTech 2
// Revised's two), a design taken into Your AeroTech units as OFFICIAL with its page, and its record sheet opened; the home scanned with axe at 320 px.
import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, openTab, test, showDesign } from "./fixtures";
import type { Locator } from "@playwright/test";

/** The designs a list holds: a chassis entry (ui/fan-tro/chassis-groups.ts) stands for each model in its chooser. */
const designsIn = (rows: Locator) => rows.evaluateAll((items) => items.reduce((n, li) => n + (li.querySelector(":scope > .ft-model select")?.querySelectorAll("option").length ?? 1), 0));

const HOME = `${DEV}/battletech/aerotech/home`;

test("two AeroTech editions list their printed designs; one fighter of each is taken and its record sheet opened; the home is scanned at 320 px", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(HOME);
  await openTab(page, "Ready-made");
  // The current rules, chosen at first, list the magazines' fifteen, Sampson Mechanized Industries' eight (four fighters and four large craft; Fan-made, the Archaeology-TRO) and Pleiades Mechworks' DropShip (Fan-made).
  await expect.poll(() => designsIn(page.locator(".bt-ready").getByRole("listitem", { includeHidden: true }))).toBe(24);
  await expect.poll(() => designsIn(page.locator(".bt-ready").getByRole("listitem", { includeHidden: true }).filter({ hasText: "Fan-made, not OFFICIAL" }))).toBe(9);

  await page.getByLabel("Designs printed for").selectOption("aerotech-1986");
  const ready = page.locator(".bt-ready");
  await expectPage(ready.getByRole("heading", { level: 3, name: /ready-made units/ })).toBeVisible();
  // Ten designs under two headings, each OFFICIAL with its page; the Sabre says what the print had wrong (a correction).
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }))).toBe(10);
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }).filter({ hasNotText: "OFFICIAL" }))).toBe(0);
  await expect.poll(() => designsIn(ready.getByRole("region", { name: "Fighters", includeHidden: true }).getByRole("listitem", { includeHidden: true }))).toBe(7);
  await expect.poll(() => designsIn(ready.getByRole("region", { name: "DropShips", includeHidden: true }).getByRole("listitem", { includeHidden: true }))).toBe(3);
  await expect(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Sabre, p. 34, OFFICIAL" })).toContainText("Corrected from the original print");
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);

  await showDesign(page, "Add Eagle");
  await ready.getByRole("button", { name: "Add Eagle" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added Eagle to your AeroTech units." })).toBeVisible();
  await openTab(page, "My units");
  const old = page.getByRole("group", { name: "AeroTech (1986)" });
  await expect(old.getByRole("link", { name: "Open Eagle" })).toBeVisible();
  await old.getByRole("link", { name: "Record sheet of Eagle" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Eagle record sheet" })).toBeVisible();
  await expect(page.getByRole("img", { name: /Eagle .*record sheet/ })).toBeVisible();

  // The Revised edition lists its Eisensturm and Mjolnir, not the older book's designs, the magazines' fifteen, and Sampson Mechanized Industries' eight (Fan-made).
  await page.goto(HOME);
  await openTab(page, "Ready-made");
  await page.getByLabel("Designs printed for").selectOption("aerotech2-revised");
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }))).toBe(25);
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Fan-made, not OFFICIAL" }))).toBe(8);
  await expect(ready.getByRole("button", { name: "Add Eagle" })).toHaveCount(0);
  await showDesign(page, "Eisensturm");
  await ready.getByRole("button", { name: "Add EST-R3 Eisensturm" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added Eisensturm EST-R3 to your AeroTech units." })).toBeVisible();
  await openTab(page, "My units");
  const revised = page.getByRole("group", { name: "AeroTech 2 Revised (2004)" });
  await revised.getByRole("link", { name: "Record sheet of Eisensturm EST-R3" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Eisensturm EST-R3 record sheet" })).toBeVisible();

  // AeroTech 2 lists its own Eisensturm and, under a heading that names the readout, the Record Sheets designs taken so far (the Boomerang, 38 fighters and 4 DropShips of TRO 3025, then 14 more, and four from BattleTechnology), Stardate's nine, and Sampson Mechanized Industries' eight.
  await page.goto(HOME);
  await openTab(page, "Ready-made");
  await page.getByLabel("Designs printed for").selectOption("aerotech2");
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }))).toBe(81);
  await expect.poll(() => designsIn(ready.getByRole("region", { name: "Record Sheets, from TRO 3025: Fighters", includeHidden: true }).getByRole("listitem", { includeHidden: true }))).toBe(38);
  await expect(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "SYD Z1 Seydlitz, p. 18, OFFICIAL" })).toHaveCount(1);
  // The Transit is a chassis entry: its TR-11 is chosen first.
  await showDesign(page, "Transit");
  await ready.locator("select:has(option:text-is(\"TR-11\"))").selectOption({ label: "TR-11" });
  await expect(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "TR-11 Transit" })).toContainText("Kept as printed");
  await showDesign(page, "Seydlitz");
  await ready.getByRole("button", { name: "Add SYD Z1 Seydlitz" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added Seydlitz SYD Z1 to your AeroTech units." })).toBeVisible();
  await openTab(page, "My units");
  const second = page.getByRole("group", { name: "AeroTech 2", exact: true });
  await second.getByRole("link", { name: "Record sheet of Seydlitz SYD Z1" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Seydlitz SYD Z1 record sheet" })).toBeVisible();

  // The current rules list BattleTechnology's six and Stardate's seven, Licensed non-canon and none OFFICIAL, Sampson's eight Fan-made designs and Pleiades Mechworks' DropShip; one is taken, opened in the editor, and both pages are scanned in each theme.
  await page.goto(HOME);
  await openTab(page, "Ready-made");
  await expect(page.getByLabel("Designs printed for")).toHaveValue("tw-tm-so");
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }))).toBe(24);
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Licensed non-canon here, not OFFICIAL" }))).toBe(15);
  await expect.poll(() => designsIn(ready.getByRole("listitem", { includeHidden: true }).filter({ hasText: /^OFFICIAL/ }))).toBe(0);
  await showDesign(page, "CBR-6S");
  await ready.getByRole("button", { name: /^Add CBR-6S/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added" })).toBeVisible();
  await openTab(page, "My units");
  const editorLink = page.getByRole("link", { name: /^Open .*Cerberus/ });
  await expect(editorLink).toBeVisible();
  const editorHref = (await editorLink.getAttribute("href")) ?? "";
  for (const theme of ["Light", "Dark"] as const) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
    for (const path of [HOME, `${DEV}${editorHref.replace(/^\/salvage-rights/, "")}`]) {
      await page.goto(path);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `${theme} ${path}`).toEqual([]);
    }
  }

  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

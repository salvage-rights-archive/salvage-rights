// Battledroids (FASA 1604, 1984) in the browser: build a droid and a four-legged droid under the edition through the form, pick a play tier, save, and open each
// record sheet. The sheet is the 1984 one: the DroidWarrior block, a grid of 30 heat sink boxes, the critical groups marked 1 and 2, no technology base, cost,
// year or Battle Value; the quad's sheet prints the three special rules of the Crabgunner kit box back under that back's name.
import type { Page } from "@playwright/test";
import { CLASSIC, DEV, expect, expectPage, openTab, showDesign, test } from "./fixtures";

const HOME = `${DEV}${CLASSIC}/home`;

/** Picks the edition on the Classic home and starts a droid of the given body and tonnage. */
async function start(page: Page, name: string, configuration: "Biped" | "Quad", tons: string) {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("battledroids");
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill(name);
  await expect(form.getByLabel("Configuration").locator("option")).toHaveText(["Biped", "Quad"]);
  await form.getByLabel("Configuration").selectOption({ label: configuration });
  await form.getByLabel("Tonnage").selectOption(tons);
  await form.getByRole("button", { name: "Start building" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText(name);
}

test("build a droid and a four-legged droid under Battledroids, save them and open their sheets", async ({ page }, testInfo) => {
  test.setTimeout(180_000);
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("battledroids");
  const form = page.getByRole("form", { name: "Build a new one" });
  // The weights start at 5 tons, the book's own range, and there is no year, era or rules level to ask for.
  await openTab(page, "New");
  await expect(form.getByLabel("Tonnage").locator("option").first()).toHaveText("5 tons");
  for (const label of ["Year", "Era"]) await expect(form.getByLabel(label)).toHaveCount(0);

  // A droid: a medium laser, a tier chosen, saved, and its sheet.
  await start(page, "Anvil", "Biped", "50");
  await expect(page.getByText("Built under: Battledroids")).toBeVisible();
  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Search by name").fill("medium laser");
  await dialog.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.locator(".bt-tray").getByRole("button", { name: "Actions for Medium Laser" })).toBeVisible();
  // The book prints no price and no Battle Value, and the panel says so.
  await expect(page.getByTestId("balance-note")).toHaveText("The book prints no Battle Value and no price.");
  const tier = page.getByRole("region", { name: "Play tier" });
  await expect(tier.getByRole("radio", { name: /Expert/ })).toBeChecked();
  await tier.getByRole("radio", { name: /Advanced/ }).check();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Anvil record sheet");
  const droid = page.getByRole("img", { name: "Anvil record sheet" });
  await expect(droid.getByText("DROIDWARRIOR", { exact: true })).toBeVisible();
  await expect(droid.locator("[data-sink-box]")).toHaveCount(30);
  await expect(droid.locator("[data-warrior-hit]")).toHaveText(["3", "5", "7", "10", "11", "Dead"]);
  await expect(droid.locator("[data-location='RA'] [data-group-mark]")).toHaveText(["1", "2"]);
  await expect(droid.locator("[data-tier]")).toHaveText("Tier: Advanced (pp. 7-13)");
  await expect(droid.locator("[data-diagram='armor']")).toBeVisible();
  await droid.screenshot({ path: testInfo.outputPath("battledroids-sheet-biped.png") });
  await expect(droid.locator("[data-diagram='structure']")).toBeVisible();
  for (const absent of ["Tech Base:", "Cost:", "Year:", "Rules level:"]) await expect(droid.locator("text", { hasText: absent })).toHaveCount(0);
  await expect(droid.locator("text", { hasText: /Four-legged walkers/ })).toHaveCount(0);

  // A four-legged droid: the quad body, saved, and its sheet with the box back's three rules.
  await start(page, "Crawler", "Quad", "40");
  await expect(page.getByLabel("Configuration")).toHaveValue("quad");
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByRole("dialog").getByLabel("Search by name").fill("medium laser");
  await page.getByRole("dialog").getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.locator(".bt-tray").getByRole("button", { name: "Actions for Medium Laser" })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Crawler record sheet");
  const quad = page.getByRole("img", { name: "Crawler record sheet" });
  for (const loc of ["FLL", "FRL", "RLL", "RRL"]) await expect(quad.locator(`[data-location='${loc}']`)).toBeVisible();
  await expect(quad.locator("[data-sink-box]")).toHaveCount(30);
  await expect(quad.locator("text", { hasText: "Four-legged walkers (TCI Battledroids kit backs, p. 1):" })).toBeVisible();
  await expect(quad.locator("text", { hasText: "It may not jump or punch." })).toBeVisible();
  await expect(quad.locator("text", { hasText: /It takes a bonus of -3/ })).toBeVisible();
  await quad.screenshot({ path: testInfo.outputPath("battledroids-sheet-quad.png") });

  // Both are in the list of saved 'Mechs, under the edition.
  await page.goto(HOME);
  const mine = page.getByRole("region", { name: "Your 'Mechs" });
  await expect(mine.locator("li").filter({ hasText: "Anvil" })).toContainText("Built under Battledroids");
  await expect(mine.locator("li").filter({ hasText: "Crawler" })).toContainText("Built under Battledroids");
});

test("the Goliath of the Crabgunner box back is offered with the designs outside the book, as the kit back's and not OFFICIAL", async ({ page }) => {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("battledroids");
  const more = page.getByRole("region", { name: "More designs for this edition", includeHidden: true });
  const row = more.getByRole("listitem", { includeHidden: true }).filter({ hasText: "GOL-1H Goliath" });
  await openTab(page, "Ready-made");
  await expectPage(row).toHaveCount(1);
  await expect(row).toContainText("TCI Battledroids kit backs");
  await expect(row).not.toContainText("OFFICIAL");
  await showDesign(page, "Add GOL-1H Goliath");
  await row.getByRole("button", { name: "Add GOL-1H Goliath" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added Goliath to your 'Mechs." })).toBeVisible();
  await openTab(page, "Your 'Mechs");
});

test("a printed booklet design and a reconstruction of a kit label are offered apart, the second marked as our reconstruction and never OFFICIAL", async ({ page }) => {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("battledroids");
  // Printed: the Locust of the Set 2 booklet is among the designs printed outside the book, not OFFICIAL.
  const more = page.getByRole("region", { name: "More designs for this edition", includeHidden: true });
  const printed = more.getByRole("listitem", { includeHidden: true }).filter({ hasText: "LCT-1V Locust" });
  await openTab(page, "Ready-made");
  await expectPage(printed).toHaveCount(1);
  await expect(printed).toContainText("TCI kit set booklets");
  await expect(printed).not.toContainText("OFFICIAL");
  await expect(printed).not.toContainText("reconstruction");
  // Reconstructed: the Thunderbolt TDR-5S sits under its own heading, says it is not printed and names where each figure came from.
  const rebuilt = page.getByRole("region", { name: "Our reconstructions of kit designs", includeHidden: true });
  const scorpion = rebuilt.locator(".bt-list > li").filter({ hasText: "TDR-5S Thunderbolt" });
  await expectPage(scorpion).toHaveCount(1);
  await expect(scorpion).toContainText("our reconstruction: not printed");
  await expect(scorpion).not.toContainText("OFFICIAL");
  await expect(more.getByRole("listitem", { includeHidden: true }).filter({ hasText: "TDR-5S Thunderbolt" })).toHaveCount(0);
  // The Scorpion is printed on the Set 1 booklet sheet, so it is offered with the printed designs and not as a reconstruction.
  const scp = more.getByRole("listitem", { includeHidden: true }).filter({ hasText: "SCP-1N Scorpion" });
  await expectPage(scp).toHaveCount(1);
  await expect(scp).toContainText("TCI kit set booklets");
  await expect(scp).not.toContainText("reconstruction");
  await openTab(page, "Our reconstructions");
  await scorpion.getByText("Where each figure came from").click();
  await expect(scorpion).toContainText("kit label");
  await expect(scorpion).toContainText("later book");
  await expect(scorpion).toContainText("our choice");
  await scorpion.getByRole("button", { name: "Add TDR-5S Thunderbolt" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added Thunderbolt to your 'Mechs." })).toBeVisible();
  await openTab(page, "Your 'Mechs");
});

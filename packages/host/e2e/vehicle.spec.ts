import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, expectPage, openTab, test } from "./fixtures";

const CLASSIC = "/battletech/classic";

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

/** Builds a bare Standard-level tracked vehicle from the Classic home and returns the editor's path. */
async function startVehicle(page: Page, name: string): Promise<string> {
  await page.goto(`${DEV}${CLASSIC}/home?type=vehicle`);
  await expectPage(page.getByLabel("Import a vehicle file")).toBeEnabled();
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Year").fill("3060");
  await form.getByLabel("Kind", { exact: true }).selectOption("tracked");
  await form.getByLabel("Tonnage").fill("40");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const url = new URL(page.url());
  return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
}

test("build a tracked vehicle at 320 px, give it armor and a weapon, save it and open its record sheet", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 700 });
  await startVehicle(page, "Scan Tank");
  await expect(page.getByRole("heading", { name: "Rules check" })).toBeVisible();
  await page.getByLabel("Armor tons").fill("5");
  await page.getByLabel("Front armor").fill("30");
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Search by name").fill("machine gun");
  await page.getByRole("button", { name: /^Machine Gun/ }).first().click();
  await expect(page.getByRole("button", { name: /^Remove Machine Gun/ })).toBeVisible();
  // The armor drawing is keyboard-operable: Enter and Space on a location go to its field.
  const front = page.getByRole("button", { name: /^Front, 30 armor/ });
  await front.focus();
  await page.getByLabel("Left Side armor").focus();
  await front.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Front armor")).toBeFocused();
  await page.getByRole("button", { name: /^Rear, 0 armor/ }).focus();
  await page.keyboard.press("Space");
  await expect(page.getByLabel("Rear armor")).toBeFocused();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  for (const control of await page.locator("button, select, input:not([type=file]):not([type=checkbox]), a.bt-button").all()) {
    const box = await control.boundingBox();
    if (box) expect(box.height, `${(await control.textContent())?.slice(0, 30) ?? ""}`).toBeGreaterThanOrEqual(43.5);
  }
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Scan Tank record sheet" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Scan Tank record sheet" })).toBeVisible();
  await page.goto(`${DEV}${CLASSIC}/home?type=vehicle`);
  await expectPage(page.getByRole("link", { name: "Open Scan Tank" })).toBeVisible();
});

test("the vehicle editor, picker and record sheet have no axe violations in either theme", async ({ page }) => {
  test.setTimeout(120_000);
  const editor = await startVehicle(page, "Axe Tank");
  const sheet = editor.replace("vehicle-editor", "vehicle-sheet");
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [editor, sheet]) {
      await page.goto(`${DEV}${path}`);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `${theme} theme, ${path}`).toEqual([]);
    }
    await page.goto(`${DEV}${editor}`);
    await page.getByRole("button", { name: "Add equipment" }).click();
    await expectPage(page.getByRole("dialog")).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme, the picker`).toEqual([]);
    await page.keyboard.press("Escape");
  }
});

test("a mine dispenser takes a mine type chosen on its row, names it on the record sheet, and the row has no axe violations", async ({ page }) => {
  test.setTimeout(120_000);
  const editor = await startVehicle(page, "Mine Tank");
  await page.getByLabel("Rules level").selectOption("advanced");
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Search by name").fill("mine dispenser");
  await page.getByRole("button", { name: /^Mine Dispenser/ }).first().click();
  const type = page.getByLabel(/^Mine type of Mine Dispenser/);
  await expect(type).toHaveValue("mine-standard-is");
  await type.selectOption({ label: "Active" });
  await expect(page.getByText(/Active: two shots cost 20,000 C-bills to replace/)).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto(`${DEV}${editor.replace("vehicle-editor", "vehicle-sheet")}`);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Mine Dispenser (Vehicular), Active").first()).toBeAttached();
});

test("vehicular stealth and modular armor on a vehicle: offered from the year and level, the rules check asks for an ECM suite and counts the modular penalties; axe clean in both themes, keyboard picker, no sideways scroll at 320 px", async ({ page }) => {
  test.setTimeout(180_000);
  const editor = await startVehicle(page, "Stealth Tank");
  await expect(page.getByLabel("Armor type").locator("option[value=vehicular-stealth]")).toHaveCount(0);
  await page.getByLabel("Rules level").selectOption("experimental");
  await page.getByLabel("Year", { exact: true }).fill("3090");
  await page.getByLabel("Armor type").selectOption("vehicular-stealth");
  await expect(page.getByText(/Vehicular stealth armor needs a working ECM suite/)).toBeVisible();
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Search by name").fill("modular armor");
  await page.getByRole("button", { name: /^Modular Armor/ }).first().focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Modular armor adds 10 armor points/)).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const sheet = editor.replace("vehicle-editor", "vehicle-sheet");
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [editor, sheet]) {
      await page.goto(`${DEV}${path}`);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `${theme} theme, ${path}`).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${DEV}${editor}`);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

test("builds the Hephaestus as an OmniVehicle: a base and a Prime by hand, compared, printed, exported, deleted and imported back", async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  await page.goto(`${DEV}${CLASSIC}/home?type=vehicle`);
  await expectPage(page.getByLabel("Import a vehicle file")).toBeEnabled();
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Hephaestus");
  await form.getByLabel("Kind", { exact: true }).selectOption("hover");
  await form.getByLabel("Tech base").selectOption("clan");
  await form.getByLabel("Year").fill("3060");
  await form.getByLabel("Tonnage").fill("30");
  await form.getByLabel("Cruising MP").fill("8");
  await form.getByLabel(/^Omni/).check();
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hephaestus Prime" })).toBeVisible();
  const tabs = page.getByRole("tablist", { name: "Base and configurations" });
  await expect(tabs.getByRole("tab")).toHaveText(["Base", "Prime (Primary)"]);
  // The base: armor, a turret holding up to 5 tons, and a fixed active probe.
  await expect(page.locator("#field-armor-type")).toBeDisabled();
  await tabs.getByRole("tab", { name: "Base" }).click();
  await page.locator("#field-armor-type").selectOption("ferro-fibrous-clan");
  await page.locator("#field-armor-tons").fill("5");
  await page.locator("#field-turret").check();
  await page.locator("#field-turret-capacity").fill("5");
  for (const [label, points] of [["Front armor", "20"], ["Left Side armor", "20"], ["Right Side armor", "20"], ["Rear armor", "18"], ["Turret armor", "18"]] as const) await page.getByLabel(label).fill(points);
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Search by name").fill("active probe");
  await page.getByRole("button", { name: /^Active Probe/ }).first().click();
  // The base keeps 4 tons of cargo space (TechManual p. 108): that leaves the book's 6 tons and 8 items for pods.
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Search by name").fill("cargo");
  await page.getByRole("button", { name: /^Cargo, Standard/ }).first().click();
  // A size is taken when it is complete or when the field is left (a whole ton could be the start of 4.5), so the field is left.
  await page.getByLabel("Size of Cargo, Standard (tons)").fill("4");
  await page.getByLabel("Size of Cargo, Standard (tons)").blur();
  await expect(page.getByRole("heading", { name: "Pod space and cost" })).toBeVisible();
  await expect(page.getByText(/Pod space: 6 tons, 8 item slots, with up to 5 tons of it in the turret/).first()).toBeVisible();
  await expect(page.getByText(/Cost of the base 1,255,000 C-bills/)).toBeVisible();
  await expect(page.getByText(/The base has no BV2/)).toBeVisible();
  // The Prime: two medium pulse lasers and a TAG in the turret, an ECM suite in the body.
  await tabs.getByRole("tab", { name: /^Prime/ }).click();
  for (const [search, name, place] of [["medium pulse laser", /^Medium Pulse Laser/, "Turret"], ["medium pulse laser", /^Medium Pulse Laser/, "Turret"], ["tag", /^TAG(?! \(Infantry\))/, "Turret"], ["ecm suite", /^ECM Suite/, "Body"]] as const) {
    await page.getByRole("button", { name: "Add equipment" }).click();
    await page.getByLabel("Search by name").fill(search);
    await page.getByRole("button", { name }).first().click();
    await page.getByLabel(/^Location of /).last().selectOption({ label: place });
  }
  await page.getByRole("button", { name: "Compare configurations" }).click();
  const table = page.getByRole("table");
  await expect(table.getByRole("cell", { name: "777", exact: true })).toBeVisible();
  await expect(table.getByRole("cell", { name: "1,995,000", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  // Print the Prime and the base.
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hephaestus Prime record sheet" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Hephaestus Prime record sheet" })).toBeVisible();
  await page.goto(page.url().replace(/&c=[^&]+/, "&c=base"));
  await expect(page.getByRole("heading", { level: 1, name: "Hephaestus Base record sheet" })).toBeVisible();
  // Reload: the chassis is still listed on the Classic home, with its configurations.
  await page.goto(`${DEV}${CLASSIC}/home?type=vehicle`);
  await expectPage(page.getByRole("link", { name: "Open Hephaestus" })).toBeVisible();
  await page.getByRole("button", { name: "Configurations of Hephaestus" }).click();
  await expect(page.getByRole("link", { name: "Open Hephaestus Prime" })).toBeVisible();
  // Export the chassis from its editor, delete it from the shelf and import the file back: it returns whole, with its configuration.
  await page.getByRole("link", { name: "Open Hephaestus", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hephaestus Prime" })).toBeVisible();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.vehicle-omni\.json$/);
  const exported = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(exported);
  await page.goto(`${DEV}${CLASSIC}/home?type=vehicle`);
  await expectPage(page.getByLabel("Import a vehicle file")).toBeEnabled();
  await page.getByRole("button", { name: "Delete Hephaestus" }).click();
  await page.getByRole("group", { name: "Confirm delete" }).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByRole("link", { name: "Open Hephaestus", exact: true })).toHaveCount(0);
  await page.getByLabel("Import a vehicle file").setInputFiles(exported);
  await expect(page.getByText("OmniVehicle imported.")).toBeVisible();
  await page.getByRole("button", { name: "Configurations of Hephaestus" }).click();
  await expect(page.getByRole("link", { name: "Open Hephaestus Prime" })).toBeVisible();
  await expect(page.getByText(/BV2 777, 1,995,000 C-bills/)).toBeVisible();
  // 320 px: nothing is lost to the side.
  await page.setViewportSize({ width: 320, height: 700 });
  await page.getByRole("link", { name: "Open Hephaestus Prime" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hephaestus Prime" })).toBeVisible();
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
  // The base cargo size is still 4 tons, reachable by keyboard, and fits.
  await page.getByRole("tab", { name: "Base" }).click();
  const size = page.getByLabel("Size of Cargo, Standard (tons)");
  await expect(size).toHaveValue("4");
  await size.focus();
  await expect(size).toBeFocused();
  const baseWidths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(baseWidths.scroll).toBe(baseWidths.client);
});

import { readFile } from "node:fs/promises";
import { CLASSIC, DEV, expect, expectPage, FAKE_KEY, importMech, MECH_NAME, openTab, test } from "./fixtures";

const HOME = `${DEV}${CLASSIC}/home`;

test("import a 'Mech by number, move an item by keyboard, save, and find it again", async ({ page }) => {
  await importMech(page, DEV);
  await expect(page.getByText("Designed by Test Designer on mordel.net")).toBeVisible();
  // A finding of this unit: its parts weigh less than its tonnage, with the printed page it rests on.
  const rules = page.getByRole("region", { name: "Rules check" });
  await expect(rules.getByText("The parts weigh 40 tons of 50 tons; 10 tons is unused.")).toBeVisible();
  await expect(rules.getByText("TechManual (Catalyst Game Labs), p. 46")).toBeVisible();

  // The key is kept on the device and shown nowhere.
  expect(page.url()).not.toContain(FAKE_KEY);
  expect(await page.locator("body").innerText()).not.toContain(FAKE_KEY);

  const leftArm = page.getByRole("list", { name: "Left Arm slots" });
  const ammoActions = page.getByRole("button", { name: "Actions for AC/10 Ammo", exact: true });
  await expect(leftArm.getByRole("button", { name: "Actions for AC/10 Ammo", exact: true })).toHaveCount(0);

  // Reach the button and the next controls with the keyboard.
  await ammoActions.focus();
  await page.keyboard.press("Enter");
  await expect(ammoActions).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "Move AC/10 Ammo", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Choose a slot for AC/10 Ammo. Press Escape to cancel.")).toBeVisible();
  const target = page.getByRole("button", { name: "Place AC/10 Ammo in Left Arm slot 10", exact: true });
  await target.focus();
  await page.keyboard.press("Enter");
  await expect(leftArm.getByRole("button", { name: "Actions for AC/10 Ammo", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(MECH_NAME);

  await page.goto(HOME);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Classic BattleTech");
  await expect(page.getByRole("list").getByText(MECH_NAME)).toBeVisible();
  await page.getByRole("link", { name: `Open ${MECH_NAME}` }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(MECH_NAME);
  await expect(page.getByRole("list", { name: "Left Arm slots" }).getByRole("button", { name: "Actions for AC/10 Ammo", exact: true })).toBeVisible();
});

// A 1 by 1 PNG, the smallest picture a player could upload.
const PIXEL_PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");

test("open a 'Mech's record sheet, give it a picture, and print only the sheet", async ({ page }) => {
  await importMech(page, DEV);
  await page.getByLabel("Upload a picture").setInputFiles({ name: "unit.png", mimeType: "image/png", buffer: PIXEL_PNG });
  await expect(page.getByRole("img", { name: `${MECH_NAME}, your picture` })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${MECH_NAME} record sheet`);
  const sheet = page.getByRole("img", { name: `${MECH_NAME} record sheet` });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator("text", { hasText: /^Autocannon\/10$/ })).toBeVisible();
  await expect(sheet.locator("[data-diagram='armor']")).toBeVisible();
  await expect(sheet.locator("[data-picture='image'] image")).toHaveAttribute("href", /^data:image\/png;base64,/);

  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".sr-header")).toBeHidden();
  await expect(page.getByRole("button", { name: "Print" })).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
  await expect(sheet).toBeVisible();
  await page.emulateMedia({ media: "screen" });

  // The home page's list has its own way in, and the sheet's own way back to the list.
  await page.goto(HOME);
  await page.getByRole("link", { name: `Record sheet for ${MECH_NAME}` }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${MECH_NAME} record sheet`);
  await page.getByRole("link", { name: /Your 'Mechs/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Classic BattleTech");
});

test("export a 'Mech to a file, delete it and import the file back", async ({ page }, testInfo) => {
  await importMech(page, DEV);
  await page.goto(HOME);

  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: `Export ${MECH_NAME}` }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.mech\.json$/);
  const file = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(file);
  const text = await readFile(file, "utf8");
  const parsed = JSON.parse(text) as { app: string; kind: string };
  expect(parsed.app).toBe("salvage-rights");
  expect(parsed.kind).toBe("mech");
  expect(text).not.toContain(FAKE_KEY);

  await page.getByRole("button", { name: `Delete ${MECH_NAME}` }).click();
  await page.getByRole("group", { name: "Confirm delete" }).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("No 'Mechs saved yet.")).toBeVisible();

  await page.getByLabel("Import a file", { exact: true }).setInputFiles(file);
  await expect(page.getByText("'Mech imported.")).toBeVisible();
  await page.getByRole("link", { name: `Open ${MECH_NAME}` }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(MECH_NAME);
});

test("build a Land-Air 'Mech through the form and see its rules level, conversion parts and weight in the editor", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Hawk");
  await form.getByLabel("Rules level").selectOption("experimental");
  await form.getByLabel("Configuration").selectOption({ label: "Land-Air 'Mech" });
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hawk");
  await page.getByLabel("Rules level").selectOption("standard");
  const rules = page.getByRole("region", { name: "Rules check" });
  await expect(rules.getByText("Land-Air 'Mech (configuration) is Experimental level; this unit is built at Standard level. It needs Experimental or higher.")).toBeVisible();
  await expect(rules.getByText("Interstellar Operations: Alternate Eras (Catalyst Game Labs), p. 100")).toBeVisible();
  await expect(page.getByRole("list", { name: "Center Torso slots" }).getByText("Landing Gear")).toBeVisible();
  await expect(page.getByRole("list", { name: "Head slots" }).getByText("Avionics")).toBeVisible();
  // No armor yet: 5 structure, 5 conversion equipment, 8.5 engine, 2 gyro, 3 cockpit, 1.5 for three jump jets and 2 heat sinks.
  await expect(page.getByText("25 of 50 tons")).toBeVisible();
});

test("build an IndustrialMech through the form, set its configuration to a quad and reach its record sheet", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Hauler");
  await form.getByLabel("Type", { exact: true }).selectOption({ label: "IndustrialMech" });
  await expect(form.getByLabel("Configuration").locator("option")).toHaveText(["Biped", "Quad"]);
  await form.getByLabel("Configuration").selectOption({ label: "Quad" });
  await form.getByLabel("Tonnage").selectOption("10");
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hauler");
  await expect(page.getByLabel("Type", { exact: true })).toHaveValue("industrialmech");
  await expect(page.getByLabel("Configuration")).toHaveValue("quad");
  // Built on its own frame and cockpit, so no part is reported; the weight is its own: 2 structure, 1 engine, 1 gyro and 3 cockpit.
  const rules = page.getByRole("region", { name: "Rules check" });
  await expect(rules.getByText(/is not allowed on an IndustrialMech/)).toHaveCount(0);
  await expect(rules.getByText("The parts weigh 7 tons of 10 tons; 3 tons is unused.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hauler record sheet");
  const sheet = page.getByRole("img", { name: "Hauler record sheet" });
  await expect(sheet.locator("text", { hasText: /^IndustrialMech record sheet$/ })).toBeVisible();
  await expect(sheet.locator("[data-diagram]")).toHaveCount(3);
});

test("the home, import and editor pages do not scroll sideways at 320 px wide", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await importMech(page, DEV);
  const editor = page.url();
  for (const address of [HOME, `${HOME}?type=vehicle`, `${HOME}?type=building`, `${DEV}${CLASSIC}/import`, `${DEV}${CLASSIC}/import?type=vehicle`, editor]) {
    await page.goto(address);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    // Leaving the import page while its designs request is in flight shows up as a page error in WebKit.
    if (/\/import(\?|$)/.test(address)) await expect(page.getByText("You have no designs of this kind on mordel.net yet.")).toBeVisible();
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll, `scroll width on ${address}`).toBe(widths.client);
  }
});

test("the chosen era's full name and years show under the Era select on a phone (412, 360 and 320 px) without a sideways scroll", async ({ page }) => {
  const sizes: [number, number][] = [[412, 915], [360, 740], [320, 700]];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto(HOME);
    const form = page.getByRole("form", { name: "Build a new one" });
    await openTab(page, "New");
    await form.getByLabel("Year").fill("3025");
    await expect(form.getByLabel("Era")).toHaveValue("late-succession-war-renaissance");
    const caption = form.getByText("Late Succession War - Renaissance (3020-3049)", { exact: true });
    await expect(caption, `caption at ${String(width)} px`).toBeVisible();
    await expect(form.getByLabel("Era")).toHaveAccessibleDescription(/3020-3049/);
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, `scroll width at ${String(width)} px`).toBe(widths.client);
  }
});

test("build a tripod through the form and reach its record sheet", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Strider");
  await form.getByLabel("Tonnage").selectOption("55");
  await form.getByLabel("Rules level").selectOption("advanced");
  await form.getByLabel("Configuration").selectOption({ label: "Tripod" });
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("list", { name: "Center Leg slots" })).toBeVisible();
  await page.getByLabel("Rules level").selectOption("standard");
  await expect(page.getByRole("region", { name: "Rules check" }).getByText("Interstellar Operations: Alternate Eras (Catalyst Game Labs), p. 158")).toBeVisible();
  await page.getByLabel("Rules level").selectOption("advanced");
  await page.getByRole("link", { name: "Record sheet" }).click();
  const sheet = page.getByRole("img", { name: /record sheet$/ });
  await expect(sheet.locator("[data-location='CL']")).toBeVisible();
  await expect(sheet.locator("[data-diagram]")).toHaveCount(3);
});

test("build Thunder's six-legged hexapod at the Fan-made level and reach its record sheet with all six legs", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Crawler");
  await form.getByLabel("Tonnage").selectOption("60");
  await form.getByLabel("Rules level").selectOption("fan-made");
  await form.getByLabel("Configuration").selectOption({ label: "Hexapod (six-legged)" });
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  for (const leg of ["Front Left Leg", "Middle Left Leg", "Rear Left Leg", "Front Right Leg", "Middle Right Leg", "Rear Right Leg"]) {
    await expect(page.getByRole("list", { name: `${leg} slots` })).toBeVisible();
  }
  await page.getByRole("link", { name: "Record sheet" }).click();
  const sheet = page.getByRole("img", { name: /record sheet$/ });
  await expect(sheet.locator("[data-location='MLL']")).toBeVisible();
  await expect(sheet.locator("[data-location='MRL']")).toBeVisible();
});

test("change the rules level in the editor and see the picker and the rules check change", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Strider");
  await form.getByLabel("Tonnage").selectOption("55");
  // The build form offers only the body types the level allows: no tripod at Standard.
  await expect(form.getByLabel("Configuration").getByRole("option", { name: "Tripod" })).toHaveCount(0);
  await form.getByLabel("Rules level").selectOption("advanced");
  await form.getByLabel("Configuration").selectOption({ label: "Tripod" });
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  // The home page stays on screen until the editor has loaded: wait for the editor, or the level choice would go to the form.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Strider");
  const level = page.getByLabel("Rules level");
  await level.selectOption("introductory");
  await expect(level).toHaveValue("introductory");
  await expect(page.getByText("3025 technology only", { exact: false })).toBeVisible();
  const rules = page.getByRole("region", { name: "Rules check" });
  await expect(rules.getByText("Tripod (configuration) is Advanced level; this unit is built at Introductory level.", { exact: false })).toBeVisible();

  const items = async () => {
    await page.getByRole("button", { name: "Add equipment" }).click();
    const dialog = page.getByRole("dialog");
    const text = (await dialog.getByRole("status").textContent()) ?? "";
    await dialog.getByRole("button", { name: "Cancel" }).click();
    return Number(text.split(" ")[0]);
  };
  const introductory = await items();
  await level.selectOption("unlimited");
  await expect(page.getByText("Anything goes", { exact: false })).toBeVisible();
  expect(await items()).toBeGreaterThan(introductory);
  await expect(rules.getByText("Tripod (configuration) is Advanced level", { exact: false })).toHaveCount(0);

  // The selector is reachable and changes by keyboard.
  await level.focus();
  await page.keyboard.press("ArrowUp");
  await expect(level).toHaveValue("fan-made");
});

test("build a 50-ton biped, place a medium laser and see BV2 and cost under the rules check change with the pilot", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Hammer");
  await form.getByLabel("Tonnage").selectOption("50");
  // Built under the Core Rulebook: the editor header names the edition and the calculator cites that play book.
  await page.getByLabel("Edition", { exact: true }).selectOption("bcr-tm");
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByText("Built under: Core Rulebook (BCR) / TechManual")).toBeVisible();
  const rules = page.getByRole("region", { name: "Rules check" });
  const calc = page.getByRole("region", { name: "BV2 (Battle Value 2) and cost" });
  await expect(calc).toContainText("BattleTech Core Rulebook (Catalyst Game Labs): weapon figures p. 248-252");
  // The calculator sits directly beneath the rules check.
  const above = await rules.boundingBox();
  const below = await calc.boundingBox();
  expect(below?.y ?? 0).toBeGreaterThan((above?.y ?? 0) + (above?.height ?? 0) - 1);
  const bv = () => calc.getByTestId("bv-total");
  await expect(calc.getByTestId("cost-total")).toContainText("C-bills");
  const bare = await bv().innerText();

  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Search by name").fill("medium laser");
  await dialog.getByRole("button", { name: /^Medium Laser/ }).first().click();
  const tray = page.locator(".bt-tray");
  await tray.getByRole("button", { name: "Actions for Medium Laser" }).click();
  await tray.getByRole("button", { name: "Place Medium Laser", exact: true }).click();
  // By keyboard, as the first test does: in placing mode the long slot labels can run under the side column in Firefox.
  await page.getByRole("button", { name: "Place Medium Laser in Right Arm slot 5", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(bv()).not.toHaveText(bare);
  const armed = await bv().innerText();

  await calc.getByLabel("Gunnery").selectOption("2");
  await expect(bv()).not.toHaveText(armed);
  await calc.getByRole("button", { name: "Show BV2 breakdown" }).click();
  await expect(calc.getByText("Defensive battle rating")).toBeVisible();
});

test("pick an era and a tech base in the editor and see the picker's groups and counts change and an item disappear", async ({ page }) => {
  // The findings panel beside the page grows with the errors a Clan unit of Inner Sphere parts has; a tall window keeps it clear of the buttons.
  await page.setViewportSize({ width: 1400, height: 1400 });
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Sorter");
  await form.getByLabel("Rules level").selectOption("experimental");
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.locator("#field-era")).toHaveValue("clan-invasion"); // the editor is open: the form before it has a Year of its own
  await page.getByLabel("Year").fill("3067");
  await expect(page.locator("#field-era")).toHaveValue("civil-war"); // one era holds the year: the era select takes it

  const dialog = page.getByRole("dialog");
  const open = async (search = "") => {
    await page.getByRole("button", { name: "Add equipment" }).click();
    if (search !== "") await dialog.getByLabel("Search by name").fill(search);
  };
  const groups = async () => (await dialog.getByRole("heading", { level: 3 }).allTextContents()).map((t) => t.trim());
  const total = async () => Number(((await dialog.getByRole("status").textContent()) ?? "").split(" ")[0]);
  // The count of the whole list, read once the cleared search has put every group back (until then the status shows the few rows found).
  const fullTotal = async () => {
    await expect.poll(total).toBeGreaterThan(5);
    return total();
  };

  // Inner Sphere, Civil War: a Clan ER large laser is not offered, an Inner Sphere one is.
  await open("ER Medium Laser");
  await expect(dialog.getByRole("button", { name: /^ER Medium Laser Inner Sphere/ })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^ER Medium Laser Clan/ })).toHaveCount(0);
  await dialog.getByLabel("Search by name").fill("");
  const isTotal = await fullTotal();
  const isGroups = await groups();
  expect(isGroups.some((g) => g.includes("Energy weapons"))).toBe(true);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);

  // Clan, same era: the Inner Sphere laser goes and the Clan one comes; the counts differ.
  await page.getByLabel("Tech base").selectOption("clan");
  await open("ER Medium Laser");
  await expect(dialog.getByRole("button", { name: /^ER Medium Laser Clan/ })).toBeVisible();
  await expect(dialog.getByRole("button", { name: /^ER Medium Laser Inner Sphere/ })).toHaveCount(0);
  await dialog.getByLabel("Search by name").fill("");
  expect(await fullTotal()).not.toBe(isTotal);
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toHaveCount(0);

  // An early era leaves out the groups that did not exist yet, and a closed group opens and closes by keyboard.
  await page.getByLabel("Tech base").selectOption("inner-sphere");
  await page.getByLabel("Year").fill(""); // a chosen era fills the year with the middle of its range
  await page.getByLabel("Era", { exact: true }).selectOption("age-of-war");
  await open();
  const early = await fullTotal();
  expect(early).toBeLessThan(isTotal);
  const toggle = dialog.getByRole("button", { name: /^Energy weapons/ });
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
});

test("build an OmniMech, add a configuration, compare them and reach a configuration's record sheet", async ({ page }) => {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await openTab(page, "New");
  await form.getByLabel("Name").fill("Falcon");
  await form.getByLabel("Type", { exact: true }).selectOption({ label: "OmniMech" });
  await form.getByLabel("Tech base").selectOption("clan");
  await form.getByLabel("Tonnage").selectOption("20");
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Falcon Prime");
  const tabs = page.getByRole("tablist", { name: "Base and configurations" });
  await expect(tabs.getByRole("tab")).toHaveText(["Base", "Prime (Primary)"]);
  // The chassis parts are fixed in the base: read-only from a configuration, editable on the base.
  await expect(page.getByLabel("Engine rating")).toBeDisabled();
  await page.getByRole("button", { name: "Add configuration" }).click();
  await expect(tabs.getByRole("tab")).toHaveText(["Base", "Prime (Primary)", "A (copy)"]);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Falcon A (copy)");
  await page.getByRole("button", { name: "Compare configurations" }).click();
  await expect(page.getByRole("table").getByRole("columnheader")).toHaveText(["Prime", "A (copy)"]);
  await tabs.getByRole("tab", { name: "Base" }).click();
  await expect(page.getByLabel("Engine rating")).toBeEnabled();
  await expect(page.getByText("The base has no BV2")).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Falcon Base record sheet");
  await page.getByRole("link", { name: "A (copy)", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Falcon A (copy) record sheet");
  await expect(page.getByRole("img", { name: "Falcon A (copy) record sheet" }).locator("text", { hasText: /^OmniMech record sheet$/ })).toBeVisible();
  // The saved list shows one entry for the chassis.
  await page.goto(HOME);
  await expectPage(page.getByRole("link", { name: "Open Falcon" })).toBeVisible();
});

/** Builds a unit through the Classic form and submits it with the keyboard's Enter on the button, the way a keyboard user does. */
async function buildThrough(page: import("@playwright/test").Page, fill: (form: import("@playwright/test").Locator) => Promise<void>) {
  await page.goto(HOME);
  const form = page.getByRole("form", { name: "Build a new one" });
  await fill(form);
  const start = form.getByRole("button", { name: "Start building" });
  await start.focus();
  await page.keyboard.press("Enter");
}

test("build a QuadVee by keyboard, see its crew, conversion and weight, and reach a sheet with a gunner, in a 320 px window", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await buildThrough(page, async (form) => {
    await openTab(page, "New");
    await form.getByLabel("Name").fill("Horse");
    await form.getByLabel("Rules level").selectOption("advanced");
    await form.getByLabel("Year").fill("3140");
    await form.getByLabel("Tech base").selectOption("clan"); // 3140 is in two eras; the Clan tech base takes the Clan Post-Reaving one, which stops Clan items at 3085
    await form.getByLabel("Era").selectOption("dark-ages"); // the year is inside it, so it stays
    await form.getByLabel("Configuration").selectOption({ label: "QuadVee" });
    await form.getByLabel("Tonnage").selectOption("50");
  });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Horse");
  await expect(page.getByLabel("Configuration")).toHaveValue("quadvee");
  await expect(page.getByRole("list", { name: "Head slots" }).getByText("Cockpit (Gunner)")).toBeVisible();
  await expect(page.getByRole("list", { name: "Front Left Leg slots" }).getByText("Conversion Gear")).toBeVisible();
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
  await page.getByRole("link", { name: "Record sheet" }).click();
  const sheet = page.getByRole("img", { name: /record sheet$/ });
  await expect(sheet.locator("[data-warrior='gunner']")).toBeVisible();
  await expect(sheet.locator("text", { hasText: /Vehicle mode: Cruising 4, Flank 6/ })).toBeVisible();
});

test("build a 150-ton superheavy 'Mech and a Primitive BattleMech through the form", async ({ page }) => {
  await buildThrough(page, async (form) => {
    await openTab(page, "New");
    await form.getByLabel("Name").fill("Omega");
    await form.getByLabel("Rules level").selectOption("advanced");
    await form.getByLabel("Year").fill("3080");
    await form.getByLabel("Tonnage").selectOption("150");
  });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Omega");
  await expect(page.locator(".bt-weight__toggle")).toHaveText(/of 150 tons/);
  await buildThrough(page, async (form) => {
    await form.getByLabel("Name").fill("Mackie");
    await form.getByLabel("Rules level").selectOption("advanced");
    await form.getByLabel("Year").fill("2445");
    await form.getByLabel("Era").selectOption("age-of-war"); // 2445 is in two eras
    await form.getByLabel("Type", { exact: true }).selectOption({ label: "Primitive BattleMech" });
    await form.getByLabel("Tonnage").selectOption("100");
  });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mackie");
  await expect(page.getByLabel("Type", { exact: true })).toHaveValue("primitive-mech");
  await expect(page.getByRole("region", { name: "Rules check" }).getByText(/built as a 360/)).toBeVisible();
});

test("the Classic home shows one kind of unit at a time, the switch is reachable by keyboard with 44 px targets at 320 px, and a file of another kind is not imported", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(HOME);
  const nav = page.getByRole("navigation", { name: "Kind of unit" });
  await expectPage(nav).toBeVisible();
  await expect(nav.getByRole("link", { name: "'Mechs" })).toHaveAttribute("aria-current", "page");
  for (const link of await nav.getByRole("link").all()) {
    const box = await link.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
  // 'Mechs only: no vehicle, building or infantry section is drawn.
  await expect(page.getByRole("heading", { level: 2, name: "Your 'Mechs" })).toBeVisible();
  for (const gone of ["Your vehicles", "Gun emplacements and buildings", "Your infantry platoons", "Your battle armor"]) await expect(page.getByRole("heading", { name: gone })).toHaveCount(0);
  // Keyboard: focus the Combat vehicles link and press Enter.
  await nav.getByRole("link", { name: "Combat vehicles" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\?type=vehicle$/);
  await expect(page.getByRole("heading", { level: 2, name: "Your vehicles" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your 'Mechs" })).toHaveCount(0);
  await openTab(page, "Import");
  await expect(page.getByRole("heading", { level: 2, name: "Import combat vehicles" })).toBeVisible();
  // A 'Mech file on the vehicle page imports nothing and offers the switch.
  const mtf = "chassis:Test Strider\nmodel:TS-1\nmass:50\n";
  await page.getByLabel(/^Import a MegaMekLab or Mordel/).setInputFiles({ name: "x.mtf", mimeType: "text/plain", buffer: Buffer.from(mtf) });
  await expect(page.getByText("This file holds a 'Mech, and this page imports combat vehicles. Nothing was imported.")).toBeVisible();
  await page.getByRole("link", { name: "Switch to 'Mechs to import it" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Your 'Mechs" })).toBeVisible();
});

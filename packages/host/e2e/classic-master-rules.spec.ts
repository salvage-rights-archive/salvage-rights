import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { CLASSIC, DEV, expect, expectPage, test } from "./fixtures";

const HOME = `${DEV}${CLASSIC}/home`;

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

/** Picks the edition on the Classic home and builds a 50-ton BattleMech under it. */
async function buildUnderTheEdition(page: Page, name: string) {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Tonnage").selectOption("50");
  await form.getByRole("button", { name: "Start building" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText(name);
}

test("pick Master Rules, Revised, see a form with the edition's own rules levels and no year or era, and build a 50-ton 'Mech with BV1 and the book's cost cite", async ({ page }) => {
  await page.goto(HOME);
  await expect(page.getByLabel("Edition", { exact: true }).locator("option")).toHaveText(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual", "Master Rules, Revised", "Master Rules (1998)", "BattleTech (Fourth Edition)", "Rules of Warfare (1995)", "BattleTech (Third Edition)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)", "Battledroids"]);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  await expect(page.getByText("Play and construction: BattleTech Master Rules, Revised Edition (FanPro), FanPro 35000, errata 1 October 2004.")).toBeVisible();
  await expect(form.getByLabel("Type", { exact: true }).locator("option")).toHaveText(["BattleMech", "OmniMech", "Tracked", "Wheeled", "Hover", "VTOL", "Naval (displacement hull)", "Naval (hydrofoil)", "Naval (submarine)", "ProtoMech", "Battle armor", "Conventional infantry"]);
  await expect(form.getByLabel("Tech base").locator("option")).toHaveText(["Inner Sphere", "Clan"]);
  await expect(form.getByLabel("Tonnage").locator("option").first()).toHaveText("20 tons");
  await expect(form.getByLabel("Tonnage").locator("option").last()).toHaveText("100 tons");
  for (const label of ["Year", "Era"]) await expect(form.getByLabel(label)).toHaveCount(0);
  await expect(form.getByLabel("Rules level")).toHaveValue("standard");
  // The pick is kept after a reload.
  await page.reload();
  await expect(page.getByLabel("Edition", { exact: true })).toHaveValue("master-rules-revised");

  await buildUnderTheEdition(page, "Hammer");
  await expect(page.getByText("Built under: Master Rules, Revised")).toBeVisible();
  for (const label of ["Year", "Era"]) await expect(page.getByLabel(label)).toHaveCount(0);
  await expect(page.getByLabel("Tech base").locator("option")).toHaveText(["Inner Sphere", "Clan"]);
  await expect(page.getByLabel("Type", { exact: true }).locator("option")).toHaveText(["BattleMech", "OmniMech"]);
  await expect(page.getByLabel(/FrankenMech/)).toHaveCount(0);

  const calc = page.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
  await expect(calc).toBeVisible();
  await page.getByRole("button", { name: "Add equipment" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("status")).not.toContainText("level");
  await dialog.getByLabel("Search by name").fill("medium laser");
  await dialog.getByRole("button", { name: /^Medium Laser/ }).first().click();
  const tray = page.locator(".bt-tray");
  await expect(tray.getByRole("button", { name: "Actions for Medium Laser" })).toBeVisible();
  await expect(calc.getByRole("button", { name: "Show BV1 breakdown" })).toBeVisible();
  await expect(calc.getByTestId("bv-total")).toHaveText(/^\d/);
  await expect(calc).toContainText("Cost: BattleTech Master Rules, Revised Edition (FanPro), pp. 149-151");
  await expect(calc.getByTestId("cost-total")).toContainText("C-bills");

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hammer record sheet");
  const sheet = page.getByRole("img", { name: "Hammer record sheet" });
  await expect(sheet.locator("text", { hasText: "Rules edition: Master Rules, Revised (FanPro 35000)" })).toBeVisible();
  await expect(sheet.locator("text", { hasText: /^Rules level: Level Two$/ })).toHaveCount(1);
  await expect(sheet.locator("text", { hasText: /^BV1:/ })).toBeVisible();
});

test("the edition's home, editor and sheet have no axe violations in either theme and do not scroll sideways at 320 px", async ({ page }) => {
  test.setTimeout(120_000);
  await buildUnderTheEdition(page, "Anvil");
  const editor = new URL(page.url());
  const editorPath = `${editor.pathname.replace(/^\/salvage-rights/, "")}${editor.search}`;
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Anvil record sheet");
  const sheet = new URL(page.url());
  const sheetPath = `${sheet.pathname.replace(/^\/salvage-rights/, "")}${sheet.search}`;
  const home = `${CLASSIC}/home`;

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [home, editorPath, sheetPath]) {
      await page.goto(`${DEV}${path}`);
      await scan(page, theme, path);
    }
    await page.goto(`${DEV}${editorPath}`);
    await page.getByRole("button", { name: "Add equipment" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scan(page, theme, "the equipment picker");
  }

  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [home, editorPath, sheetPath]) {
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    await noSidewaysScroll(page, path);
  }
  // The form with the edition picked, the page the player starts from.
  await page.goto(`${DEV}${home}`);
  await expect(page.getByLabel("Edition", { exact: true })).toHaveValue("master-rules-revised");
  await expect(page.getByRole("form", { name: "Build a new one" }).getByLabel("Tonnage")).toBeVisible();
  await noSidewaysScroll(page, "the new-unit form at 320 px");
});

test("copy a unit to Total Warfare and back, from the editor and from the saved list, with the dialog labelled, scanned and closing on Escape", async ({ page }) => {
  test.setTimeout(120_000);
  await buildUnderTheEdition(page, "Relay");
  await page.getByRole("button", { name: "Add equipment" }).click();
  const picker = page.getByRole("dialog");
  await picker.getByLabel("Search by name").fill("medium laser");
  await picker.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(picker).toHaveCount(0);
  const copyButton = page.getByRole("button", { name: "Copy to another edition" });
  // Unsaved changes: the copy waits for Save.
  await expect(copyButton).toBeDisabled();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  // The dialog: labelled, focus on the edition list, Escape closes it and focus returns to the button.
  await copyButton.click();
  const dialog = page.getByRole("dialog", { name: /^Copy Relay to another edition$/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Copy to")).toBeFocused();
  await expect(dialog.getByLabel("Copy to").locator("option")).toHaveText(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual", "Master Rules (1998)", "BattleTech (Fourth Edition)", "Rules of Warfare (1995)", "BattleTech (Third Edition)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)", "Battledroids"]);
  await expect(dialog).toContainText("has everything this unit uses");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, "the copy dialog").toEqual([]);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(copyButton).toBeFocused();

  // To Total Warfare: the copy opens under it, with the level and fields that edition asks.
  await copyButton.click();
  await dialog.getByLabel("Copy to").selectOption("total-warfare");
  await dialog.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay (copy)");
  await expect(page.getByText("Built under: Total Warfare / TechManual")).toBeVisible();
  await expect(page.getByLabel("Rules level")).toBeVisible();

  // And back, from the saved list.
  await page.goto(HOME);
  const row = page.getByRole("listitem").filter({ hasText: "Relay (copy)" });
  await row.getByRole("button", { name: "Copy to another edition: Relay (copy)" }).click();
  const back = page.getByRole("dialog", { name: /^Copy Relay \(copy\) to another edition$/ });
  await back.getByLabel("Copy to").selectOption("master-rules-revised");
  await back.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay (copy) (copy)");
  await expect(page.getByText("Built under: Master Rules, Revised")).toBeVisible();
  for (const label of ["Year", "Era"]) await expect(page.getByLabel(label)).toHaveCount(0);
});

test("a long item name in the critical slots shows whole beside its Actions button, at 1280 and at 320 px", async ({ page }) => {
  await buildUnderTheEdition(page, "Wrap");
  await page.getByRole("button", { name: "Add equipment" }).click();
  const picker = page.getByRole("dialog");
  await picker.getByLabel("Search by name").fill("autocannon/10");
  await picker.getByRole("button", { name: /^Autocannon\/10/ }).first().click();
  await expect(picker).toHaveCount(0);
  // Placed in the right torso, a narrow column: the name has to fit beside the button there.
  await page.locator(".bt-tray").getByRole("button", { name: "Actions for Autocannon/10" }).click();
  await page.locator(".bt-tray").getByRole("button", { name: "Place Autocannon/10", exact: true }).click();
  await page.getByRole("button", { name: "Place Autocannon/10 in Right Torso slot 1", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("list", { name: "Right Torso slots" }).getByRole("button", { name: "Actions for Autocannon/10" })).toBeVisible();
  for (const width of [1280, 1100, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".bt-slot--mount")].filter((row) => {
        const name = row.querySelector<HTMLElement>(".bt-slot__name");
        const button = row.querySelector<HTMLElement>(".bt-slot__toggle");
        if (!name || !button) return false;
        const n = name.getBoundingClientRect();
        const b = button.getBoundingClientRect();
        return name.scrollWidth > name.clientWidth + 1 || n.right > b.left + 1;
      }).length,
    );
    expect(clipped, `rows with a clipped name at ${String(width)} px`).toBe(0);
    // A name that has to wrap breaks after its slash (Autocannon/ then 10), never before it: no line of a name starts with the slash.
    const slashFirst = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".bt-slot--mount .bt-slot__name")].filter((name) => {
        const walker = document.createTreeWalker(name, NodeFilter.SHOW_TEXT);
        const tops: number[] = [];
        const chars: string[] = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent ?? "";
          for (let i = 0; i < text.length; i++) {
            const range = document.createRange();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            tops.push(Math.round(range.getBoundingClientRect().top));
            chars.push(text.charAt(i));
          }
        }
        return chars.some((char, i) => char === "/" && i > 0 && tops[i] !== tops[i - 1]);
      }).length,
    );
    expect(slashFirst, `names that start a line with a slash at ${String(width)} px`).toBe(0);
    await noSidewaysScroll(page, `the editor at ${String(width)} px`);
  }
});

/** Picks the edition on the Classic home and starts a vehicle of the type (an option value such as `vehicle:tracked`); returns the editor's path. */
async function startVehicleUnderTheEdition(page: Page, name: string, type: string, tons: string, omni = false): Promise<string> {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Type", { exact: true }).selectOption(type);
  await form.getByLabel("Tonnage").fill(tons);
  if (omni) await form.getByLabel(/^Omni/).check();
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const url = new URL(page.url());
  return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
}

const BOOK = "BattleTech Master Rules, Revised Edition (FanPro)";

test("pick the edition, build a tracked tank and a VTOL with BV1 and the book's cost cite, and open the tank's sheet", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  // The seven types the book builds, in a group of their own, and a form with the edition's rules levels and no year or era.
  await expect(form.locator('optgroup[label="Vehicles (opens the vehicle editor)"] option')).toHaveText(["Tracked", "Wheeled", "Hover", "VTOL", "Naval (displacement hull)", "Naval (hydrofoil)", "Naval (submarine)"]);
  for (const label of ["Year", "Era"]) await expect(form.getByLabel(label)).toHaveCount(0);

  await startVehicleUnderTheEdition(page, "Anvil", "vehicle:tracked", "40");
  await expect(page.getByText("Built under: Master Rules, Revised")).toBeVisible();
  for (const label of ["Year", "Era"]) await expect(page.getByLabel(label)).toHaveCount(0);
  await expect(page.getByLabel("Tech base").locator("option")).toHaveText(["Inner Sphere", "Clan"]);
  await page.getByLabel("Armor tons").fill("5");
  await page.getByLabel("Front armor").fill("30");
  await page.getByRole("button", { name: "Add equipment" }).click();
  const picker = page.getByRole("dialog");
  await expect(picker.getByLabel("Show everything")).toHaveCount(0);
  await picker.getByLabel("Search by name").fill("medium laser");
  await picker.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.getByRole("button", { name: /^Remove Medium Laser/ })).toBeVisible();
  const figures = page.getByRole("region", { name: "BV1 (Battle Value 1) and cost" });
  await expect(figures).toContainText(/BV1 \d/);
  await figures.getByRole("button", { name: "Show the steps" }).click();
  await expect(figures).toContainText(`${BOOK}, p. 150`);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Anvil record sheet");
  const sheet = page.getByRole("img", { name: "Anvil record sheet" });
  await expect(sheet.locator("text", { hasText: "Master Rules, Revised (FanPro 35000)" })).toBeVisible();
  await expect(sheet.locator("text", { hasText: /^BV1$/ })).toBeVisible();

  // A VTOL: no turret, a rotor of at most 2 armor points.
  await startVehicleUnderTheEdition(page, "Kite", "vehicle:vtol", "20");
  await expect(page.getByLabel(/^Turret/)).toHaveCount(0);
  await expect(page.getByText("A rotor holds 2 points at most.")).toBeVisible();
  await page.getByLabel("Armor tons").fill("3");
  await page.getByLabel("Rotor armor").fill("2");
  await expect(page.getByRole("region", { name: "BV1 (Battle Value 1) and cost" })).toContainText(/BV1 \d/);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto(HOME);
  await expect(page.getByRole("link", { name: "Open Anvil" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Kite" })).toBeVisible();
});

test("build an OmniVehicle under the edition with a Prime, compare it, and see the book's turret and cost rules", async ({ page }) => {
  test.setTimeout(150_000);
  await startVehicleUnderTheEdition(page, "Pod", "vehicle:tracked", "40", true);
  await expect(page.getByRole("tab", { name: "Base" })).toBeVisible();
  await expect(page.getByRole("tab", { name: "Prime (Primary)" })).toHaveAttribute("aria-selected", "true");
  // The base: a turret with a capacity, from which its weight is fixed (a 2-ton turret holds 20 tons, p. 129).
  await page.getByRole("tab", { name: "Base" }).click();
  await page.getByLabel(/^Turret/).check();
  await page.getByLabel("Turret capacity").fill("20");
  await expect(page.getByText("The turret weighs a tenth of it, up to the half ton: 2 tons.")).toBeVisible();
  await expect(page.getByRole("region", { name: "Pod space and cost" })).toContainText(`The base has no BV1: it is not a legal unit until a configuration fills its pods (${BOOK}, p. 129).`);
  await page.getByRole("tab", { name: "Prime (Primary)" }).click();
  await page.getByRole("button", { name: "Add equipment" }).click();
  await page.getByLabel("Search by name").fill("medium laser");
  await page.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.getByRole("button", { name: /^Remove Medium Laser/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pod space" })).toBeVisible();
  await page.getByRole("button", { name: "Compare configurations" }).click();
  await expect(page.getByRole("table").getByRole("rowheader", { name: "BV1" })).toBeVisible();
  await expect(page.getByText("Cost has no Omni factor: the book prints none (p. 150).")).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.goto(HOME);
  await expect(page.getByText(/OmniVehicle, 40 tons, 1 configuration/)).toBeVisible();
});

test("copy a tank to Total Warfare and back, from the saved list and from the editor", async ({ page }) => {
  test.setTimeout(150_000);
  // A new vehicle is saved as it is made, so there is nothing to save.
  await startVehicleUnderTheEdition(page, "Relay Tank", "vehicle:tracked", "40");
  await page.goto(HOME);
  const row = page.getByRole("listitem").filter({ hasText: "Relay Tank" });
  await row.getByRole("button", { name: "Copy to another edition: Relay Tank" }).click();
  const dialog = page.getByRole("dialog", { name: /^Copy Relay Tank to another edition$/ });
  await expect(dialog.getByLabel("Copy to")).toBeFocused();
  await expect(dialog.getByLabel("Copy to").locator("option")).toHaveText(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual", "Master Rules (1998)", "Rules of Warfare (1995)", "The BattleTech Compendium", "The BattleTech Manual: The Rules of Warfare", "BattleTech (Second Edition)"]);
  await dialog.getByLabel("Copy to").selectOption("total-warfare");
  await expect(dialog.getByRole("list", { name: "What Total Warfare / TechManual does not have" })).toContainText("A year");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, "the vehicle copy dialog").toEqual([]);
  await dialog.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay Tank (copy)");
  await expect(page.getByLabel("Rules level")).toBeVisible();
  await expect(page.getByLabel("Year", { exact: true })).toBeVisible();
  await expect(page.getByText("Copy notes")).toBeVisible();

  // And back, from the editor: the copy under Total Warfare is saved, so the button is enabled.
  await page.getByRole("button", { name: "Copy to another edition" }).click();
  const back = page.getByRole("dialog", { name: /^Copy Relay Tank \(copy\) to another edition$/ });
  await back.getByLabel("Copy to").selectOption("master-rules-revised");
  await back.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay Tank (copy) (copy)");
  await expect(page.getByText("Built under: Master Rules, Revised")).toBeVisible();
  for (const label of ["Year", "Era"]) await expect(page.getByLabel(label)).toHaveCount(0);
});

test("the vehicle screens under the edition have no axe violations in either theme and do not scroll sideways at 320 px", async ({ page }) => {
  test.setTimeout(240_000);
  const editor = await startVehicleUnderTheEdition(page, "Scan Tank", "vehicle:tracked", "40");
  await page.getByLabel("Armor tons").fill("5");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const sheet = editor.replace("vehicle-editor", "vehicle-sheet");
  const home = `${CLASSIC}/home`;
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [home, editor, sheet]) {
      await page.goto(`${DEV}${path}`);
      await scan(page, theme, path);
    }
    await page.goto(`${DEV}${editor}`);
    await page.getByRole("button", { name: "Add equipment" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scan(page, theme, "the vehicle equipment picker");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Copy to another edition" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scan(page, theme, "the vehicle copy dialog");
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [home, editor, sheet]) {
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    await noSidewaysScroll(page, path);
  }
  await page.goto(`${DEV}${home}`);
  await page.getByRole("button", { name: "Copy to another edition: Scan Tank" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await noSidewaysScroll(page, "the vehicle copy dialog at 320 px");
});

/** Picks the edition on the Classic home and starts a ProtoMech under it; returns the editor's path. */
async function startProtoUnderTheEdition(page: Page, name: string, tons: string): Promise<string> {
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Type", { exact: true }).selectOption({ label: "ProtoMech" });
  await form.getByLabel("Tonnage").selectOption(tons);
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const url = new URL(page.url());
  return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
}

test("pick the edition, build a ProtoMech with BV1, the book's pages and the ammunition bought, and open its sheet", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto(HOME);
  await page.getByLabel("Edition", { exact: true }).selectOption("master-rules-revised");
  const form = page.getByRole("form", { name: "Build a new one" });
  await form.getByLabel("Type", { exact: true }).selectOption({ label: "ProtoMech" });
  await expect(form.getByLabel("Tonnage").locator("option")).toHaveText(["2 tons", "3 tons", "4 tons", "5 tons", "6 tons", "7 tons", "8 tons", "9 tons"]);
  for (const label of ["Year", "Era"]) await expect(form.getByLabel(label)).toHaveCount(0);

  await startProtoUnderTheEdition(page, "Roc", "7");
  await expect(page.getByText("Built under: Master Rules, Revised")).toBeVisible();
  for (const label of ["Year", "Era", "Chassis", "Cockpit", "Armor type"]) await expect(page.getByLabel(label, { exact: true })).toHaveCount(0);
  await expect(page.getByLabel("Myomer Booster")).toHaveCount(0);
  await page.getByLabel("Main gun mount").check();
  await page.getByLabel("Add to Main Gun", { exact: true }).selectOption({ label: "ER Medium Laser" });
  await page.getByRole("button", { name: "Add to Main Gun", exact: true }).click();
  await page.getByLabel("Heat sinks", { exact: true }).fill("5");
  await page.getByLabel("Add to Torso", { exact: true }).selectOption({ label: "Machine Gun" });
  await page.getByRole("button", { name: "Add to Torso", exact: true }).click();
  await page.getByLabel("Shots of ammunition").fill("20");
  await expect(page.getByText("100 kg.")).toBeVisible();
  const figures = page.getByRole("region", { name: "Weight, BV1 (Battle Value 1) and cost" });
  // The figure, worked by hand for this build (a 7 t ProtoMech at the form's Walking MP of 4, no armor, no jump, the ER Medium Laser in the main gun, a Machine Gun with 20 shots in the torso):
  // structure 2 + 7 + 2 + 2 + 4 + 1 = 18, half 9; tonnage 7: 16. Running 6 is +2: factor 1.2 + 0.1 = 1.3; 16 x 1.3 = 20.8. Weapons 108 + 5 + (100 kg of ammunition = 0.1) = 113.1; Speed Factor of 6 is 1.12:
  // 113.1 x 1.12 = 126.672. 20.8 + 126.672 = 147.472, which rounds to 147; Gunnery 4 is x 1.
  await expect(figures.getByTestId("pm-bv")).toHaveText("BV1 147");
  await figures.getByText("How it adds up").click();
  await expect(figures).toContainText("Defensive + Offensive, rounded: 147 (20.8 + 126.672 = 147.472)");
  await expect(figures).toContainText("BattleTech Master Rules, Revised Edition (FanPro), pp. 154-156");
  await expect(figures).toContainText("BattleTech Master Rules, Revised Edition (FanPro), p. 151");
  await expect(page.getByRole("region", { name: "Rules check" })).toContainText("BattleTech Master Rules, Revised Edition, p. 116");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ProtoMech record sheet");
  const sheet = page.getByRole("img", { name: /ProtoMech Point record sheet: Roc/ });
  await expect(sheet.locator("text", { hasText: "Built and played under BattleTech Master Rules, Revised Edition (FanPro 35000)" })).toBeVisible();
  await expect(sheet.locator("text", { hasText: /^BV1:/ })).toBeVisible();
  await expect(page.getByText("The book works out a Battle Value for each ProtoMech, not for a Point")).toBeVisible();
});

test("copy a ProtoMech to Total Warfare and back, from the saved list and from the editor", async ({ page }) => {
  test.setTimeout(150_000);
  await startProtoUnderTheEdition(page, "Relay Proto", "5");
  await page.goto(HOME);
  const row = page.getByRole("listitem").filter({ hasText: "Relay Proto" });
  await expect(row).toContainText("Built under Master Rules, Revised");
  await row.getByRole("button", { name: "Copy to another edition: Relay Proto" }).click();
  const dialog = page.getByRole("dialog", { name: /^Copy Relay Proto to another edition$/ });
  await expect(dialog.getByLabel("Copy to")).toBeFocused();
  await expect(dialog.getByLabel("Copy to").locator("option")).toHaveText(["Core Rulebook (BCR) / TechManual", "Total Warfare / TechManual"]);
  await dialog.getByLabel("Copy to").selectOption("total-warfare");
  await expect(dialog.getByRole("list", { name: "What Total Warfare / TechManual does not have" })).toContainText("A year");
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations, "the ProtoMech copy dialog").toEqual([]);
  await dialog.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay Proto (copy)");
  await expect(page.getByLabel("Rules level")).toBeVisible();
  await expect(page.getByLabel("Year", { exact: true })).toBeVisible();
  await expect(page.getByText("Copy notes")).toBeVisible();

  // And back, from the editor: the copy under Total Warfare is saved, so the button is enabled.
  await page.getByRole("button", { name: "Copy to another edition" }).click();
  const back = page.getByRole("dialog", { name: /^Copy Relay Proto \(copy\) to another edition$/ });
  await back.getByLabel("Copy to").selectOption("master-rules-revised");
  await back.getByRole("button", { name: "Make the copy" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Relay Proto (copy) (copy)");
  await expect(page.getByText("Built under: Master Rules, Revised")).toBeVisible();
  for (const label of ["Year", "Era"]) await expect(page.getByLabel(label)).toHaveCount(0);
});

test("the ProtoMech screens under the edition have no axe violations in either theme and do not scroll sideways at 320 px", async ({ page }) => {
  test.setTimeout(240_000);
  const editor = await startProtoUnderTheEdition(page, "Scan Proto", "7");
  await page.getByLabel("Main gun mount").check();
  await page.getByLabel("Add to Main Gun", { exact: true }).selectOption({ label: "ER Medium Laser" });
  await page.getByRole("button", { name: "Add to Main Gun", exact: true }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const id = new URL(page.url()).searchParams.get("id") ?? "";
  const sheet = `${CLASSIC}/protomech-sheet?id=${encodeURIComponent(id)}`;
  const home = `${CLASSIC}/home`;
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [home, editor, sheet]) {
      await page.goto(`${DEV}${path}`);
      await scan(page, theme, path);
    }
    await page.goto(`${DEV}${editor}`);
    await page.getByRole("button", { name: "Copy to another edition" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await scan(page, theme, "the ProtoMech copy dialog");
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [home, editor, sheet]) {
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    await noSidewaysScroll(page, path);
  }
  await page.goto(`${DEV}${home}`);
  await page.getByRole("button", { name: "Copy to another edition: Scan Proto" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await noSidewaysScroll(page, "the ProtoMech copy dialog at 320 px");
});

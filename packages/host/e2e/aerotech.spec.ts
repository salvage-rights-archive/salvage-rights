import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, expectPage, test } from "./fixtures";

const AERO = "/battletech/aerotech";

/** Builds a bare fighter under an edition (by id) from the home page and returns the editor's path. */
async function startUnit(page: Page, edition: string, name: string, type?: string): Promise<string> {
  await page.goto(`${DEV}${AERO}/home`);
  // The file input is the last thing storage opens for: waiting for it is waiting for the page to be ready.
  await expect(page.getByLabel("Import a file")).toBeEnabled();
  const form = page.getByRole("form", { name: "Build a new unit" });
  await form.getByLabel("Name").fill(name);
  await form.getByLabel("Edition").selectOption(edition);
  // The large craft are Advanced: the form lists a type only at a level that reaches it.
  if (edition === "tw-tm-so" && ["jumpship", "warship", "space-station"].includes(type ?? "")) await form.getByLabel("Rules level").selectOption({ label: "Advanced" });
  if (type !== undefined) await form.getByLabel("Type").selectOption(type);
  // The current rules need a year above Introductory (3060 is in one era); the older books ask for none.
  if (edition === "tw-tm-so") await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  const url = new URL(page.url());
  return `${url.pathname.replace(/^\/salvage-rights/, "")}${url.search}`;
}

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${DEV}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

test("build a fighter in AeroTech (1986) and in the current rules, add a weapon, save and find both on the home page", async ({ page }) => {
  await startUnit(page, "aerotech-1986", "Old Sabre");
  // Nothing of the current rules is on its page.
  await expect(page.getByLabel("Rules level")).toHaveCount(0);
  await expect(page.getByLabel("Type", { exact: true })).toHaveValue("aerospace-fighter");
  await page.getByRole("button", { name: "Add equipment to Nose" }).click();
  await page.getByLabel("Search by name").fill("medium laser");
  await page.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await expect(page.getByRole("button", { name: "Remove Medium Laser" })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rules check" })).toBeVisible();

  await startUnit(page, "tw-tm-so", "New Sabre");
  await expect(page.getByLabel("Rules level")).toBeVisible();
  await page.getByRole("link", { name: /Your AeroTech units/ }).click();
  await expect(page.getByRole("link", { name: "Open Old Sabre" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open New Sabre" })).toBeVisible();
});

test("the AeroTech home and editor have no axe violations in either theme and fit 320 px", async ({ page }) => {
  test.setTimeout(120_000);
  const editor = await startUnit(page, "tw-tm-so", "Scan Sabre");
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [`${AERO}/home`, editor]) {
      await page.goto(`${DEV}${path}`);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `${theme} theme, ${path}`).toEqual([]);
    }
    await page.getByRole("button", { name: "Add equipment to Nose" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme, the picker`).toEqual([]);
    await page.keyboard.press("Escape");
  }
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [`${AERO}/home`, editor]) {
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, path).toBe(widths.client);
    for (const control of await page.locator("button, select, input:not([type=file]):not([type=checkbox]), a.bt-button").all()) {
      const box = await control.boundingBox();
      if (box) expect(box.height, `${path}: ${(await control.textContent())?.slice(0, 30) ?? ""}`).toBeGreaterThanOrEqual(43.5);
    }
  }
});

test("the editor's Battle Value and cost panel shows both figures with their breakdowns, has no axe violations in either theme and fits 320 px", async ({ page }) => {
  test.setTimeout(150_000);
  const editor = await startUnit(page, "tw-tm-so", "Value Sabre");
  await page.getByRole("button", { name: "Add equipment to Nose" }).click();
  await page.getByLabel("Search by name").fill("medium laser");
  await page.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  const openPanel = async () => {
    const panel = page.getByRole("region", { name: "Battle Value and cost" });
    await expectPage(panel.getByTestId("bv-total")).toHaveText(/^\d[\d,]*$/);
    await expect(panel.getByTestId("cost-total")).toHaveText(/^\d[\d,.]* C-bills$/);
    await panel.getByRole("button", { name: "Show Battle Value breakdown" }).click();
    await panel.getByRole("button", { name: "Show cost breakdown" }).click();
    await expect(panel.getByText("Defensive battle rating")).toBeVisible();
    await expect(panel.getByText("Final multiplier")).toBeVisible();
    await expect(panel.getByText(/TechManual Battle Value v4\.1/)).toBeVisible();
  };
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${DEV}${editor}`);
    await openPanel();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme`).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${DEV}${editor}`);
  await openPanel();
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

test("a fighter's sheet opens from the editor, prints as one page, has no axe violations in either theme and fits 320 px", async ({ page }) => {
  test.setTimeout(180_000);
  await startUnit(page, "tw-tm-so", "Print Sabre");
  await page.getByRole("button", { name: "Add equipment to Nose" }).click();
  await page.getByLabel("Search by name").fill("medium laser");
  await page.getByRole("button", { name: /^Medium Laser/ }).first().click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Print Sabre record sheet");
  const sheet = page.getByRole("img", { name: "Print Sabre aerospace fighter record sheet" });
  await expect(sheet).toBeVisible();
  await expect(sheet.locator("text", { hasText: /Medium Laser$/ })).toBeVisible();
  const path = new URL(page.url()).pathname.replace(/^\/salvage-rights/, "") + new URL(page.url()).search;

  // Print: only the sheet, on one Letter page.
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("button", { name: "Print" })).toBeHidden();
  await expect(sheet).toBeVisible();
  const pdf = await page.pdf({ format: "Letter", printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
  await page.emulateMedia({ media: "screen" });

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme, the sheet`).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${DEV}${path}`);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

test("a DropShip and a WarShip are built, checked and printed: editor and sheet have no axe violations in either theme and fit 320 px", async ({ page }) => {
  test.setTimeout(240_000);
  const paths: string[] = [];
  for (const [type, name, sheetName, weapon] of [
    ["dropship", "Leopard Test", "Leopard Test aerodyne civilian dropship record sheet", "medium laser"],
    ["warship", "Mjolnir Test", "Mjolnir Test warship record sheet", "NAC/10"],
  ] as const) {
    const editor = await startUnit(page, "tw-tm-so", name, type);
    await page.getByRole("button", { name: "Add equipment to Nose" }).click();
    await page.getByLabel("Search by name").fill(weapon);
    await page.getByRole("button", { name: new RegExp(`^${weapon}`, "i") }).first().click();
    if (type === "warship") {
      // A ship system (hidden below Advanced) and the cost it adds: the editor shows the cost, and the sheet prints it with its unit.
      await page.getByLabel("Rules level").selectOption("advanced");
      await page.getByLabel("Grav deck (100 to 250 m)").fill("1");
      await expect(page.getByTestId("cost-total")).toHaveText(/^\d[\d,.]* C-bills$/);
    }
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await expect(page.getByText("Saved.")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Rules check" })).toBeVisible();
    await page.getByRole("link", { name: "Record sheet" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(`${name} record sheet`);
    await expect(page.getByRole("img", { name: sheetName })).toBeVisible();
    if (type === "warship") await expect(page.getByRole("img", { name: sheetName }).locator("text", { hasText: /C-bills$/ })).toBeVisible();
    paths.push(editor, new URL(page.url()).pathname.replace(/^\/salvage-rights/, "") + new URL(page.url()).search);
  }
  // Print: only the sheet, on one Letter page.
  await page.emulateMedia({ media: "print" });
  expect((await page.pdf({ format: "Letter", printBackground: true })).toString("latin1").match(/\/Type\s*\/Page[^s]/g)).toHaveLength(1);
  await page.emulateMedia({ media: "screen" });
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of paths) {
      await page.goto(`${DEV}${path}`);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `${theme} theme, ${path}`).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of paths) {
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, path).toBe(widths.client);
  }
});

test("the Classic home offers an aerospace unit that opens the AeroTech editor, and links to the AeroTech home", async ({ page }) => {
  await page.goto(`${DEV}/battletech/classic/home`);
  await expectPage(page.getByLabel("Import a file", { exact: true })).toBeEnabled();
  const form = page.getByRole("form", { name: "Build a new one" });
  await form.getByLabel("Name").fill("Classic Door");
  await form.getByLabel("Type").selectOption("aero:aerospace-fighter");
  await form.getByLabel("Year").fill("3060");
  await form.getByRole("button", { name: "Start building" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Classic Door" })).toBeVisible();
  await expect(page.getByText("Built under: Total Warfare / TechManual / Strategic Operations")).toBeVisible();
  await page.goto(`${DEV}/battletech/classic/home`);
  await page.getByRole("link", { name: "Go to the AeroTech home" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "BattleTech: AeroTech" })).toBeVisible();
});

test("patchwork armor on a fighter: hidden at Standard, offered at Advanced from 3075, an armor type on the aft arc shows in the editor and on the sheet; axe clean in both themes, no sideways scroll at 320 px", async ({ page }) => {
  test.setTimeout(180_000);
  const editor = await startUnit(page, "tw-tm-so", "Patch Sabre");
  await expect(page.getByText("Patchwork armor", { exact: true })).toBeHidden();
  await page.getByLabel("Rules level").selectOption("advanced");
  await page.getByLabel("Year", { exact: true }).fill("3080");
  await page.getByText("Patchwork armor", { exact: true }).click();
  await page.getByLabel("Aft armor type").selectOption("anti-penetrative-ablation");
  await page.getByLabel("Aft armor points").fill("12");
  await expect(page.getByText("1 slot, 1 ton", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Patch Sabre record sheet");
  const sheet = page.getByRole("img", { name: "Patch Sabre aerospace fighter record sheet" });
  await expect(sheet.locator("text", { hasText: "Anti-Penetrative Ablation" })).toBeVisible();
  const sheetPath = new URL(page.url()).pathname.replace(/^\/salvage-rights/, "") + new URL(page.url()).search;

  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of [editor, sheetPath]) {
      await page.goto(`${DEV}${path}`);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (path === editor) await expect(page.getByLabel("Aft armor type")).toHaveValue("anti-penetrative-ablation");
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `${theme} theme, ${path}`).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [editor, sheetPath]) {
    await page.goto(`${DEV}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, path).toBe(widths.client);
  }
});

test("fighter armor of the Advanced Armor Table: vehicular stealth is hidden at Standard and offered from 3084 at Experimental, asks for an ECM suite, and the editor is axe clean in both themes and fits 320 px", async ({ page }) => {
  test.setTimeout(180_000);
  const editor = await startUnit(page, "tw-tm-so", "Stealth Sabre");
  const types = page.getByLabel("Armor type", { exact: true });
  await expect(types.locator("option[value=vehicular-stealth]")).toHaveCount(0);
  await page.getByLabel("Rules level").selectOption("experimental");
  await page.getByLabel("Year", { exact: true }).fill("3090");
  await types.selectOption("vehicular-stealth");
  await expect(page.getByText(/Vehicular stealth armor needs a working ECM suite/)).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    await page.goto(`${DEV}${editor}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByLabel("Armor type", { exact: true })).toHaveValue("vehicular-stealth");
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations, `${theme} theme`).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${DEV}${editor}`);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

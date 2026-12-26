import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { DEV, expect, expectPage, importMech, test, openTab } from "./fixtures";

/** Open ground, nine hexes square: Red starts along the top row and Blue along the bottom. */
const OPEN_GROUND = {
  name: "Open field",
  columns: 9,
  rows: 9,
  hexes: Array.from({ length: 81 }, () => ({ terrain: "clear", elevation: 0 })),
  deploy: [1, 9].map((row, side) => ({ name: side === 0 ? "Red" : "Blue", hexes: Array.from({ length: 9 }, (_, index) => ({ column: index + 1, row })) })),
  notes: "",
};

const STARDATE = ["Clubbing", "Infantry against", "Mech salvage", "Ejection", "Air spotting"];

const narrow = async (page: Page): Promise<void> => {
  await page.setViewportSize({ width: 320, height: 700 });
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 1280, height: 900 });
};

test("the optional rules of Stardate play on the map board, down to an air strike", async ({ page }) => {
  test.setTimeout(180_000);
  await importMech(page, DEV);
  await page.goto(`${DEV}/battletech/classic/map-board`);
  const mech = page.getByLabel("Unit", { exact: true }).locator("option").nth(1);
  await expectPage(mech).toBeAttached();
  await page.getByLabel("Load a map file").setInputFiles({ name: "open.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(OPEN_GROUND)) });
  await expectPage(page.getByLabel("Map", { exact: true })).toHaveValue("Open field");
  await page.getByLabel("Unit", { exact: true }).selectOption((await mech.getAttribute("value")) ?? "");
  for (const [side, row, facing] of [["0", 1, "3"], ["1", 9, "0"]] as const) {
    await page.getByLabel("Side", { exact: true }).selectOption(side);
    await page.getByLabel("Facing", { exact: true }).selectOption(facing);
    await page.locator(`[data-hex="5,${String(row)}"]`).click();
    await expectPage(page.locator(`[data-unit="5,${String(row)}"]`)).toHaveCount(1);
    // A side puts its units down in its own turn.
    await page.getByRole("button", { name: /^End (the )?turn/ }).click();
  }
  await openTab(page, "Optional rules");
  for (const label of STARDATE) await page.getByRole("checkbox", { name: new RegExp(label) }).first().check();
  await openTab(page, "Units");
  await expectPage(page.getByRole("button", { name: /^Eject: / }).first()).toBeVisible();

  // Red calls, takes the fastest fighter it is offered, and passes turns until that fighter is over the field.
  await openTab(page, "Air strikes");
  await page.getByRole("button", { name: "Call an air strike for Red" }).click();
  const fighter = page.getByLabel("Fighter", { exact: true });
  await expectPage(fighter).toBeVisible();
  await fighter.selectOption({ label: "F-10 Cheetah, 25 tons, thrust 12" });
  await page.getByRole("button", { name: "Add this fighter" }).click();
  await narrow(page);
  await page.getByRole("button", { name: "Send the fighters" }).click();
  await expectPage(page.getByRole("list", { name: "Fighters called" })).toContainText("Red: F-10 Cheetah, no bombs, arrives on turn");
  const send = page.getByRole("button", { name: "Send it in" });
  // At most 60 Distance Points at thrust 12: 5 turns of each side.
  await openTab(page, "Units");
  for (let half = 0; half < 10; half += 1) await page.getByRole("button", { name: /^End (the )?turn/ }).click();
  await openTab(page, "Air strikes");
  await expectPage(send).toBeVisible();
  await page.getByLabel("Hex, column", { exact: true }).fill("5");
  await page.getByLabel("Row", { exact: true }).fill("9");
  await page.getByLabel("Flying toward", { exact: true }).selectOption("3");
  await narrow(page);
  await send.click();
  await expectPage(page.getByRole("region", { name: "Air strikes" })).toContainText("F-10 Cheetah strikes at column 5, row 9, flying south");
  await expectPage(page.getByRole("region", { name: "Air strikes" })).toContainText("Gunnery 4 + striking 2 = 6");
  await expect(send).toHaveCount(0);
});

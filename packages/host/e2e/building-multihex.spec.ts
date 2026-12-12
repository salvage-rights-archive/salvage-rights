import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, test } from "./fixtures";

const HOME = `${DEV}/battletech/classic/home?type=building`;

test("build a three-hex, two-level fortress, save it, print its sheet and export it for MegaMekLab; a fence is refused", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    (window as unknown as { printed: number }).printed = 0;
    window.print = () => {
      (window as unknown as { printed: number }).printed += 1;
    };
  });
  await page.goto(HOME);
  await expectPage(page.getByRole("heading", { name: "Gun emplacements and buildings" })).toBeVisible();
  const form = page.getByRole("form", { name: "New building" });
  await form.getByLabel("Building name").fill("Bastion");
  await form.getByLabel("Building model").fill("One");
  await form.getByLabel("Building classification").selectOption("fortress");
  await form.getByRole("button", { name: "Create building" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: /Bastion/ })).toBeVisible();

  // Structure: two levels and two more hexes from the picker.
  await page.getByLabel("Levels", { exact: true }).fill("2");
  const picker = page.getByRole("group", { name: "Hexes covered" });
  await picker.getByRole("button", { name: /^Add a hex at/ }).first().click();
  await picker.getByRole("button", { name: /^Add a hex at/ }).first().click();
  await expect(page.getByText(/Hexes covered: 3/)).toBeVisible();

  // A laser in the second hex on the second level.
  await page.getByLabel("In hex").selectOption({ value: "1" });
  await page.getByLabel("On level").selectOption({ value: "1" });
  await page.getByLabel("Add an item").selectOption({ label: "Large Laser (IS, 5 t)" });
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Remove Large Laser/ })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Hex 2, level 2" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rules check" })).toBeVisible();

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  // Export: a fortress is a class MegaMek holds.
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download for MegaMekLab (.blk)" }).click();
  expect((await downloading).suggestedFilename()).toMatch(/\.blk$/);

  // Sheet and print.
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Bastion One record sheet" })).toBeVisible();
  await expect(page.getByRole("img", { name: /record sheet/ })).toBeVisible();
  await page.getByRole("button", { name: "Print" }).click();
  expect(await page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);

  // A fence is a class MegaMek lacks: the download is refused with the reason and no file comes.
  await page.goto(HOME);
  const again = page.getByRole("form", { name: "New building" });
  await again.getByLabel("Building name").fill("Picket");
  await again.getByLabel("Building classification").selectOption("fence");
  await again.getByRole("button", { name: "Create building" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: /Picket/ })).toBeVisible();
  await page.getByRole("button", { name: "Download for MegaMekLab (.blk)" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /MegaMek/ })).toBeVisible();
});

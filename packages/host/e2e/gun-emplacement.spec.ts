import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, test } from "./fixtures";

const HOME = `${DEV}/battletech/classic/home`;

test("build a gun emplacement, save it, open its record sheet, print it and export it for MegaMekLab", async ({ page }) => {
  test.setTimeout(150_000);
  await page.addInitScript(() => {
    (window as unknown as { printed: number }).printed = 0;
    window.print = () => {
      (window as unknown as { printed: number }).printed += 1;
    };
  });
  await page.goto(HOME);
  await expectPage(page.getByRole("heading", { name: "Gun emplacements and buildings" })).toBeVisible();
  const form = page.getByRole("form", { name: "New gun emplacement" });
  await form.getByLabel("Gun emplacement name").fill("Scan Battery");
  await form.getByLabel("Gun emplacement model").fill("A");
  await form.getByLabel("Gun emplacement type").selectOption("heavy");
  await form.getByRole("button", { name: "Create gun emplacement" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: /Scan Battery/ })).toBeVisible();

  // Structure: a CF, four tons of Inner Sphere armor under it, and a laser from the picker.
  await page.getByLabel("Construction Factor").fill("80");
  await page.getByLabel("Armor, tons").fill("4");
  await page.getByLabel("Add an item").selectOption({ label: "Large Laser (IS, 5 t)" });
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Remove Large Laser/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Rules check" })).toBeVisible();
  await expect(page.getByText(/not printed for a building/)).toBeVisible();

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  // Export: the file MegaMekLab reads.
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download for MegaMekLab (.blk)" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/\.blk$/);

  // Sheet and print.
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Scan Battery A record sheet" })).toBeVisible();
  await expect(page.getByRole("img", { name: /record sheet/ })).toBeVisible();
  await page.getByRole("button", { name: "Print" }).click();
  expect(await page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);

  // Back on the home it is on the shelf.
  await page.goto(HOME);
  await expectPage(page.getByRole("link", { name: /^Open Scan Battery/ })).toBeVisible();
});

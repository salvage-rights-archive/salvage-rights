import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, test } from "./fixtures";

const HOME = `${DEV}/battletech/classic/home?type=building`;

test("build a mobile fortress, give it motive and power systems, save it, print its sheet; the MegaMek download is refused", async ({ page }) => {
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
  await form.getByLabel("Building name").fill("Rolling Keep");
  await form.getByLabel("Building model").fill("One");
  await form.getByLabel(/Mobile structure \(it moves/).check();
  await form.getByLabel("Building classification").selectOption("fortress");
  await form.getByRole("button", { name: "Create building" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: /Rolling Keep/ })).toBeVisible();

  // Motive and power systems: internal combustion at 1.5 MP over 400 km.
  await expect(page.getByRole("heading", { name: "Motive and power systems" })).toBeVisible();
  await page.getByLabel("Power system", { exact: true }).selectOption("ice");
  await page.getByLabel("Maximum MP").fill("1.5");
  await page.getByLabel("Operating range, km").fill("400");
  await expect(page.getByText(/Movement: 1.5 MP maximum/)).toBeVisible();

  // A medium laser: a Heavy weapon a Fortress may carry; internal combustion power wants heat sinks and says so.
  await page.getByLabel("Add an item").selectOption({ label: "Medium Laser (IS, 1 t)" });
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Remove Medium Laser/ })).toBeVisible();
  await expect(page.getByText(/no free heat sinks/)).toBeVisible();
  await expect(page.getByText(/the procedure printed for mobile structures/)).toBeVisible();

  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  // Export: MegaMek has no mobile structures, so no file comes and the reason is given.
  await page.getByRole("button", { name: "Download for MegaMekLab (.blk)" }).click();
  await expect(page.getByRole("alert").filter({ hasText: /no mobile structures/ })).toBeVisible();

  // Sheet and print: the motive type and MP are on it.
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Rolling Keep One record sheet" })).toBeVisible();
  const sheet = page.getByRole("img", { name: /record sheet/ });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText(/Motive type: Ground/)).toBeVisible();
  await expect(sheet.getByText(/MP: 1.5/)).toBeVisible();
  await page.getByRole("button", { name: "Print" }).click();
  expect(await page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, test } from "./fixtures";

const HOME = `${DEV}/battletech/classic/home?type=building`;

test("build a Manual gun emplacement, see its weight and cost, move it to CityTech, print the sheet; no MegaMek file is offered", async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    (window as unknown as { printed: number }).printed = 0;
    window.print = () => {
      (window as unknown as { printed: number }).printed += 1;
    };
  });
  await page.goto(HOME);
  await expectPage(page.getByRole("heading", { name: "Gun emplacements and buildings" })).toBeVisible();
  const form = page.getByRole("form", { name: "A building under an older edition" });
  await form.getByLabel("Older edition").selectOption("manual-1987");
  await form.getByLabel("Older building name").fill("Gate Battery");
  await form.getByLabel("Older building model").fill("One");
  await form.getByLabel("Older building kind").selectOption("gun-emplacement");
  await form.getByLabel("Older building CF").fill("60");
  await form.getByRole("button", { name: "Create older building" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: /Gate Battery/ })).toBeVisible();

  // CF 60 is a heavy building; its structure and walls come from the Manual's formulas, and a large laser in the turret asks for a power plant.
  await expect(page.getByText("Type: Heavy")).toBeVisible();
  await page.getByLabel("Add an item").selectOption({ label: "Large Laser (5 t)" });
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("checkbox", { name: "Large Laser in the turret" }).check();
  await expect(page.getByText(/of 60 tons/)).toBeVisible();
  await expect(page.getByText(/make 8 heat points/)).toBeVisible();
  await page.getByLabel("Heat sinks").fill("8");
  await expect(page.getByText(/C-bills/).first()).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  // The edition can be changed in the editor: CityTech prints no weights and no cost.
  await page.getByLabel("Edition").selectOption("second-edition");
  await expect(page.getByText(/prints no construction weights and no cost/)).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved.")).toBeVisible();

  // Sheet and print.
  await page.getByRole("link", { name: "Record sheet" }).click();
  await expectPage(page.getByRole("heading", { level: 1, name: "Gate Battery One record sheet" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Construction Factor" })).toBeVisible();
  await page.getByRole("button", { name: "Print" }).click();
  expect(await page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);

  // The shelf lists it with its sheet and offers no MegaMek download.
  await page.goto(HOME);
  await expect(page.getByRole("link", { name: "Record sheet for Gate Battery One" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Download for MegaMekLab \(\.blk\): Gate Battery/ })).toHaveCount(0);
});

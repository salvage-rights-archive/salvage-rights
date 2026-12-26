// The Second Edition's ready-made list in the browser: the 1985 book's fourteen sample 'Mechs and CityTech's six more 'Mechs and six vehicles,
// on the Classic home under that edition alone, grouped under the book that prints them. A 'Mech is taken into Your 'Mechs as a design of the
// edition, OFFICIAL with its page named; the home is scanned with axe at 320 px.
import AxeBuilder from "@axe-core/playwright";
import { CLASSIC, DEV, expect, expectPage, openTab, test } from "./fixtures";

const HOME = `${DEV}${CLASSIC}/home`;

test("the Second Edition lists its book's sample 'Mechs and CityTech's units under their books; a 'Mech is taken into Your 'Mechs and the home is scanned at 320 px", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(HOME);
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Classic BattleTech");
  await expectPage(page.getByText("No 'Mechs saved yet.")).toBeVisible();
  await expect(page.locator(".bt-ready")).toHaveCount(0);

  await page.getByLabel("Edition", { exact: true }).selectOption("second-edition");
  const ready = page.locator(".bt-ready");
  await openTab(page, "Ready-made");
  await expectPage(ready.getByRole("heading", { level: 3, name: /ready-made units/ })).toBeVisible();

  // Fourteen 'Mechs under the 1985 book and six under CityTech: the 'Mech page lists 'Mechs only (the six vehicles are on the vehicle page). Each row is OFFICIAL.
  await expect(ready.getByRole("listitem", { includeHidden: true })).toHaveCount(20);
  await expect(ready.getByRole("listitem", { includeHidden: true }).filter({ hasNotText: "OFFICIAL" })).toHaveCount(0);
  await expect(ready.getByRole("region", { name: "BattleTech (Second Edition)" }).getByRole("listitem", { includeHidden: true })).toHaveCount(14);
  const cityTech = ready.getByRole("region", { name: "CityTech" });
  await expect(cityTech.getByRole("listitem", { includeHidden: true })).toHaveCount(6);
  await expect(cityTech.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Condor" })).toHaveCount(0);
  await expect(cityTech.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Wheeled Scout" })).toHaveCount(0);

  const locust = ready.getByRole("region", { name: "BattleTech (Second Edition)" }).getByRole("listitem", { includeHidden: true }).filter({ hasText: "LCT-1V Locust" });
  await expect(locust).toContainText("p. 40, OFFICIAL");
  await locust.getByRole("button", { name: "Add LCT-1V Locust" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added Locust to your 'Mechs." })).toBeVisible();
  await openTab(page, "Your 'Mechs");
  const taken = page.getByRole("region", { name: "Your 'Mechs" }).locator("li").filter({ hasText: "Locust LCT-1V" });
  await expect(taken).toHaveCount(1);
  await expect(taken).toContainText("20 tons");
  await expect(taken).toContainText("OFFICIAL");

  // The vehicle page lists CityTech's six vehicles, and no 'Mech.
  await page.goto(`${HOME}?type=vehicle`);
  await openTab(page, "Ready-made");
  const vehicles = page.locator(".bt-ready");
  await expectPage(vehicles.getByRole("heading", { level: 3, name: /ready-made units/ })).toBeVisible();
  await expect(vehicles.getByRole("listitem", { includeHidden: true })).toHaveCount(6);
  await expect(vehicles.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Wheeled Scout, p. 44" })).toHaveCount(1);
  await expect(vehicles.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Condor, p. 43" })).toHaveCount(1);
  await expect(vehicles.getByRole("listitem", { includeHidden: true }).filter({ hasText: "Locust" })).toHaveCount(0);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(widths.scroll).toBe(widths.client);
});

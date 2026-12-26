import type { Page } from "@playwright/test";
import { LAZY_PAGE_MS, addGame, expect, expectPage, test as base } from "./fixtures";
import { openTestSite } from "./test-site";
import type { TestSite } from "./test-site";

// The wrapper and two games on one site (docs/game-apps.md). Offline workers are checked in Chromium, as in pwa.spec.ts.
const test = base.extend<{ site: TestSite }>({
  // eslint-disable-next-line no-empty-pattern
  site: async ({}, provide) => {
    const site = await openTestSite();
    await provide(site);
    await site.close();
  },
});
test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "the offline worker is checked in Chromium");
});

/** Keeps the wrapper and both games on the device. */
const installAll = async (page: Page, site: TestSite) => {
  await page.goto(`${site.url}/`);
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller?.scriptURL), { timeout: LAZY_PAGE_MS }).toBe(`${site.url}/sw.js`);
  await addGame(page, site.url, "Yard One");
  await addGame(page, site.url, "Yard Two");
};
const caches = (page: Page, prefix: string) => page.evaluate(async (start) => (await window.caches.keys()).filter((name) => name.startsWith(start)), prefix);
const gameHeading = (page: Page, words: string) => expect(page.getByRole("heading", { level: 1 })).toHaveText(words);

test("a new version of the wrapper leaves the games' offline copies alone, and the other way round", async ({ page, context, site }) => {
  await installAll(page, site);
  const [one, two] = [await caches(page, "sr-app:yard-one:"), await caches(page, "sr-app:yard-two:")];
  const wrapper = await caches(page, "sr-shell-");
  expect([one.length, two.length, wrapper.length]).toEqual([1, 1, 1]);

  site.update("wrapper", "second");
  await page.goto(`${site.url}/`);
  await Promise.all([page.waitForEvent("load"), page.getByRole("button", { name: "Reload" }).click()]);
  await expect.poll(() => caches(page, "sr-shell-")).not.toEqual(wrapper);
  await expect.poll(async () => (await caches(page, "sr-shell-")).length).toBe(1);
  expect(await caches(page, "sr-app:")).toEqual([...one, ...two]);
  const renewed = await caches(page, "sr-shell-");

  site.update("yard-one", "second");
  await page.goto(`${site.url}/yard-one/`);
  await page.evaluate(async (scope) => {
    const registration = await navigator.serviceWorker.getRegistration(scope);
    await registration?.update();
  }, `${site.url}/yard-one/`);
  await expect
    .poll(async () => {
      await page.evaluate(async (scope) => {
        (await navigator.serviceWorker.getRegistration(scope))?.waiting?.postMessage("SKIP_WAITING");
      }, `${site.url}/yard-one/`);
      return caches(page, "sr-app:yard-one:");
    })
    .not.toContain(one[0]);
  expect(await caches(page, "sr-app:yard-two:")).toEqual(two);
  expect(await caches(page, "sr-shell-")).toEqual(renewed);

  await context.setOffline(true);
  await page.goto(`${site.url}/yard-one/`);
  await gameHeading(page, "yard-one second");
  await page.goto(`${site.url}/yard-two/some/page`);
  await gameHeading(page, "yard-two first");
  await page.goto(`${site.url}/about`);
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("About Salvage Rights");
  await context.setOffline(false);
});

test("resetting the wrapper leaves the games on the device", async ({ page, context, site }) => {
  await installAll(page, site);
  const before = await caches(page, "sr-app:");
  await page.goto(`${site.url}/about`);
  await Promise.all([page.waitForEvent("load"), page.getByRole("button", { name: "Reset the app cache" }).click()]);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await caches(page, "sr-app:")).toEqual(before);
  await context.setOffline(true);
  await page.goto(`${site.url}/yard-one/`);
  await gameHeading(page, "yard-one first");
  await context.setOffline(false);
});

test("a deep link opens the app it belongs to, on a first visit and with the wrapper installed", async ({ page, site }) => {
  const deep = `${site.url}/yard-two/units/7`;
  await page.goto(deep);
  await gameHeading(page, "yard-two first");
  await expect(page.locator("#address")).toHaveText(new URL(deep).pathname);
  await page.goto(`${site.url}/about/images`);
  await expectPage(page.getByRole("heading", { level: 1 })).toHaveText("Images");

  // The wrapper's worker is in charge of the site now, and this game was never added.
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null), { timeout: LAZY_PAGE_MS }).toBe(true);
  await page.goto(`${site.url}/yard-one/units/7`);
  await gameHeading(page, "yard-one first");
  await expect(page.locator("#address")).toHaveText(new URL(`${site.url}/yard-one/units/7`).pathname);
});

test("a host that answers a game's address with the wrapper's page still opens the game there", async ({ page, site }) => {
  const front = await page.request.get(`${site.url}/`);
  await page.route(/\/yard-one(\/units.*)?$/, (route) => route.fulfill({ response: front }));
  await page.goto(`${site.url}/yard-one/units/7?x=1`);
  await gameHeading(page, "yard-one first");
  await expect(page.locator("#address")).toHaveText(`${new URL(site.url).pathname}/yard-one/units/7?x=1`);
  await page.goto(`${site.url}/yard-one`);
  await gameHeading(page, "yard-one first");
});

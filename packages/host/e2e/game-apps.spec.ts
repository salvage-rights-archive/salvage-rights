import type { Page } from "@playwright/test";
import { CLASSIC, LAZY_PAGE_MS, expect, expectPage, test as base } from "./fixtures";
import { GAMES, openGameSite } from "./game-site";
import type { GameSite } from "./game-site";

// The wrapper and two games on one site (docs/game-apps.md). Offline workers are checked in Chromium, as in pwa.spec.ts.
const test = base.extend<{ site: GameSite }>({
  // eslint-disable-next-line no-empty-pattern
  site: async ({}, provide) => {
    const site = await openGameSite();
    await provide(site);
    await site.close();
  },
});
test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "the offline worker is checked in Chromium");
});

/** Opens an app and waits until the worker in charge of the page is that app's own. */
async function install(page: Page, url: string): Promise<void> {
  await page.goto(`${url}/`);
  await expect
    .poll(async () => {
      const inCharge = await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL);
      // A game's page is in its own worker's charge from the next load on.
      if (inCharge !== `${url}/sw.js`) await page.reload();
      return inCharge;
    }, { timeout: LAZY_PAGE_MS })
    .toBe(`${url}/sw.js`);
}
const installAll = async (page: Page, site: GameSite) => {
  for (const url of [site.url, ...GAMES.map((id) => `${site.url}/${id}`)]) await install(page, url);
};
const caches = (page: Page, prefix: string) => page.evaluate(async (start) => (await window.caches.keys()).filter((name) => name.startsWith(start)), prefix);
const gameHeading = (page: Page, words: string) => expect(page.getByRole("heading", { level: 1 })).toHaveText(words);

test("a new version of the wrapper leaves the games' offline copies alone, and the other way round", async ({ page, context, site }) => {
  site.addGames();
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
  await page.goto(`${site.url}${CLASSIC}/home`);
  await expectPage(page.getByRole("heading", { level: 1 })).not.toHaveText("Nothing here");
  await context.setOffline(false);
});

test("resetting the wrapper leaves the games on the device", async ({ page, context, site }) => {
  site.addGames();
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
  site.addGames();
  const deep = `${site.url}/yard-two/units/7`;
  await page.goto(deep);
  await gameHeading(page, "yard-two first");
  await expect(page.locator("#address")).toHaveText(new URL(deep).pathname);
  await page.goto(`${site.url}${CLASSIC}/home`);
  await expectPage(page.getByRole("heading", { level: 1 })).not.toHaveText("Nothing here");
  expect(new URL(page.url()).pathname).toBe(new URL(`${site.url}${CLASSIC}/home`).pathname);

  // The wrapper's worker is in charge of the site now, and this game was never opened.
  await install(page, site.url);
  await page.goto(`${site.url}/yard-one/units/7`);
  await gameHeading(page, "yard-one first");
  await expect(page.locator("#address")).toHaveText(new URL(`${site.url}/yard-one/units/7`).pathname);
});

test("a copy installed before the games came takes the update and then opens them", async ({ page, site }) => {
  await install(page, site.url);
  site.addGames();
  await page.goto(`${site.url}/`);
  await Promise.all([page.waitForEvent("load"), page.getByRole("button", { name: "Reload" }).click()]);
  await expect(page.getByText("A new version is ready.")).toHaveCount(0);
  await expect.poll(async () => (await caches(page, "sr-shell-")).length).toBe(1);
  await page.goto(`${site.url}/yard-one/`);
  await gameHeading(page, "yard-one first");
});

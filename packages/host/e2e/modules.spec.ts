import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { addGame, expect, expectPage, gamesShown, test as base } from "./fixtures";
import { openTestSite } from "./test-site";
import type { TestSite } from "./test-site";

// Adding, trying, updating and removing games. Offline workers are checked in Chromium, as in pwa.spec.ts.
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

const card = (page: Page, name: string) => page.getByTestId("game-card").filter({ has: page.getByRole("heading", { name }) });
const heading = (page: Page) => page.getByRole("heading", { level: 1 });
const databases = (page: Page) => page.evaluate(async () => (await indexedDB.databases()).map((one) => one.name ?? "").sort());
const gameCaches = (page: Page) => page.evaluate(async () => (await caches.keys()).filter((name) => name.startsWith("sr-app:")));

/** Saves something the way a game does: in its database, in its downloads and in the browser's small storage. */
const saveWork = (page: Page) =>
  page.evaluate(async () => {
    for (const name of ["yard-one", "yard-books"]) {
      const db = await new Promise<IDBDatabase>((done) => {
        const request = indexedDB.open(`salvage-rights:${name}`, 1);
        request.onupgradeneeded = () => request.result.createObjectStore("kv");
        request.onsuccess = () => {
          done(request.result);
        };
      });
      await new Promise<void>((done) => {
        const change = db.transaction("kv", "readwrite");
        change.objectStore("kv").put({ made: "by hand" }, "unit:1");
        change.oncomplete = () => {
          done();
        };
      });
      db.close();
    }
    localStorage.setItem("yard-choice", "1");
  });

test("a version that was still waiting when the browser closed starts the next time", async ({ playwright, site }) => {
  // Chrome then has only the waiting worker, and by itself starts it no sooner than a page of the game is opened.
  const profile = mkdtempSync(join(tmpdir(), "sr-profile-"));
  const openBrowser = () => playwright.chromium.launchPersistentContext(profile);
  try {
    const before = await openBrowser();
    const page = await before.newPage();
    await addGame(page, site.url, "Yard One");
    const open = await before.newPage();
    await open.goto(`${site.url}/yard-one/`);
    site.update("yard-one", "second");
    await page.goto(`${site.url}/modules`);
    await expectPage(card(page, "Yard One").getByText("A new version is ready.")).toBeVisible();
    await before.close();

    const after = await openBrowser();
    const again = await after.newPage();
    await again.goto(`${site.url}/modules`);
    await expectPage(card(again, "Yard One").getByText("On this device. Works without a connection.")).toBeVisible();
    expect(await gameCaches(again)).toHaveLength(1);
    await after.close();
  } finally {
    rmSync(profile, { recursive: true, force: true });
  }
});

test("a visitor tries a game, adds it, and has it on the front page and offline", async ({ page, context, site }) => {
  await page.goto(`${site.url}/`);
  await gamesShown(page);
  await page.getByRole("link", { name: "Try Yard One without adding it" }).click();
  await expect(heading(page)).toHaveText("yard-one first");
  expect(await gameCaches(page)).toEqual([]);

  await page.goto(`${site.url}/`);
  await page.getByRole("button", { name: "Add Yard One" }).click();
  await expectPage(page.getByTestId("game-tile")).toHaveCount(1);
  await expect(page.getByTestId("game-tile")).toContainText("Yard One");
  await expect(page.getByTestId("game-card")).toHaveCount(0);
  expect(await gameCaches(page)).toHaveLength(1);

  await context.setOffline(true);
  await page.goto(`${site.url}/`);
  await expectPage(page.getByTestId("game-tile")).toBeVisible();
  // The picture on the tile is the front page's own copy, so it is there too.
  await expect.poll(() => page.getByTestId("game-tile").getByRole("img").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await page.getByTestId("game-tile").click();
  await expect(heading(page)).toHaveText("yard-one first");
  await context.setOffline(false);
});

test("a new version of a game waits while one of its pages is open, and starts when the player says so", async ({ page, context, site }) => {
  await addGame(page, site.url, "Yard One");
  const open = await context.newPage();
  await open.goto(`${site.url}/yard-one/`);
  site.update("yard-one", "second");
  await page.goto(`${site.url}/modules`);
  const one = card(page, "Yard One");
  await expectPage(one.getByText("A new version is ready.")).toBeVisible();
  await open.reload();
  await expect(heading(open)).toHaveText("yard-one first");

  await page.goto(`${site.url}/`);
  await page.getByRole("link", { name: "A new version of Yard One is ready" }).click();
  await one.getByRole("button", { name: "Update Yard One" }).click();
  await expect(one.getByText("On this device. Works without a connection.")).toBeVisible();
  await open.reload();
  await expect(heading(open)).toHaveText("yard-one second");
});

test("a new version of a game that is not open starts by itself", async ({ page, site }) => {
  await addGame(page, site.url, "Yard One");
  const [before] = await gameCaches(page);
  site.update("yard-one", "second");
  await page.goto(`${site.url}/modules`);
  await expect.poll(() => gameCaches(page)).not.toContain(before);
  await expect(card(page, "Yard One").getByText("On this device. Works without a connection.")).toBeVisible();
  await page.goto(`${site.url}/yard-one/`);
  await expect(heading(page)).toHaveText("yard-one second");
});

test("removing a game keeps the saved work, and it can be added again at once", async ({ page, context, site }) => {
  await addGame(page, site.url, "Yard One");
  // A page of the game stays open meanwhile, in the charge of the worker that is removed.
  const open = await context.newPage();
  await open.goto(`${site.url}/yard-one/`);
  await saveWork(page);
  const one = card(page, "Yard One");
  await one.getByRole("button", { name: "Remove Yard One" }).click();
  await one.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(one.getByText("Not on this device.")).toBeVisible();
  expect(await gameCaches(page)).toEqual([]);
  expect(await databases(page)).toContain("salvage-rights:yard-one");
  expect(await databases(page)).not.toContain("salvage-rights:yard-books");
  expect(await page.evaluate(() => localStorage.getItem("yard-choice"))).toBe("1");

  await one.getByRole("button", { name: "Add Yard One" }).click();
  await expectPage(one.getByRole("link", { name: "Open Yard One" })).toBeVisible();
  expect(await gameCaches(page)).toHaveLength(1);
  await context.setOffline(true);
  await page.goto(`${site.url}/yard-one/`);
  await expect(heading(page)).toHaveText("yard-one first");
  await context.setOffline(false);
});

test("removing a game with its saved work deletes that and nothing else", async ({ page, site }) => {
  await addGame(page, site.url, "Yard One");
  await addGame(page, site.url, "Yard Two");
  await saveWork(page);
  await page.goto(`${site.url}/settings`);
  await page.getByRole("radio", { name: "Dark" }).check();
  await page.goto(`${site.url}/modules`);
  const one = card(page, "Yard One");
  await one.getByRole("button", { name: "Remove Yard One" }).click();
  await one.getByRole("checkbox", { name: "Delete my saved work too" }).check();
  const downloading = page.waitForEvent("download");
  await one.getByRole("button", { name: "Back up everything first" }).click();
  expect((await downloading).suggestedFilename()).toMatch(/^salvage-rights-backup-/);
  await one.getByRole("button", { name: "Remove and delete my work" }).click();
  await expect(one.getByText("Not on this device.")).toBeVisible();
  const left = await databases(page);
  expect(left).toContain("salvage-rights:host");
  expect(left).not.toContain("salvage-rights:yard-one");
  expect(await page.evaluate(() => localStorage.getItem("yard-choice"))).toBeNull();
  await expect(card(page, "Yard Two").getByRole("link", { name: "Open Yard Two" })).toBeVisible();
  await expect(page.locator("body")).toHaveClass("dark");
});

test("a download that fails says so and leaves nothing behind", async ({ page, site }) => {
  // The test site answers a missing file with status 404, which the browser logs.
  site.breakDownload("yard-one");
  await page.goto(`${site.url}/modules`);
  const one = card(page, "Yard One");
  await one.getByRole("button", { name: "Add Yard One" }).click();
  await expectPage(one.getByRole("alert")).toContainText("We could not add Yard One: part of the download did not arrive.");
  await expect(one.getByText("Not on this device.")).toBeVisible();
  expect(await gameCaches(page)).toEqual([]);
});

test("a device that kept the app before gets the game that was part of it, once", async ({ page, site }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("seeded") !== null) return;
    sessionStorage.setItem("seeded", "1");
    localStorage.setItem("sr-offline-ready-announced", "1");
  });
  await page.goto(`${site.url}/`);
  await expectPage(page.getByTestId("game-tile")).toHaveCount(1);
  await expect(page.getByTestId("game-tile")).toContainText("Yard One");
  await page.goto(`${site.url}/modules`);
  const one = card(page, "Yard One");
  await one.getByRole("button", { name: "Remove Yard One" }).click();
  await one.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(one.getByText("Not on this device.")).toBeVisible();
  await page.goto(`${site.url}/`);
  await gamesShown(page);
  await expect(page.getByTestId("game-tile")).toHaveCount(0);
});

test("an address that moved into a game leads there, with its query", async ({ page, site }) => {
  await page.goto(`${site.url}/about/yard?room=AB12C`);
  await expectPage(heading(page)).toHaveText("yard-one first");
  await expect(page.locator("#address")).toHaveText(`${new URL(site.url).pathname}/yard-one/about/yard?room=AB12C`);
});

test("the space a game needs is told before anybody adds it, with a warning when there is too little", async ({ page, site }) => {
  await page.goto(`${site.url}/modules`);
  const one = card(page, "Yard One");
  await expectPage(one.getByRole("status")).toHaveText(/^Not on this device\. It needs .+ MB of space\. About .+ is free for this site\.$/);
  await page.addInitScript(() => {
    navigator.storage.estimate = () => Promise.resolve({ quota: 10, usage: 10 });
  });
  await page.reload();
  await expectPage(one.getByRole("status")).toContainText("Make some room on the device first.");
});

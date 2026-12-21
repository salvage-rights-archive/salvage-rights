import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { DEV, expect, test } from "./fixtures";

const { title } = JSON.parse(readFileSync(join(import.meta.dirname, "../../../digests/armory/new-1610.json"), "utf8")) as { title: string };
const ARMORY = `${DEV}/battletech/fan-tros/archaeology/solaris7/armory?id=new-1610`;

const clean = async (page: Page) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.setViewportSize({ width: 1280, height: 720 });
};

// What was dug out of old sites is fetched when it is opened. Its reader is asked, after moving on, whether to keep a copy; a kept one needs no
// connection and can be taken off again.
test("an armory is fetched when opened, kept on a yes, read without a connection, and removed from the stored copies", async ({ page }, info) => {
  test.setTimeout(90_000);
  const fetched: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("salvage-rights-dig-digests")) fetched.push(new URL(request.url()).pathname.replace("/salvage-rights-dig-digests/", ""));
  });
  await page.goto(`${DEV}/battletech/fan-tros/home`);
  await page.goto(ARMORY);
  await expect(page.getByRole("heading", { level: 3, name: title })).toBeVisible();
  await expect.poll(() => fetched).toContain("armory/new-1610.json");

  const question = page.getByText(`Keep “${title}” on this device?`);
  await expect(question).toHaveCount(0);
  await page.getByRole("link", { name: "Solaris7 authors", exact: true }).first().click();
  await expect(question).toBeVisible();
  await clean(page);
  await page.screenshot({ path: info.outputPath("question.png") });
  await page.getByRole("button", { name: "Keep a copy" }).click();
  await expect(question).toHaveCount(0);

  // With the Dig Digests out of reach, the kept copy opens and another one says what is wrong.
  fetched.length = 0;
  await page.unroute("https://salvage-rights-archive.github.io/salvage-rights-dig-digests/**");
  await page.route("https://salvage-rights-archive.github.io/salvage-rights-dig-digests/**", (route) => route.fulfill({ status: 503, body: "", headers: { "access-control-allow-origin": "*" } }));
  await page.goto(ARMORY);
  await expect(page.getByRole("heading", { level: 3, name: title })).toBeVisible();
  await expect(page.getByText(/^Loading /)).toHaveCount(0);
  expect(fetched).toEqual([]);

  await page.goto(`${DEV}/settings`);
  await page.getByRole("link", { name: "See what is stored and free up space" }).click();
  const copy = page.getByRole("checkbox", { name: new RegExp(`^${title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\(`) });
  await expect(copy).toBeChecked();
  await clean(page);
  await page.screenshot({ path: info.outputPath("stored.png") });
  await copy.uncheck();
  await page.getByRole("button", { name: /^Remove 1 copy and free/ }).click();
  await expect(page.getByText("No copies are stored on this device.")).toBeVisible();
});

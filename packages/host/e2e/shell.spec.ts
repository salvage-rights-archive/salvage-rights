import { readFile } from "node:fs/promises";
import { SITE, expect, expectPage, gamesShown, tabTo, test } from "./fixtures";

test("the front page offers the games to a new visitor, and no page scrolls sideways at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${SITE}/`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Battlefield recovery and salvage for mecha tabletop games.");
  await gamesShown(page);
  await expect(page.getByTestId("game-card")).toHaveCount(2);
  for (const path of ["/", "/modules", "/about", "/about/images", "/settings"]) {
    await page.goto(`${SITE}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    if (path === "/" || path === "/modules") await gamesShown(page);
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll, `scroll width on ${path}`).toBe(widths.client);
    for (const control of await page.getByRole("main").locator("a.sr-button, button").all()) {
      expect((await control.boundingBox())?.height ?? 0, `${path}: ${(await control.textContent()) ?? ""}`).toBeGreaterThanOrEqual(44);
    }
  }
});

test("a deep link keeps its query and hash", async ({ page }) => {
  await page.goto(`${SITE}/about?x=1#credits`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("About Salvage Rights");
  expect(new URL(page.url()).search).toBe("?x=1");
  expect(new URL(page.url()).hash).toBe("#credits");
});

test("an unknown path shows Nothing here", async ({ page }) => {
  await page.goto(`${SITE}/nope`);
  await expectPage(page.getByRole("heading", { name: "Nothing here" })).toBeVisible();
  expect(new URL(page.url()).pathname).toBe("/salvage-rights/nope");
});

test("exported settings download and import back", async ({ page }, testInfo) => {
  await page.goto(`${SITE}/settings`);
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export settings" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("salvage-rights-settings.json");
  const file = testInfo.outputPath("salvage-rights-settings.json");
  await download.saveAs(file);
  const parsed = JSON.parse(await readFile(file, "utf8")) as { app: string; namespace: string };
  expect(parsed.app).toBe("salvage-rights");
  expect(parsed.namespace).toBe("host");

  await page.getByLabel("Import settings").setInputFiles(file);
  await expect(page.getByText("Settings imported.")).toBeVisible();
});

test("Tab reaches every link and button in order and each shows a focus outline", async ({ page, browserName }) => {
  await page.goto(`${SITE}/`);
  await gamesShown(page);
  // Every link in the page's own content, in document order: the Add buttons and the links of each game.
  const stops = page.getByRole("main").locator("a[href], button");
  const expected = ["Skip to content", "Salvage Rights, back to Games", "Games", "Modules", "About", "Settings"].map((name) => ({
    name,
    link: page.getByRole("link", { name, exact: true }),
    token: "--sr-header-focus",
  }));
  const contentCount = await stops.count();
  expect(contentCount).toBeGreaterThan(2);
  for (let i = 0; i < contentCount; i += 1) {
    expected.push({ name: `stop ${String(i + 1)}`, link: stops.nth(i), token: "--sr-focus" });
  }
  for (const { name, link, token } of expected) {
    await tabTo(page, browserName, link);
    await expect(link).toBeFocused();
    const ring = await page.locator(":focus").evaluate(
      (element, ringToken) => {
        const probe = document.createElement("span");
        probe.style.color = `var(${ringToken})`;
        document.body.append(probe);
        const expectedColor = getComputedStyle(probe).color;
        probe.remove();
        const style = getComputedStyle(element);
        // A link that is a whole tile draws its ring as an overlay inside the clipped edge instead of an outline.
        const after = getComputedStyle(element, "::after");
        const overlay = element.getAttribute("data-testid") === "game-tile";
        return {
          expectedColor,
          overlay,
          color: overlay ? after.borderTopColor : style.outlineColor,
          visible: overlay
            ? after.content !== "none" && parseFloat(after.borderTopWidth) > 0
            : style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0,
        };
      },
      token,
    );
    expect(ring.visible, `focus ring on ${name}`).toBe(true);
    expect(ring.color, `focus ring colour on ${name}`).toBe(ring.expectedColor);
  }
});

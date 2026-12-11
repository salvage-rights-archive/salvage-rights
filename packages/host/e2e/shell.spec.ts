import { readFile } from "node:fs/promises";
import { DEV, FREE, expect, expectPage, tabTo, test } from "./fixtures";

test.describe("dev edition", () => {
  test("the landing page shows three tiles and the first link of the one with several games opens that game's page", async ({ page }) => {
    await page.goto(`${DEV}/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Battlefield recovery and salvage for mecha tabletop games.");
    await expect(page.getByRole("heading", { name: "Choose your games" })).toBeVisible();
    const tiles = page.getByTestId("family-tile");
    await expect(tiles).toHaveCount(3);
    for (const tile of await tiles.all()) await expect(tile).toHaveAttribute("data-size", "grid");
    // A tile with several games is a box holding one link per game; a tile with one game is itself the link. BattleTech,
    // the Example Yard and Ten Thousand Fleets (Tacticalis and Roleplay) all have several ready games now.
    const several = page.locator("div[data-testid='family-tile']");
    await expect(several).toHaveCount(3);
    for (const tile of await several.all()) expect(await tile.getByRole("link").count()).toBeGreaterThan(1);
    await several.first().getByRole("link").first().click();
    await expect(page).toHaveURL(/\/salvage-rights\/[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-/]+$/);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();
    await expect(page).toHaveTitle(`${(await heading.textContent()) ?? ""} · Salvage Rights`);
  });

  test("the tiles show each game's icon and the coming-soon games, and fit 320 px with 44 px links", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`${DEV}/`);
    const tile = page.getByTestId("family-tile").first();
    await expectPage(tile.getByRole("link", { name: "Classic, BattleTech" }).locator("img")).toBeVisible();
    await expect(tile.getByRole("link", { name: /AeroTech/ })).toHaveCount(1);
    await expect(tile.getByText("AeroTech (coming soon)")).toHaveCount(0);
    await expect(tile.getByText("AeroTech 2")).toHaveCount(0);
    await expect(tile.getByText("Nova Combat (coming soon)")).toBeVisible();
    await expect(tile.getByText("MechWarrior RPG (coming soon)")).toHaveCount(0);
    await expect(tile.getByRole("link", { name: /MechWarrior RPG/ })).toHaveAttribute("href", /\/battletech\/mechwarrior-rpg\/home$/);
    await expect(tile.getByText("Campaign play (coming soon)")).toBeVisible();
    await expect(tile.getByText("Succession Wars (coming soon)")).toHaveCount(0);
    await expect(tile.getByRole("link", { name: /Succession Wars/ })).toBeVisible();
    await expect(tile.getByRole("link", { name: /Nova Combat/ })).toHaveCount(0);
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll).toBe(widths.client);
    for (const link of await tile.getByRole("link").all()) {
      const box = await link.boundingBox();
      if (box) expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await expect(tile.getByRole("link", { name: /Gothic/ })).toHaveAttribute("href", /\/battletech\/gothic\/home$/);
  });

  test("hiding the families one at a time reaches the single layout, then the all-hidden line, and survives a reload", async ({ page }) => {
    await page.goto(`${DEV}/settings`);
    // The "Show ..." checkboxes are the families' own, one each.
    const families = page.getByRole("checkbox", { name: /^Show / });
    await expect(families).toHaveCount(3);
    await families.first().uncheck();
    await page.getByRole("link", { name: "Games", exact: true }).click();
    await expect(page.getByTestId("family-tile")).toHaveCount(2);
    await page.getByRole("link", { name: "Settings" }).click();
    await families.nth(1).uncheck();
    await page.getByRole("link", { name: "Games", exact: true }).click();
    await expect(page.getByTestId("family-tile")).toHaveCount(1);
    await expect(page.getByTestId("family-tile")).toHaveAttribute("data-size", "single");
    await page.getByRole("link", { name: "Settings" }).click();
    await families.last().uncheck();
    // The site name leads back to the games too.
    await page.getByRole("link", { name: "Salvage Rights, back to Games" }).click();
    await expect(page.getByText("You have hidden every game.")).toBeVisible();
    // Reload at once: a change just made must not be lost.
    await page.reload();
    await expectPage(page.getByText("You have hidden every game.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Choose games in Settings" })).toBeVisible();
  });

  test("a deep link keeps its query and hash", async ({ page }) => {
    await page.goto(`${DEV}/about?x=1#credits`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("About Salvage Rights");
    expect(new URL(page.url()).search).toBe("?x=1");
    expect(new URL(page.url()).hash).toBe("#credits");
  });

  test("an unknown path shows Nothing here", async ({ page }) => {
    await page.goto(`${DEV}/nope`);
    await expectPage(page.getByRole("heading", { name: "Nothing here" })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/salvage-rights/nope");
  });

  test("no page scrolls sideways at 320 px wide", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    for (const path of ["/", "/about", "/settings"]) {
      await page.goto(`${DEV}${path}`);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      const widths = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }));
      expect(widths.scroll, `scroll width on ${path}`).toBe(widths.client);
    }
  });

  test("exported settings download and import back", async ({ page }, testInfo) => {
    await page.goto(`${DEV}/settings`);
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

  test("Tab reaches every link in order and each shows a focus outline", async ({ page, browserName }) => {
    await page.goto(`${DEV}/`);
    await expect(page.getByTestId("family-tile")).toHaveCount(3);
    // Every link in the page's own content, in document order: tiles that are one link, then the links inside the boxes.
    const contentLinks = page.getByRole("main").getByRole("link");
    const expected = ["Skip to content", "Salvage Rights, back to Games", "Games", "About", "Settings"].map((name) => ({
      name,
      link: page.getByRole("link", { name, exact: true }),
      token: "--sr-header-focus",
    }));
    const contentCount = await contentLinks.count();
    expect(contentCount).toBeGreaterThan(2);
    for (let i = 0; i < contentCount; i += 1) {
      expected.push({ name: `content link ${String(i + 1)}`, link: contentLinks.nth(i), token: "--sr-focus" });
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
          const overlay = element.getAttribute("data-testid") === "family-tile";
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
});

test.describe("free edition", () => {
  test("both families are openable, and the Ten Thousand Fleets tile opens Tacticalis", async ({ page }) => {
    await page.goto(`${FREE}/`);
    // Both families have a ready game now, so the page shows two tiles and no coming-soon card.
    await expect(page.getByTestId("family-tile")).toHaveCount(2);
    await expect(page.getByTestId("family-coming")).toHaveCount(0);
    await expect(page.getByText("The first game is on its way. There is nothing to open yet.")).toHaveCount(0);
    // Ten Thousand Fleets now holds two games, so its tile is a box and Tacticalis is the link inside it.
    const tile = page.locator('[data-testid="family-tile"]').filter({ hasText: "Ten Thousand Fleets" });
    await expect(tile).toBeVisible();
    const tacticalis = tile.getByRole("link", { name: "Tacticalis, Ten Thousand Fleets" });
    await expect(tacticalis).toHaveAttribute("href", /\/ten-thousand-fleets\/tacticalis\/home$/);
    await page.setViewportSize({ width: 320, height: 700 });
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll).toBe(widths.client);
    await tacticalis.click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ten Thousand Fleets: Tacticalis");
    // The placeholder key art now lives on the game's own page, with its credit.
    await expectPage(page.getByRole("img", { name: /jungle cliff/ }));
    await expect(page.getByText(/DreamUp/)).toBeVisible();
  });
});

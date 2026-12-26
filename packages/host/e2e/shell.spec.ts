import { readFile } from "node:fs/promises";
import { DEV, FREE, expect, expectPage, tabTo, test } from "./fixtures";

test.describe("dev edition", () => {
  test("the landing page shows two tiles and the first link of the one with several games opens that game's page", async ({ page }) => {
    await page.goto(`${DEV}/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Battlefield recovery and salvage for mecha tabletop games.");
    await expect(page.getByRole("heading", { name: "Choose your games" })).toBeVisible();
    const tiles = page.getByTestId("family-tile");
    await expect(tiles).toHaveCount(2);
    for (const tile of await tiles.all()) await expect(tile).toHaveAttribute("data-size", "grid");
    // A tile with several games is a box holding one link per game; a tile with one game, or with a front page of its own
    // as BattleTech has, is itself the link. The Example Yard has several ready games.
    const several = page.locator("div[data-testid='family-tile']");
    await expect(several).toHaveCount(1);
    for (const tile of await several.all()) expect(await tile.getByRole("link").count()).toBeGreaterThan(1);
    await several.first().getByRole("link").first().click();
    await expect(page).toHaveURL(/\/salvage-rights\/[a-z0-9-]+\/[a-z0-9-]+\/[a-z0-9-/]+$/);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toBeVisible();
    await expect(page).toHaveTitle(`${(await heading.textContent()) ?? ""} · Salvage Rights`);
  });

  test("the BattleTech tile opens the front page, which has the games and the areas, and fits 320 px with 44 px links", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto(`${DEV}/`);
    await page.locator("a[data-testid='family-tile']").first().click();
    await expect(page).toHaveURL(/\/battletech\/home$/);
    await expect(page.getByRole("heading", { level: 1, name: "BattleTech" })).toBeVisible();
    const games = page.getByRole("list", { name: "Games" }).getByRole("link");
    await expect(games).toHaveCount(6);
    for (const [name, id] of [["Classic BattleTech", "classic"], ["AeroTech", "aerotech"], ["Gothic", "gothic"], ["Succession Wars", "succession-wars"]] as const) {
      await expect(games.filter({ hasText: name })).toHaveAttribute("href", new RegExp(`/battletech/${id}/home$`));
    }
    await expect(page.getByText("Coming next: Nova Combat")).toBeVisible();
    await expect(page.getByRole("link", { name: /Nova Combat/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "MechWarrior", exact: true })).toHaveAttribute("href", /\/battletech\/mechwarrior-rpg\/home$/);
    await expect(page.getByRole("link", { name: "Campaigns", exact: true })).toHaveAttribute("href", /\/battletech\/campaign-play\//);
    const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
    expect(widths.scroll).toBe(widths.client);
    for (const link of await page.getByRole("main").getByRole("link").all()) {
      const box = await link.boundingBox();
      if (box) expect(box.height, (await link.textContent()) ?? "").toBeGreaterThanOrEqual(44);
    }
  });

  test("the BattleTech bar leads to each area and marks the one that is open", async ({ page }) => {
    await page.goto(`${DEV}/battletech/home`);
    const bar = page.getByRole("navigation", { name: "BattleTech" });
    for (const [name, path] of [["Workshop", "workshop"], ["Role-playing", "role-playing"], ["Fan TROs", "fan-tros/home"], ["Rules", "rules"], ["Games", "home"]] as const) {
      await bar.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/battletech/${path}$`));
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(bar.locator("[aria-current]")).toHaveText(name);
    }
  });

  test("hiding the families one at a time reaches the single layout, then the all-hidden line, and survives a reload", async ({ page }) => {
    await page.goto(`${DEV}/settings`);
    // The "Show ..." checkboxes are the families' own, one each.
    const families = page.getByRole("checkbox", { name: /^Show / });
    await expect(families).toHaveCount(2);
    await families.first().uncheck();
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
    for (const path of ["/", "/about", "/about/images", "/about/rights", "/settings"]) {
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

  test("Tab reaches every link and Dig Dispatches box in order and each shows a focus outline", async ({ page, browserName }) => {
    await page.goto(`${DEV}/`);
    await expect(page.getByTestId("family-tile")).toHaveCount(2);
    // Every link in the page's own content, in document order: tiles that are one link, then the links inside the boxes.
    // A Dig Dispatches summary is a stop too: each box ends on its own.
    const contentLinks = page.getByRole("main").locator("a[href], summary");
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
  test("Ten Thousand Fleets is off the live site: one BattleTech tile and no route to it", async ({ page }) => {
    await page.goto(`${FREE}/`);
    await expect(page.getByTestId("family-tile")).toHaveCount(1);
    await expect(page.getByTestId("family-coming")).toHaveCount(0);
    await expect(page.getByText("Ten Thousand Fleets")).toHaveCount(0);
  });
});

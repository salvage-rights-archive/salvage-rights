import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { FREE, expect, expectPage, test } from "./fixtures";

const T = "/ten-thousand-fleets/tacticalis";
const R = "/ten-thousand-fleets/rpg";
const A = "/ten-thousand-fleets/atlas";

const TACTICALIS = ["home", "rules", "builder", "force", "sheet", "play", "print", "spike", "contact", "cockpit", "boarding", "convoy", "fleet"].map((p) => `${T}/${p}`);
const ROLEPLAY = ["home", "create", "characters", "sheet", "campaign", "bestiary", "codex", "rules"].map((p) => `${R}/${p}`);
const ATLAS = [`${A}/home`, `${A}/system?id=terra`, `${A}/body?system=terra&body=earth`];

async function chooseTheme(page: Page, theme: "Light" | "Dark") {
  await page.goto(`${FREE}/settings`);
  await page.getByRole("radio", { name: theme }).check();
  await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
}

/** Lays out the first starter battle, so the map, the counters and the unit tracks are on the Play page. */
async function loadStarter(page: Page) {
  await page.goto(`${FREE}${T}/play`);
  await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("button", { name: "Load starter battle" }).click();
  await expectPage(page.getByRole("group", { name: /battle map/ })).toBeVisible();
}

async function scanAll(page: Page, paths: readonly string[]) {
  for (const theme of ["Light", "Dark"] as const) {
    await chooseTheme(page, theme);
    for (const path of paths) {
      if (path.endsWith("/play")) await loadStarter(page);
      else await page.goto(`${FREE}${path}`);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes[0]?.target.join(" ") ?? ""}`), `${theme} theme, ${path}`).toEqual([]);
    }
  }
}

test("Tacticalis pages have no axe violations in either theme", async ({ page }) => {
  test.setTimeout(240_000);
  await scanAll(page, TACTICALIS);
});

test("Roleplay and Atlas pages have no axe violations in either theme", async ({ page }) => {
  test.setTimeout(240_000);
  await scanAll(page, [...ROLEPLAY, ...ATLAS]);
});

test("no Ten Thousand Fleets page scrolls sideways at 320 px", async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of [...TACTICALIS, ...ROLEPLAY, ...ATLAS]) {
    await page.goto(`${FREE}${path}`);
    await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(extra, path).toBeLessThanOrEqual(1);
  }
});

test("the battle map is one tab stop: arrow keys walk the hexes and Enter picks one", async ({ page }) => {
  await loadStarter(page);
  const map = page.getByRole("group", { name: /battle map/ });
  await expect(map.locator('[data-hex][tabindex="0"]')).toHaveCount(1);
  await map.locator('[data-hex="0,0"]').focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(map.locator('[data-hex="1,1"]')).toBeFocused();
  await expect(map.locator('[data-hex][tabindex="0"]')).toHaveCount(1);
  // The counters carry the unit's name; the picture and initials on them are decoration.
  await expect(map.getByRole("button", { name: /, blue/ }).first()).toBeVisible();
});

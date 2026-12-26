import { DEV, expect, test } from "./fixtures";

// How long the pages are, in screens, on a phone and a laptop. A launcher page is held to one and a half screens and a list page to two. A page without
// a limit is only reported, until its own layout is done (docs: the tile layout design of 2026-12-23).
const LAUNCHER = 1.5;
const LIST = 2;
/** A game's own page: its open tab fits a laptop as a launcher does, and a phone gets as close as its longer lists allow. */
const GAME = { laptop: 1.6, phone: 2.8 };
const FAN = "/battletech/fan-tros";
const PAGES: Readonly<Record<string, number | typeof GAME | undefined>> = {
  "/battletech/home": LAUNCHER,
  "/battletech/workshop": LAUNCHER,
  "/battletech/role-playing": LAUNCHER,
  "/battletech/rules": LAUNCHER,
  [`${FAN}/home`]: LAUNCHER,
  [`${FAN}/units`]: LAUNCHER,
  [`${FAN}/units?by=source`]: LAUNCHER,
  [`${FAN}/units?by=creator`]: LAUNCHER,
  [`${FAN}/units?maker=BCG3025`]: LAUNCHER,
  [`${FAN}/gear`]: LIST,
  [`${FAN}/rules`]: LIST,
  [`${FAN}/planets`]: LIST,
  [`${FAN}/fiction`]: LIST,
  [`${FAN}/fanzines`]: LIST,
  [`${FAN}/fiction/anthology?id=pride-anthology`]: LIST,
  [`${FAN}/fanzines/fanzine?id=terra-post`]: LIST,
  [`${FAN}/fanzines/fanzine?id=future-wars`]: LIST,
  [`${FAN}/sites`]: LIST,
  [`${FAN}/creators`]: LIST,
  [`${FAN}/search`]: LIST,
  [`${FAN}/creators/creator?id=pleiades`]: LIST,
  [`${FAN}/units/mordel`]: undefined,
  [`${FAN}/archaeology/solaris7`]: undefined,
  "/": undefined,
  "/about": undefined,
  "/about/images": undefined,
  "/settings": undefined,
  "/battletech/role-playing/gear": LAUNCHER,
  "/battletech/classic/home": GAME,
  "/battletech/classic/home?tab=new": undefined,
  "/battletech/classic/home?tab=ready": undefined,
  "/battletech/classic/map-board": GAME,
  "/battletech/aerotech/home?tab=new": GAME,
  "/battletech/alpha-strike/aids?tab=specials": GAME,
  "/battletech/alpha-strike/home": GAME,
  "/battletech/alpha-strike/packs": GAME,
  "/battletech/aces/home": GAME,
  "/battletech/aces/cards": GAME,
  "/battletech/aerotech/home": GAME,
  "/battletech/gothic/home": GAME,
  "/battletech/mechwarrior-rpg/home": GAME,
  "/battletech/succession-wars/home": undefined,
  "/battletech/succession-wars/war-packs": GAME,
  "/battletech/campaign-play/home": GAME,
};

for (const [device, width, height] of [["phone", 390, 844], ["laptop", 1366, 768]] as const) {
  test(`pages keep to their height on a ${device}, with no sideways scroll`, async ({ page }, info) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height });
    const report: string[] = [];
    for (const [path, held] of Object.entries(PAGES)) {
      const limit = typeof held === "object" ? held[device] : held;
      await page.goto(`${DEV}${path}`);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      await expect(page.getByText(/^Loading /)).toHaveCount(0);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const { screens, sideways } = await page.evaluate(() => ({
        screens: document.documentElement.scrollHeight / window.innerHeight,
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      }));
      report.push(`${screens.toFixed(2)}${limit === undefined ? "" : ` of ${String(limit)}`}  ${path}`);
      expect.soft(sideways, `${path} scrolls sideways`).toBe(0);
      if (limit !== undefined) {
        expect.soft(screens, `${path} is too long`).toBeLessThanOrEqual(limit);
        await page.screenshot({ path: info.outputPath(`${path.replaceAll(/[^a-z0-9]+/g, "-").replace(/^-/, "")}.png`), fullPage: true });
      }
    }
    console.log(`${device}, in screens:\n  ${report.join("\n  ")}`);
    await info.attach("heights", { body: report.join("\n"), contentType: "text/plain" });
  });
}

// The Falconhurst (a craft with eight armor sections and long weapon names) in BattleSpace at 320 px in both themes: the list, the record sheet and the editor have no axe violations
// and no sideways page scroll (a wide table scrolls inside its own focusable region).
import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, expectPage, openTab, test, showDesign } from "./fixtures";

const HOME = `${DEV}/battletech/aerotech/home`;

test("the Falconhurst in BattleSpace: list, sheet and editor at 320 px in both themes", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(HOME);
  await expect(page.getByLabel("Import a file")).toBeEnabled();
  await openTab(page, "Build a new unit");
  await page.getByRole("form", { name: "Build a new unit" }).getByLabel("Edition").selectOption("battlespace");
  await openTab(page, "Ready-made");
  const ready = page.locator(".bt-ready");
  await expectPage(ready.getByRole("heading", { level: 3, name: /ready-made units/ })).toBeVisible();
  await showDesign(page, "Falconhurst");
  await ready.getByRole("button", { name: /^Add .*Falconhurst/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Added" })).toBeVisible();
  await openTab(page, "My units");
  const group = page.getByRole("group", { name: "BattleSpace (1993)" });
  const sheetHref = (await group.getByRole("link", { name: /^Record sheet of .*Falconhurst/ }).getAttribute("href")) ?? "";
  const editHref = (await group.getByRole("link", { name: /^Open .*Falconhurst/ }).getAttribute("href")) ?? "";
  const local = (href: string): string => `${DEV}${href.replace(/^\/salvage-rights/, "")}`;
  for (const theme of ["Light", "Dark"] as const) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
    for (const [name, url] of [["home", HOME], ["sheet", local(sheetHref)], ["editor", local(editHref)]] as const) {
      await page.goto(url);
      await expectPage(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (name === "home") await openTab(page, "Build a new unit");
      if (name === "home") await page.getByRole("form", { name: "Build a new unit" }).getByLabel("Edition").selectOption("battlespace");
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations, `${theme} ${name}`).toEqual([]);
      const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      expect(widths.scroll, `${theme} ${name} sideways scroll`).toBe(widths.client);
    }
  }
});

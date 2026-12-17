import AxeBuilder from "@axe-core/playwright";
import { DEV, expect, test } from "./fixtures";

// The Archaeology-TRO by its tiles: the Fan TROs page, a site, Solaris7 and one author's bay, each without axe violations in both
// themes and without a sideways scroll at 320 px.
test("the Archaeology-TRO opens site by site and bay by bay, clean in both themes and at 320 px", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.goto(`${DEV}/battletech/fan-tros/home`);
  await page.getByRole("link", { name: /^Sampson Mechanized Industries/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /^Sampson Mechanized Industries/ })).toBeVisible();
  await page.getByRole("link", { name: "Fan TROs", exact: true }).first().click();
  await page.getByRole("link", { name: /^Solaris7/ }).click();
  await page.getByRole("link", { name: /^Thunder/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Thunder" })).toBeVisible();
  await page.getByRole("link", { name: "Solaris7 author bays" }).click();
  await expect(page.getByRole("heading", { name: "Author bays (29)" })).toBeVisible();

  const pages = {
    home: "/battletech/fan-tros/home",
    site: "/battletech/fan-tros/archaeology/site?id=sampson",
    solaris7: "/battletech/fan-tros/archaeology/solaris7",
    bay: "/battletech/fan-tros/archaeology/solaris7/bay?author=Thunder",
  };
  for (const theme of ["Light", "Dark"]) {
    await page.goto(`${DEV}/settings`);
    await page.getByRole("radio", { name: theme }).check();
    for (const [name, path] of Object.entries(pages)) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`${DEV}${path}`);
      await expect(page.locator("body")).toHaveClass(theme.toLowerCase());
      await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations, `${theme} theme, ${path}`).toEqual([]);
      await page.screenshot({ path: info.outputPath(`${name}-${theme}.png`), fullPage: true });
      await page.setViewportSize({ width: 320, height: 700 });
      const widths = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
      expect(widths.scroll, name).toBe(widths.client);
      if (theme === "Light") await page.screenshot({ path: info.outputPath(`${name}-320.png`), fullPage: true });
    }
  }
});

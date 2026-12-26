import { createServer } from "node:net";
import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const repoRoot = resolve(import.meta.dirname, "../..");

/** Ask the operating system for a free ephemeral port (listen on 0, read the port, release it). */
function freePort(): Promise<number> {
  return new Promise((done, fail) => {
    const probe = createServer();
    probe.once("error", fail);
    probe.listen(0, "127.0.0.1", () => {
      const address = probe.address();
      const port = typeof address === "object" && address !== null ? address.port : 0;
      probe.close(() => done(port));
    });
  });
}

// Each run takes a free port of its own, so several runs (other worktrees, other sessions) can go at once.
// The workers load this file again and inherit the environment, so they see the same port; set E2E_PORT yourself to pin it.
process.env["E2E_PORT"] ??= String(await freePort());
const { ORIGIN, SITE } = await import("./e2e/urls");

export default defineConfig({
  testDir: "e2e",
  testMatch: "*.spec.ts",
  outputDir: resolve(repoRoot, "test-results"),
  fullyParallel: true,
  forbidOnly: Boolean(process.env["CI"]),
  reporter: "list",
  use: {
    // Without these a missing element is waited for until the test's own limit (up to 4 minutes), with no word on what was missing.
    // A click, fill or check that finds nothing now fails in 30 seconds naming the locator, and a page that does not load in 60.
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
    // Kept for a failure only (and never on a retry-less pass), so the next flaky run leaves its own evidence.
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    // One retry: Firefox now and then crashes its page ("Page crashed") during an axe scan when all
    // three browsers run at once. A real violation fails both attempts.
    { name: "firefox", retries: 1, use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
  // A static server that behaves like GitHub Pages. `npm run test:e2e` builds the test site first.
  webServer: {
    command: `node packages/host/e2e/serve-pages.mjs dist/test ${new URL(ORIGIN).port}`,
    cwd: repoRoot,
    url: `${SITE}/`,
    reuseExistingServer: false,
  },
});

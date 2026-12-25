// @vitest-environment node
/** The bundle the table server imports is published by hand, so it is kept small. */
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";

const script = (await import(pathToFileURL(resolve(process.cwd(), "scripts/build-table-rules.mjs")).href)) as { buildTableRules: (file: string) => Promise<unknown> };

describe("the table server's rules bundle", () => {
  it("is under 720 KB and still opens a map board", async () => {
    const folder = await mkdtemp(join(tmpdir(), "table-rules-"));
    try {
      const file = join(folder, "table-rules.mjs");
      await script.buildTableRules(file);
      expect((await stat(file)).size).toBeLessThan(720 * 1024);
      const rules = (await import(/* @vite-ignore */ pathToFileURL(file).href)) as { startTable: (game: string, names: string[], options: unknown) => unknown };
      expect(rules.startTable("classic-board", ["Alice", "Bob"], { map: "Crossing at Halden" })).not.toBeNull();
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
  }, 60_000);
});

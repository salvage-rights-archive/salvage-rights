import { describe, expect, it } from "vitest";
import { OWN_STORES, isModuleId } from "@salvage-rights/shared";
import type { ModuleDescription } from "@salvage-rights/shared";
import { validateModule } from "./module-description";

const good: ModuleDescription = {
  format: 1,
  id: "test-game",
  name: "Test Game",
  blurb: "A made-up game.",
  version: "1.0.0",
  base: "/salvage-rights/test-game/",
  bytes: 1200,
  license: "Apache-2.0",
  picture: { src: "tile.jpg", alt: "A crate.", credit: "Salvage Rights Team" },
  pages: [{ path: "", label: "Home", section: "play" }],
  storage: { name: "test-game", privateKeys: [] },
};

describe("validateModule", () => {
  it("accepts a full description, at a site's root too, and one without a picture", () => {
    expect(validateModule(good)).toEqual([]);
    expect(validateModule({ ...good, base: "/test-game/", picture: undefined })).toEqual([]);
  });

  it.each([
    [{ format: 2 }, "format"],
    [{ id: "Test Game" }, "id"],
    [{ name: " " }, "name"],
    [{ version: undefined }, "version"],
    [{ license: "" }, "license"],
    [{ base: "/salvage-rights/other/" }, "base"],
    [{ base: "/salvage-rights/test-game" }, "base"],
    [{ bytes: 0 }, "bytes"],
    [{ picture: { src: "../tile.jpg", alt: "A crate.", credit: "Us" } }, "picture"],
    [{ picture: { src: "https://example.test/tile.jpg", alt: "A crate.", credit: "Us" } }, "picture"],
    [{ pages: [{ path: "/about", label: "About", section: "play" }] }, "pages"],
    [{ pages: [{ path: "home", label: "Home", section: "nowhere" }] }, "pages"],
    [{ storage: { name: "test-game" } }, "storage"],
    [{ storage: { name: "host", privateKeys: [] } }, "storage"],
    [{ storage: { name: "test-game", privateKeys: [], downloads: ["host"] } }, "downloads"],
    [{ storage: { name: "test-game", privateKeys: [], downloads: ["test-game"] } }, "downloads"],
    [{ storage: { name: "test-game", privateKeys: [], localKeys: ["sr"] } }, "localKeys"],
    [{ about: "/about" }, "about"],
    [{ oldPages: [{ from: "", to: "about" }] }, "oldPages"],
    [{ oldPages: [{ from: "about/rights", to: "../about" }] }, "oldPages"],
    [{ dispatches: [{ date: "2026-12-25", kind: "gossip", title: "A", text: "B" }] }, "dispatches"],
  ])("refuses %j", (patch, word) => {
    const problems = validateModule({ ...good, ...patch });
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join("; ")).toContain(word);
  });

  it("refuses something that is not an object", () => {
    expect(validateModule([good])).toHaveLength(1);
    expect(validateModule(null)).toHaveLength(1);
  });

  it("agrees with the shared package on names and on the wrapper's own databases", () => {
    for (const name of ["test-game", "a1", "Test", "a--b", "-a", ""]) {
      expect(validateModule({ ...good, storage: { name, privateKeys: [] } }).length === 0, name).toBe(isModuleId(name));
    }
    for (const name of OWN_STORES) expect(validateModule({ ...good, storage: { name, privateKeys: [] } })).toHaveLength(1);
  });
});

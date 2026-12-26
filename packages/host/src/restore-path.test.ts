import { describe, expect, it } from "vitest";
import { gameFrontPage, restoredPath } from "./restore-path";

it("returns a saved path under the base and ignores one outside it or none", () => {
  expect(restoredPath("/salvage-rights/about?x=1#top", "/salvage-rights/")).toBe("/salvage-rights/about?x=1#top");
  expect(restoredPath("//elsewhere.example/", "/salvage-rights/")).toBeNull();
  expect(restoredPath(null, "/salvage-rights/")).toBeNull();
});

describe("gameFrontPage", () => {
  const bases = ["/salvage-rights/mek/", "/salvage-rights/mek-two/"];
  it("finds the game an address belongs to", () => {
    expect(gameFrontPage("/salvage-rights/mek/a/deep/page", bases)).toBe("/salvage-rights/mek/");
    expect(gameFrontPage("/salvage-rights/mek-two", bases)).toBe("/salvage-rights/mek-two/");
  });
  it("leaves the wrapper's own addresses and a game's front page alone", () => {
    for (const path of ["/salvage-rights/", "/salvage-rights/modules", "/salvage-rights/mekton/x", "/salvage-rights/mek/"]) expect(gameFrontPage(path, bases), path).toBeNull();
  });
});

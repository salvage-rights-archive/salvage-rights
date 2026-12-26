// @vitest-environment node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { findModules, placeModules, placedGame, readModuleEntries } from "./modules-plugin";
import { gameCachePrefix } from "./pwa-plugin";

let root = "";
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "sr-modules-"));
});
afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

const BASE = "/salvage-rights/";
const options = () => ({ root, base: BASE });
const entry = (id: string, version = "1.0.0") => ({ id, version, from: `builds/${id}` });

function build(id: string, patch: Record<string, unknown> = {}, worker = gameCachePrefix(id)): void {
  const dir = join(root, "builds", id);
  mkdirSync(join(dir, "assets"), { recursive: true });
  writeFileSync(join(dir, "index.html"), id);
  writeFileSync(join(dir, "assets", "app.js"), "1");
  writeFileSync(join(dir, "sw.js"), `const PREFIX = "${worker}";`);
  const description = {
    format: 1, id, name: id, blurb: "Made up.", version: "1.0.0", base: `${BASE}${id}/`, bytes: 10, license: "Apache-2.0", pages: [],
    storage: { name: id, privateKeys: [] }, ...patch,
  };
  writeFileSync(join(dir, "module.json"), JSON.stringify(description));
}

describe("readModuleEntries", () => {
  it("reads the list, and a site without one has no games", () => {
    expect(readModuleEntries({ basePath: BASE })).toEqual([]);
    expect(readModuleEntries({ modules: [entry("mek")] })).toEqual([entry("mek")]);
    expect(() => readModuleEntries({ modules: [{ id: "mek" }] })).toThrow("site.config.json");
  });

  it("the site's own list is one it can read", () => {
    expect(() => readModuleEntries(JSON.parse(readFileSync(join(import.meta.dirname, "../../../site.config.json"), "utf8")))).not.toThrow();
  });
});

describe("placing games", () => {
  it("copies each game to its own folder and writes the list", () => {
    build("mek");
    build("cav");
    const out = join(root, "out");
    mkdirSync(out);
    placeModules(out, findModules([entry("mek"), entry("cav")], options()));
    expect(readFileSync(join(out, "mek/index.html"), "utf8")).toBe("mek");
    expect(existsSync(join(out, "cav/assets/app.js"))).toBe(true);
    const list = JSON.parse(readFileSync(join(out, "modules.json"), "utf8")) as { id: string }[];
    expect(list.map(({ id }) => id)).toEqual(["mek", "cav"]);
  });

  it("keeps a copy of a game's picture for the wrapper, under the game's version, and passes on that it was built in", () => {
    build("mek", { picture: { src: "assets/tile.jpg", alt: "A yard.", credit: "Us" } });
    const found = () => findModules([{ ...entry("mek"), wasBuiltIn: true }], options());
    expect(found).toThrow("no assets/tile.jpg");
    writeFileSync(join(root, "builds/mek/assets/tile.jpg"), "picture");
    const out = join(root, "out");
    placeModules(out, found());
    expect(found().map(placedGame)).toMatchObject([{ id: "mek", pictureFile: "pictures/mek-1.0.0.jpg", wasBuiltIn: true }]);
    expect(readFileSync(join(out, "pictures/mek-1.0.0.jpg"), "utf8")).toBe("picture");
  });

  it("never writes over a folder the wrapper has", () => {
    build("mek");
    const out = join(root, "out");
    mkdirSync(join(out, "mek"), { recursive: true });
    expect(() => {
      placeModules(out, findModules([entry("mek")], options()));
    }).toThrow("already has");
  });

  it.each([
    ["a wrong version", () => { build("mek", { version: "0.9.0" }); }, "version 0.9.0"],
    ["a build for another site path", () => { build("mek", { base: "/mek/" }); }, "the build is for /mek/"],
    ["the build of another game", () => { build("mek", { id: "cav", base: `${BASE}cav/` }); }, 'of "cav"'],
    ["a bad description", () => { build("mek", { license: "" }); }, "license"],
    ["the wrapper's cache prefix", () => { build("mek", {}, "sr-shell-"); }, "cache prefix"],
    ["a worker that downloads a hidden file", () => { build("mek"); writeFileSync(join(root, "builds/mek/sw.js"), 'const URLS = ["/salvage-rights/mek/index.html","/salvage-rights/mek/.nojekyll"];'); }, "hidden file"],
    ["no build at all", () => undefined, "cannot read"],
    ["no worker", () => { build("mek"); rmSync(join(root, "builds/mek/sw.js")); }, "no sw.js"],
  ])("refuses %s", (_name, make, message) => {
    make();
    expect(() => findModules([entry("mek")], options())).toThrow(message);
  });

  it("refuses an address or a database that is taken", () => {
    build("about");
    expect(() => findModules([entry("about")], options())).toThrow("address is taken");
    build("mek");
    build("cav", { storage: { name: "mek", privateKeys: [] } });
    expect(() => findModules([entry("mek"), entry("cav")], options())).toThrow("storage name is taken");
    build("cav", { storage: { name: "cav", privateKeys: [], downloads: ["mek"] } });
    expect(() => findModules([entry("mek"), entry("cav")], options())).toThrow("storage name is taken");
  });
});

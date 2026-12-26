import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT_SECURITY_POLICY, notFoundPage, notFoundPolicy } from "./csp-plugin";

describe("content security policy", () => {
  it("allows our own files and nothing else", () => {
    for (const directive of ["default-src", "script-src", "connect-src", "font-src", "worker-src"]) expect(CONTENT_SECURITY_POLICY).toContain(`${directive} 'self';`);
    expect(CONTENT_SECURITY_POLICY).toContain("object-src 'none'");
    expect(CONTENT_SECURITY_POLICY).not.toMatch(/unsafe-eval|\*|https?:/);
  });

  it("names the 404 page's one script by its hash", () => {
    const script = "location.replace('/x/');";
    const hash = createHash("sha256").update(script).digest("base64");
    expect(notFoundPolicy(`<head><script>${script}</script></head>`)).toContain(`script-src 'sha256-${hash}'`);
    expect(() => notFoundPolicy("<head></head>")).toThrow();
  });
});

describe("the built 404 page", () => {
  const source = readFileSync(join(import.meta.dirname, "../public/404.html"), "utf8");
  /** Runs the page's script at an address and says where it sends the visitor and what it leaves for the app. */
  function visit(path: string, base: string, games: string[]) {
    const script = /<script>([\s\S]*?)<\/script>/.exec(notFoundPage(source, base, games))?.[1] ?? "";
    const sent: string[] = [];
    const kept: string[] = [];
    const run = new Function("location", "sessionStorage", script);
    run({ pathname: path, search: "?a=1", hash: "", replace: (to: string) => sent.push(to) }, { setItem: (_key: string, value: string) => kept.push(value) });
    return { sent, kept };
  }

  it("sends a deep link to the game it belongs to, and everything else to the wrapper", () => {
    const at = (path: string) => visit(path, "/salvage-rights/", ["mek", "mek-two"]).sent;
    expect(at("/salvage-rights/mek/units/7")).toEqual(["/salvage-rights/mek/"]);
    expect(at("/salvage-rights/mek-two/units")).toEqual(["/salvage-rights/mek-two/"]);
    expect(at("/salvage-rights/battletech/classic/home")).toEqual(["/salvage-rights/"]);
    expect(at("/salvage-rights/mek-three/x")).toEqual(["/salvage-rights/"]);
    expect(visit("/mek/x", "/", ["mek"]).sent).toEqual(["/mek/"]);
  });

  it("remembers the whole address, and never sends a missing front page to itself", () => {
    expect(visit("/salvage-rights/mek/x", "/salvage-rights/", ["mek"]).kept).toEqual(["/salvage-rights/mek/x?a=1"]);
    expect(visit("/salvage-rights/mek/", "/salvage-rights/", ["mek"]).sent).toEqual(["/salvage-rights/"]);
  });

  it("works with no games, and its policy names the filled-in script", () => {
    expect(visit("/salvage-rights/x/y", "/salvage-rights/", []).sent).toEqual(["/salvage-rights/"]);
    const page = notFoundPage(source, "/salvage-rights/", ["mek"]);
    expect(page).not.toMatch(/%[A-Z_]+%/);
    expect(page).toContain(notFoundPolicy(page).split("'")[3]);
  });
});

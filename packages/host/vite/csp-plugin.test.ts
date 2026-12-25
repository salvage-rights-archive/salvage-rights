import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contentSecurityPolicy, familyKeepsTables, notFoundPage, notFoundPolicy } from "./csp-plugin";

/** One directive's sources, as the browser reads them. */
function sources(policy: string, directive: string): string[] {
  const found = policy.split("; ").find((part) => part.startsWith(`${directive} `));
  return found === undefined ? [] : found.slice(directive.length + 1).split(" ");
}

describe("content security policy", () => {
  it("allows our own files and mordel.net only, and WebAssembly only where the card reader ships, when there is no shared table", () => {
    const policy = contentSecurityPolicy({ ocr: false, tables: false });
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("script-src 'self';");
    expect(policy).toContain("connect-src 'self' https://mordel.net;");
    expect(policy).toContain("object-src 'none'");
    expect(policy).not.toMatch(/unsafe-eval|\*/);
    expect(contentSecurityPolicy({ ocr: true, tables: false })).toContain("script-src 'self' 'wasm-unsafe-eval';");
  });

  it("lets a build with a shared table reach a table server of the player's own, at any https address", () => {
    const policy = contentSecurityPolicy({ ocr: false, tables: true });
    const connect = sources(policy, "connect-src");
    // Any https address is allowed, so a server named in the Table server box works on the published sites.
    expect(connect).toContain("'self'");
    expect(connect).toContain("https:");
    // A server on the player's own computer may be plain http, as the box allows.
    expect(connect).toContain("http://localhost:*");
    expect(connect).toContain("http://127.0.0.1:*");
  });

  it("widens nothing else for a shared table: no web sockets, no plain http elsewhere, no bare wildcard, scripts and pictures as before", () => {
    const policy = contentSecurityPolicy({ ocr: false, tables: true });
    const connect = sources(policy, "connect-src");
    for (const source of connect) {
      expect(source, source).not.toMatch(/^(wss?:|http:|\*)$/);
      expect(source, source).not.toMatch(/^wss?:/);
    }
    expect(sources(policy, "script-src")).toEqual(["'self'"]);
    expect(sources(policy, "img-src")).not.toContain("https:");
    expect(sources(policy, "default-src")).toEqual(["'self'"]);
    expect(policy).toContain("object-src 'none'");
    expect(policy).toContain("form-action 'self'");
    expect(policy).not.toMatch(/unsafe-eval/);
  });

  it("names the 404 page's one script by its hash", () => {
    const script = "location.replace('/x/');";
    const hash = createHash("sha256").update(script).digest("base64");
    expect(notFoundPolicy(`<head><script>${script}</script></head>`)).toContain(`script-src 'sha256-${hash}'`);
    expect(() => notFoundPolicy("<head></head>")).toThrow();
  });
});

describe("the policy of each real edition", () => {
  const root = resolve(import.meta.dirname, "../../..");
  /** What the build does: a family in the edition says in its package.json that it keeps a shared table. */
  const policyOf = (edition: string): string => {
    const file = JSON.parse(readFileSync(join(root, "editions", `edition.${edition}.json`), "utf8")) as { families: string[] };
    const tables = file.families.some((id) => familyKeepsTables(JSON.parse(readFileSync(join(root, "packages", `family-${id}`, "package.json"), "utf8"))));
    return contentSecurityPolicy({ ocr: false, tables });
  };

  it("lets an edition with a shared table reach a table server of the player's own", () => {
    expect(sources(policyOf("free"), "connect-src")).toEqual(["'self'", "https:", "http://localhost:*", "http://127.0.0.1:*"]);
  });

  it("keeps an edition with no shared table to our own files and mordel.net", () => {
    expect(sources(contentSecurityPolicy({ ocr: false, tables: false }), "connect-src")).toEqual(["'self'", "https://mordel.net"]);
  });
});

describe("a family that keeps a shared table", () => {
  it("is named in its package.json", () => {
    expect(familyKeepsTables({ salvageRights: { familyId: "x", sharedTables: true } })).toBe(true);
    expect(familyKeepsTables({ salvageRights: { familyId: "x" } })).toBe(false);
    expect(familyKeepsTables({ salvageRights: { sharedTables: "yes" } })).toBe(false);
    expect(familyKeepsTables({})).toBe(false);
    expect(familyKeepsTables(null)).toBe(false);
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

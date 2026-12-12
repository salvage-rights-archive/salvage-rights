import { describe, expect, it } from "vitest";
import { splitAddresses } from "./link-text";

const links = (line: string) => splitAddresses(line).flatMap((part) => (part.kind === "link" ? [part.href] : []));
const joined = (line: string) => splitAddresses(line).map((part) => part.text).join("");

describe("splitAddresses", () => {
  it("returns a line with no address as one piece of text", () => {
    expect(splitAddresses("Fixture Owner Ltd")).toEqual([{ kind: "text", text: "Fixture Owner Ltd" }]);
    expect(splitAddresses("")).toEqual([]);
  });

  it("finds an https address between words, with the text around it kept as it was", () => {
    const parts = splitAddresses("The Rules are at https://www.xbox.com/en-US/developers/rules and nowhere else");
    expect(parts).toEqual([
      { kind: "text", text: "The Rules are at " },
      { kind: "link", text: "https://www.xbox.com/en-US/developers/rules", href: "https://www.xbox.com/en-US/developers/rules" },
      { kind: "text", text: " and nowhere else" },
    ]);
  });

  it("leaves the full stop, comma or closing bracket after an address out of the link", () => {
    expect(links("See https://example.org/rules.")).toEqual(["https://example.org/rules"]);
    expect(links("See https://example.org/rules, then go.")).toEqual(["https://example.org/rules"]);
    expect(links("(see https://example.org/rules), or ask")).toEqual(["https://example.org/rules"]);
    expect(links("Is it https://example.org/rules?")).toEqual(["https://example.org/rules"]);
    expect(joined("(see https://example.org/rules), or ask")).toBe("(see https://example.org/rules), or ask");
  });

  it("keeps a bracket that belongs to the address", () => {
    expect(links("https://en.example.org/wiki/Mech_(game)")).toEqual(["https://en.example.org/wiki/Mech_(game)"]);
  });

  it("finds more than one address", () => {
    expect(links("One https://one.example/a and two https://two.example/b.")).toEqual(["https://one.example/a", "https://two.example/b"]);
  });

  it("links only https: http, mailto, javascript, data and file addresses stay text", () => {
    for (const line of [
      "http://example.org/a",
      "mailto:someone@example.org",
      "javascript:alert(1)",
      "data:text/html,<b>x</b>",
      "file:///etc/passwd",
      "ftp://example.org/a",
      "//example.org/a",
      "www.example.org",
    ]) {
      expect(links(line), line).toEqual([]);
      expect(joined(line), line).toBe(line);
    }
  });

  it("does not link an address with a user name or password, or one with no real host", () => {
    for (const line of ["https://good.example@evil.example/a", "https://user:pass@example.org/", "https://", "https:///x", "https://a b", "https://[::1]/a"]) {
      expect(links(line), line).toEqual([]);
    }
  });

  it("does not link a run of characters that only starts like an address", () => {
    expect(links("https://a.example,https://b.example")).toEqual([]);
  });

  it("treats markup as text: a tag beside an address is never part of it", () => {
    const parts = splitAddresses("<a href=\"x\">https://example.org/a</a><script>alert(1)</script>");
    expect(links("<a href=\"x\">https://example.org/a</a>")).toEqual(["https://example.org/a"]);
    expect(parts.map((part) => part.text).join("")).toBe("<a href=\"x\">https://example.org/a</a><script>alert(1)</script>");
    expect(parts.filter((part) => part.kind === "text").map((part) => part.text)).toContain("<a href=\"x\">");
  });

  it("gives the address in its normal form as the link target", () => {
    expect(links("https://EXAMPLE.org")).toEqual(["https://example.org/"]);
  });
});

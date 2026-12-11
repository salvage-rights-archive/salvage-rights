import { describe, expect, it } from "vitest";
import { REMEMBER_MS, TABLE_SERVERS, serverLabel, serverOrder } from "./servers";

const NOW = 1_000_000_000;

describe("the order the page tries table servers in", () => {
  it("starts with this site, then the hosted servers", () => {
    const order = serverOrder(null, NOW);
    expect(order[0]?.origin).toBe("");
    expect(order.map((server) => server.origin)).toContain("https://salvage-rights-08xnrt.freebuff.site");
    expect(order).toHaveLength(TABLE_SERVERS.length);
  });

  it("puts the server that answered last in front", () => {
    const order = serverOrder({ origin: "https://salvage-rights-08xnrt.freebuff.site", at: NOW }, NOW);
    expect(order[0]?.origin).toBe("https://salvage-rights-08xnrt.freebuff.site");
    expect(order.filter((server) => server.origin === "https://salvage-rights-08xnrt.freebuff.site")).toHaveLength(1);
    expect(order).toHaveLength(TABLE_SERVERS.length);
  });

  it("keeps a saved server the list does not know, but only while it is fresh", () => {
    const saved = { origin: "https://tables.example.org", at: NOW };
    expect(serverOrder(saved, NOW)[0]?.origin).toBe("https://tables.example.org");
    expect(serverOrder(saved, NOW + REMEMBER_MS + 1)[0]?.origin).toBe("");
  });

  it("forgets a time in the future, which no clock should give", () => {
    expect(serverOrder({ origin: "https://tables.example.org", at: NOW + 5000 }, NOW)[0]?.origin).toBe("");
  });
});

describe("the name a player reads", () => {
  it("is the host for a hosted server", () => {
    expect(serverLabel("https://salvage-rights-08xnrt.freebuff.site")).toBe("salvage-rights-08xnrt.freebuff.site");
  });

  it("is 'this site' for the page's own origin", () => {
    expect(serverLabel("")).toBe("this site");
  });
});

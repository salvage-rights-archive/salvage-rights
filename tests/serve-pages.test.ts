// @vitest-environment node
import { createServer } from "node:http";
import type { Server } from "node:http";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

type Io = { readFile: (path: string) => Promise<Buffer>; stat: (path: string) => Promise<{ isDirectory: () => boolean; isFile: () => boolean }> };
type Handler = (request: unknown, response: unknown) => Promise<void>;
const { createPagesHandler } = (await import(pathToFileURL(resolve(process.cwd(), "packages/host/e2e/serve-pages.mjs")).href)) as {
  createPagesHandler: (root: string, io: Io, retry: { attempts: number; delayMs: number }) => Handler;
};

const ROOT = resolve("/site");
const code = (name: string) => Object.assign(new Error(name), { code: name });
const file = { isDirectory: () => false, isFile: () => true };

let server: Server | undefined;
afterEach(() => {
  server?.close();
  server = undefined;
});

/** Serves `files` (path to content) through the handler, with `fail` called first on every read so a test can make it throw. */
async function serve(files: Record<string, string>, fail: (path: string, attempt: number) => Error | undefined = () => undefined) {
  const attempts = new Map<string, number>();
  const io: Io = {
    stat: (path) => (path in files ? Promise.resolve(file) : Promise.reject(code("ENOENT"))),
    readFile: (path) => {
      const attempt = (attempts.get(path) ?? 0) + 1;
      attempts.set(path, attempt);
      const error = fail(path, attempt);
      if (error) return Promise.reject(error);
      return path in files ? Promise.resolve(Buffer.from(files[path] ?? "")) : Promise.reject(code("ENOENT"));
    },
  };
  const handler = createPagesHandler(ROOT, io, { attempts: 4, delayMs: 1 });
  server = createServer((request, response) => void handler(request, response));
  await new Promise<void>((done) => server?.listen(0, "127.0.0.1", done));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  const get = async (path: string) => {
    const reply = await fetch(`http://127.0.0.1:${port}${path}`);
    return { status: reply.status, text: await reply.text() };
  };
  return { get, attempts };
}

describe("serve-pages", () => {
  const site = { [resolve(ROOT, "app.js")]: "code", [resolve(ROOT, "404.html")]: "gone" };

  it("answers a file that exists with 200 and an unknown path with the 404 page", async () => {
    const { get } = await serve(site);
    expect(await get("/salvage-rights/app.js")).toEqual({ status: 200, text: "code" });
    expect(await get("/salvage-rights/nothing.js")).toEqual({ status: 404, text: "gone" });
    expect(await get("/elsewhere/app.js")).toEqual({ status: 404, text: "gone" });
  });

  it("reads a file again when the read fails for a moment, instead of answering 404", async () => {
    const path = resolve(ROOT, "app.js");
    const { get, attempts } = await serve(site, (p, attempt) => (p === path && attempt <= 2 ? code("EBUSY") : undefined));
    expect(await get("/salvage-rights/app.js")).toEqual({ status: 200, text: "code" });
    expect(attempts.get(path)).toBe(3);
  });

  it("answers 503, not 404, when the file cannot be read after every try", async () => {
    const path = resolve(ROOT, "app.js");
    const { get, attempts } = await serve(site, (p) => (p === path ? code("EMFILE") : undefined));
    expect((await get("/salvage-rights/app.js")).status).toBe(503);
    expect(attempts.get(path)).toBe(4);
  });

  it("answers 404 at once for a file that vanished after the check", async () => {
    const path = resolve(ROOT, "app.js");
    const { get, attempts } = await serve(site, (p) => (p === path ? code("ENOENT") : undefined));
    expect((await get("/salvage-rights/app.js")).status).toBe(404);
    expect(attempts.get(path)).toBe(1);
  });
});

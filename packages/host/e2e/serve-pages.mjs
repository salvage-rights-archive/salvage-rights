// Usage: node packages/host/e2e/serve-pages.mjs <dist folder> <port>
//
// A static server that behaves like GitHub Pages for the base path /salvage-rights/: files come from the dist
// folder, but not hidden ones (the upload step of GitHub Pages leaves those out), a directory serves its index.html, any unknown path is answered with the dist folder's 404.html and
// status 404, and anything outside the base path is answered 404.
//
// A file that exists but cannot be read for a moment (the machine is out of file handles, or a scanner holds the
// file) is not "unknown": the read is tried again a few times, and if it still fails the answer is 503, so a page
// that asked for a script or style sheet never gets the 404 page in its place.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";

export const BASE = "/salvage-rights/";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8",
};

/** Error codes that mean the path is not there; any other failure of a read or stat is treated as passing. */
const MISSING = new Set(["ENOENT", "ENOTDIR"]);
const isMissing = (error) => MISSING.has(error?.code);
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/**
 * A request handler for the dist folder `root`. `io` and `retry` are there for the test: the real file system, four tries
 * 25 ms apart.
 */
export function createPagesHandler(root, io = { readFile, stat }, retry = { attempts: 4, delayMs: 25 }) {
  /** Runs `step`, trying again when it fails for a reason other than a missing path. */
  async function persistent(step) {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await step();
      } catch (error) {
        if (isMissing(error) || attempt >= retry.attempts) throw error;
        await pause(retry.delayMs);
      }
    }
  }

  /** The file for a request path, or null when it is missing or lies outside the dist folder. Throws when it cannot be told. */
  async function fileFor(pathname) {
    if (!pathname.startsWith(BASE)) return null;
    let relative;
    try {
      relative = decodeURIComponent(pathname.slice(BASE.length));
    } catch {
      return null;
    }
    if (relative.split("/").some((part) => part.startsWith("."))) return null;
    let target = resolve(root, relative);
    if (target !== root && !target.startsWith(root + sep)) return null;
    try {
      if ((await persistent(() => io.stat(target))).isDirectory()) target = join(target, "index.html");
      if (!(await persistent(() => io.stat(target))).isFile()) return null;
      return target;
    } catch (error) {
      if (isMissing(error)) return null;
      throw error;
    }
  }

  const unavailable = (response) => {
    response.writeHead(503, { "content-type": TYPES[".txt"], "retry-after": "1" });
    response.end("Temporarily unavailable");
  };

  return async (request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    let file;
    try {
      file = await fileFor(pathname);
    } catch {
      unavailable(response);
      return;
    }
    if (file !== null) {
      try {
        const content = await persistent(() => io.readFile(file));
        response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
        response.end(content);
        return;
      } catch (error) {
        if (!isMissing(error)) {
          unavailable(response);
          return;
        }
        // The file vanished after the check: answer as for any unknown path.
      }
    }
    try {
      const page = await persistent(() => io.readFile(join(root, "404.html")));
      response.writeHead(404, { "content-type": TYPES[".html"] });
      response.end(page);
    } catch (error) {
      if (!isMissing(error)) {
        unavailable(response);
        return;
      }
      response.writeHead(404, { "content-type": TYPES[".txt"] });
      response.end("Not found");
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [folder, portText] = process.argv.slice(2);
  if (!folder || !portText) {
    console.error("usage: node serve-pages.mjs <dist folder> <port>");
    process.exit(1);
  }
  const root = resolve(folder);
  const port = Number(portText);
  createServer(createPagesHandler(root)).listen(port, "127.0.0.1", () => {
    console.log(`serving ${root} at http://127.0.0.1:${port}${BASE}`);
  });
}

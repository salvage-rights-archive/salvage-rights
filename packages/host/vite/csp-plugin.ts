import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";

/**
 * The Content Security Policy of a built page. Static hosting sends no headers of ours, so it travels as a meta tag (which cannot carry
 * frame-ancestors, report-uri or sandbox). Everything is our own files; the wrapper talks to no outside service. Each game's pages carry a policy of
 * their own.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** The policy of the 404 page: nothing but its one script, named by its hash. */
export function notFoundPolicy(html: string): string {
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (script === undefined) throw new Error("404.html has no inline script to name in its policy");
  return `default-src 'none'; script-src 'sha256-${createHash("sha256").update(script).digest("base64")}'; base-uri 'none'; form-action 'none'`;
}

const meta = (policy: string) => `<meta http-equiv="Content-Security-Policy" content="${policy}" />`;

/** The built 404 page: the site's base path, the games with a folder of their own (by id), and the page's policy filled in. */
export function notFoundPage(source: string, base: string, games: readonly string[] = []): string {
  const html = source.replaceAll("%BASE_URL%", base).replace("%GAMES%", JSON.stringify(games.map((id) => `${base}${id}/`)));
  return html.replace(/<head>/, `<head>\n    ${meta(notFoundPolicy(html))}`);
}

/**
 * Puts the policy first in the head of the built index.html, and gives the built 404.html (a public file, copied as it
 * is) its base path and its own policy. Built sites only: the dev server reloads modules in ways the policy forbids.
 */
export function cspPlugin(options: { base: string; games?: readonly string[] }): Plugin {
  let outDir = "";
  return {
    name: "salvage-rights-csp",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: {
      order: "post",
      handler: (html) => html.replace(/<head>/, `<head>\n    ${meta(CONTENT_SECURITY_POLICY)}`),
    },
    closeBundle() {
      const file = join(outDir, "404.html");
      writeFileSync(file, notFoundPage(readFileSync(file, "utf8"), options.base, options.games));
    },
  };
}

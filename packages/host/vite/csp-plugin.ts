import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Plugin } from "vite";

/** The one outside service the app talks to (the Mordel import). Pictures of imported units come from it too. */
const MORDEL = "https://mordel.net";
const MORDEL_PICTURES = `${MORDEL} https://www.mordel.net`;
/**
 * Where a build with a shared table may send its requests. A player may run a table server of their own and name it in
 * the Table server box, and a static page cannot know that address when it is built, so the table client may reach any
 * secure (https) address. A server on the player's own computer is allowed over plain http, as the box allows. Nothing
 * else widens: no wss:, no ws:, no plain http elsewhere. The cost is that a script that ran in the page could send data to
 * any https address; scripts are limited to our own files (script-src 'self', no inline scripts), and a build with no shared
 * table keeps the narrow list.
 */
const TABLE_CONNECT = "https: http://localhost:* http://127.0.0.1:*";

/**
 * Does a family's package.json say its games keep a shared table? (`salvageRights.sharedTables`; a test checks that this
 * flag agrees with the family's routes.) The build asks it of each family in the edition.
 */
export function familyKeepsTables(packageJson: unknown): boolean {
  if (typeof packageJson !== "object" || packageJson === null) return false;
  const rights = (packageJson as { salvageRights?: unknown }).salvageRights;
  return typeof rights === "object" && rights !== null && (rights as { sharedTables?: unknown }).sharedTables === true;
}

/**
 * The Content Security Policy of a built page. Static hosting sends no headers of ours, so it travels as a meta tag
 * (which cannot carry frame-ancestors, report-uri or sandbox). Everything is our own files except: styles set on
 * elements (the dolls and sheets size themselves that way), pictures the player loads (data and blob addresses) or
 * that an imported unit shows from mordel.net, and requests to the Mordel API. A build with a shared table (`tables`)
 * may also reach the table server a player names, whatever its address (see TABLE_CONNECT). The card reader, where an
 * edition ships it, compiles WebAssembly.
 */
export function contentSecurityPolicy(options: { ocr: boolean; tables: boolean }): string {
  return [
    "default-src 'self'",
    `script-src 'self'${options.ocr ? " 'wasm-unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob: ${MORDEL_PICTURES}`,
    "font-src 'self'",
    options.tables ? `connect-src 'self' ${TABLE_CONNECT}` : `connect-src 'self' ${MORDEL}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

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
export function cspPlugin(options: { ocr: boolean; tables: boolean; base: string; games?: readonly string[] }): Plugin {
  let outDir = "";
  return {
    name: "salvage-rights-csp",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    transformIndexHtml: {
      order: "post",
      handler: (html) => html.replace(/<head>/, `<head>\n    ${meta(contentSecurityPolicy(options))}`),
    },
    closeBundle() {
      const file = join(outDir, "404.html");
      writeFileSync(file, notFoundPage(readFileSync(file, "utf8"), options.base, options.games));
    },
  };
}

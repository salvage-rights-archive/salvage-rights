// Builds deploy/sites/table-rules.js, the game rules the table server imports, from the modules the pages use.
import { fileURLToPath } from "node:url";
import { build } from "rolldown";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));

export const TABLE_RULES_ENTRY = at("../packages/family-battletech/src/table/server-rules.ts");

/** The Battle Value and price tables: large, only tables, and no order on the board reads them. Without this the bundler keeps them for the statements that build them. */
const TABLES_ONLY = /[\\/]data[\\/](bv|cost|cost-master-rules)\.ts$/;

export function buildTableRules(file = at("../deploy/sites/table-rules.js")) {
  return build({
    input: TABLE_RULES_ENTRY,
    // Only the table helpers are wanted from the shared package; the rest of it is React pages.
    resolve: { alias: { "@salvage-rights/shared": at("../packages/shared/src/table.ts") } },
    // Reading a row of a table does nothing else, so a table that is read into one nobody uses may go too.
    treeshake: { propertyReadSideEffects: false, moduleSideEffects: (id) => !TABLES_ONLY.test(id) },
    // Minified: the bundle carries the board's design data, and it is published by hand.
    output: { file, format: "esm", minify: true },
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildTableRules();

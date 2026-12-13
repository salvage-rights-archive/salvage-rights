// Builds packages/family-battletech/src/table/weapon-table.json from the equipment catalog, with the code the board reads
// a unit's weapons with (maps/weapon-rows.ts). Run it after a change to a weapon; weapon-table.test.ts fails until then.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "rolldown";

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const source = "../packages/family-battletech/src";

const out = mkdtempSync(join(tmpdir(), "weapon-table-"));
const entry = join(out, "entry.ts");
writeFileSync(
  entry,
  `export { loadCatalog } from ${JSON.stringify(at(`${source}/rules/catalog.ts`))};\nexport { weaponRows } from ${JSON.stringify(at(`${source}/maps/weapon-rows.ts`))};\n`,
);
try {
  await build({
    input: entry,
    resolve: { alias: { "@salvage-rights/shared": at("../packages/shared/src/table.ts") } },
    output: { dir: join(out, "built"), format: "esm", entryFileNames: "weapons.mjs" },
  });
  const { loadCatalog, weaponRows } = await import(pathToFileURL(join(out, "built", "weapons.mjs")).href);
  const rows = weaponRows(await loadCatalog());
  // One name to a line, so a change to one weapon reads as one line.
  const lines = Object.entries(rows).map(([name, list]) => `${JSON.stringify(name)}: ${JSON.stringify(list)}`);
  writeFileSync(at(`${source}/table/weapon-table.json`), `{\n${lines.join(",\n")}\n}\n`);
  console.log(`weapon-table.json: ${String(lines.length)} weapons`);
} finally {
  rmSync(out, { recursive: true, force: true });
}

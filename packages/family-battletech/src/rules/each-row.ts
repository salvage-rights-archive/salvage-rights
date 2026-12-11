// Test helper: a table of cases run as ONE test. Same call shape as it.each, so a table keeps its rows, but the suite
// counts one test per table, not one per row. A wrong row fails by name: the message lists each failing row, titled the
// way it.each would have titled it, with the error of that row.
import { format } from "node:util";
import { it } from "vitest";

type Each = typeof it.each;

function rowTitle(name: string, row: unknown, index: number): string {
  const args = Array.isArray(row) ? row : [row];
  // %# is the row index in it.each; util.format does not know it.
  return `#${index} ${format(name.replace(/%#/g, String(index)), ...args)}`;
}

const run = ((cases: readonly unknown[]) => (name: string, fn: (...args: unknown[]) => unknown, timeout?: number) => {
  it(
    name,
    async () => {
      const failures: string[] = [];
      for (const [index, row] of cases.entries()) {
        try {
          await fn(...(Array.isArray(row) ? row : [row]));
        } catch (error) {
          failures.push(`row ${rowTitle(name, row, index)}\n${error instanceof Error ? error.message : String(error)}`);
        }
      }
      if (failures.length > 0) throw new Error(`${failures.length} of ${cases.length} rows failed:\n\n${failures.join("\n\n")}`);
    },
    timeout,
  );
}) as unknown as Each;

export const eachRow: Each = run;

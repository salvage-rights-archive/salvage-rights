import { fileURLToPath } from "node:url";
import { configDefaults, defineConfig } from "vitest/config";
import { MOCKS_A_MODULE, testFilesMatching } from "./scripts/lib/test-files.mjs";

// Three projects share one environment and one setup file; they differ in isolation.
//
//   logic     every `*.test.ts`: rules, data, maps, stores, plugins. No React render. One worker runs many files and keeps
//             its modules between them (`isolate: false`), so the large data tables are imported once, not once per file.
//             That is the whole difference: 456 files took 72 s with a fresh worker for each and 7 s without
//             (docs/test-diet-plan.md, E3). A file in this project must leave nothing behind: put back what it patches on
//             `globalThis` (`indexedDB`, `fetch`, `localStorage`), and keep module-level state out of the code it tests.
//   isolated  the `*.test.ts` files that call `vi.mock` or `vi.doMock`, found by reading them (scripts/lib/test-files.mjs).
//             A worker that keeps its modules has the real module cached from an earlier file, so the mock is not applied
//             to what the file imports (unitStorage.test.ts failed that way, depending on which file ran before it).
//             Each of these files gets a worker of its own, as every file did before.
//   ui        every `*.test.tsx`: React pages in happy-dom. Each file keeps its own worker. These files patch globals and
//             leave the document dirty, and sharing a worker made five of them fail (E5), so they stay isolated.
//             Its setup also makes `userEvent.setup()` skip the timer wait between actions (tests/setup-user-event.ts).
//
// A new test file belongs to whichever project its name and contents pick; there is nothing to register.
const mocking = testFilesMatching(MOCKS_A_MODULE).filter((file) => file.endsWith(".test.ts"));

export default defineConfig({
  // The table server imports its rules as a built file. Tests read the source it is built from, so they are never stale.
  resolve: {
    alias: [{ find: /^\.\/table-rules\.js$/, replacement: fileURLToPath(new URL("./packages/family-battletech/src/table/server-rules.ts", import.meta.url)) }],
  },
  test: {
    environment: "happy-dom",
    setupFiles: ["tests/setup.ts"],
    // UI tests drive whole pages; 5 s is too tight when the machine is busy (see tests/setup.ts).
    testTimeout: 20000,
    exclude: [...configDefaults.exclude, "tests/live/**"], // the live check runs only by hand: npm run mordel:smoke
    projects: [
      {
        extends: true,
        test: {
          name: "logic",
          include: ["packages/*/{src,vite}/**/*.test.ts", "tests/**/*.test.ts"],
          exclude: [...configDefaults.exclude, "tests/live/**", ...mocking],
          isolate: false,
        },
      },
      ...(mocking.length === 0 ? [] : [{ extends: true as const, test: { name: "isolated", include: mocking } }]),
      {
        extends: true,
        test: {
          name: "ui",
          include: ["packages/*/{src,vite}/**/*.test.tsx"],
          setupFiles: ["tests/setup.ts", "tests/setup-user-event.ts"],
        },
      },
    ],
  },
});

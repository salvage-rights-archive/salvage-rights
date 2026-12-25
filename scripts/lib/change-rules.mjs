// What a change touches decides how much is tested. The rules live here once; check-quick, major-change and e2e-run
// read them, and tests/change-rules.test.ts keeps them honest. See AGENTS.md, "Tests".
import { readdirSync } from "node:fs";
import { join } from "node:path";

const norm = (file) => file.replaceAll("\\", "/");

/** A test or spec file: a change to it alone never makes a change major. */
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

// ---------------------------------------------------------------------------------------------------------------------
// 1. Full unit suite. `vitest --changed` follows the import graph, so it cannot see a change that alters how every test
//    runs: dependencies, TypeScript or build settings, the test setup. Those run the whole suite instead.
// ---------------------------------------------------------------------------------------------------------------------
export const FULL_UNIT_TRIGGERS = [
  /(^|\/)package(-lock)?\.json$/,
  /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)(vite|vitest|playwright)(\.[a-z]+)*\.config\.[cm]?[jt]s$/,
  /(^|\/)(setupTests?|test-setup)\.[cm]?[jt]sx?$/,
  /^tests\/setup[^/]*\.ts$/,
  /^scripts\/vitest\.mjs$/,
  /^\.nvmrc$/,
  /^digests$/, // the Dig Digests submodule: the tests read it from disk
];

/** Files that make eslint run over the whole repository instead of the changed files. */
export const FULL_LINT_TRIGGERS = [/(^|\/)package(-lock)?\.json$/, /^eslint\.config\.[cm]?js$/, /^eslint-rules\//, /(^|\/)tsconfig[^/]*\.json$/];

export const matchesAny = (file, patterns) => patterns.some((pattern) => pattern.test(norm(file)));

// ---------------------------------------------------------------------------------------------------------------------
// 2. The major-change rule: a change that might break everything else, so the full check and the full browser run
//    happen on it (locally, at ship time). Anything else gets the quick check only; the nightly run covers the rest.
// ---------------------------------------------------------------------------------------------------------------------
export const MAJOR_AREAS = [
  {
    area: "dependencies",
    patterns: [/(^|\/)package(-lock)?\.json$/, /^\.nvmrc$/],
  },
  {
    area: "build, test and CI configuration",
    patterns: [
      /(^|\/)tsconfig[^/]*\.json$/,
      /(^|\/)(vite|vitest|playwright)(\.[a-z]+)*\.config\.[cm]?[jt]s$/,
      /^eslint\.config\.[cm]?js$/,
      /^eslint-rules\//,
      /^tests\/setup[^/]*\.ts$/,
      /^scripts\//,
      /^\.github\/workflows\//,
      /^editions\//,
      /^site\.config\.json$/,
      /^packages\/host\/vite\//,
      /^packages\/host\/e2e\/(fixtures\.ts|urls\.ts|serve-pages\.mjs)$/,
    ],
  },
  {
    area: "packages/shared",
    patterns: [/^packages\/shared\//],
  },
  {
    area: "host core (shell, router, app entry)",
    patterns: [
      /^packages\/host\/index\.html$/,
      /^packages\/host\/public\/404\.html$/,
      /^packages\/host\/src\/[^/]+\.(ts|tsx)$/, // main, App, routes, startup, settings, pwa: the files directly in src
      /^packages\/host\/src\/pages\/FamilyRoutePage\.tsx$/,
      /^packages\/host\/src\/components\/(Header|Footer|AppErrorBoundary)\.tsx$/,
    ],
  },
];

/**
 * Sorts a change into the major areas. Returns [{ area, files }] for the areas it touches, empty when the change is
 * not major. Test files and documentation never count by themselves.
 */
export function majorAreas(files) {
  const found = [];
  for (const { area, patterns } of MAJOR_AREAS) {
    const hit = files.map(norm).filter((file) => !TEST_FILE.test(file) && !/\.md$/.test(file) && matchesAny(file, patterns));
    if (hit.length > 0) found.push({ area, files: hit });
  }
  return found;
}

// ---------------------------------------------------------------------------------------------------------------------
// 3. Browser specs. Every spec in packages/host/e2e is one of two apps: the BattleTech family on the free edition, and
//    Ten Thousand Fleets. (The ten-thousand-fleets edition has no spec of its own; its spec drives that family inside
//    the dev build.) Cross-cutting specs (shell, accessibility, pwa, ocr) belong to the free app.
// ---------------------------------------------------------------------------------------------------------------------
export const E2E_DIR = "packages/host/e2e";
export const APPS = ["free", "ten-thousand-fleets"];

/** The spec names (file name without .spec.ts) found in the e2e folder. */
export function allSpecs(root = process.cwd()) {
  return readdirSync(join(root, E2E_DIR))
    .filter((name) => name.endsWith(".spec.ts"))
    .map((name) => name.slice(0, -".spec.ts".length))
    .sort();
}

export function specsForApp(app, specs) {
  if (!APPS.includes(app)) throw new Error(`unknown app "${app}" (one of: ${APPS.join(", ")})`);
  return specs.filter((name) => (name === "ten-thousand-fleets") === (app === "ten-thousand-fleets"));
}

/** A shell-style pattern (`*` is any run of characters, `|` separates alternatives) as an anchored expression. */
export function glob(pattern) {
  const parts = pattern.split("|").map((part) => part.replace(/[.+?^${}()[\]\\]/g, "\\$&").replaceAll("*", ".*"));
  return new RegExp(`^(?:${parts.join("|")})$`);
}

// Changed path -> the specs that exercise it. First match wins for a file. Same table as .superpowers/quick-check.sh
// (keep them in step), with three changes: a changed spec maps to itself first (under packages/host/e2e it used to
// fall into the host rule), the Ten Thousand Fleets package comes early (its `rpg` and `maps` folders are not
// BattleTech's), and later specs are added: lam modes, pilot SPAs, level three, OCR.
export const E2E_MAP = [
  ["*/e2e/*.spec.ts", null], // the spec itself, named by the path
  ["packages/family-ten-thousand-fleets/*", "ten-thousand-fleets"],
  ["packages/host/vite/ocr-plugin*|*/scan/*|*/ocr*|*/Ocr*", "ocr"],
  ["packages/shared/src/pages/*|*/ui/fan-tro/*", "archaeology-tro digests page-heights"],
  ["packages/host/*|packages/shared/*", "accessibility pwa page-heights"],
  ["*/lam*|*/Lam*", "classic-lam-modes"],
  ["*co-spas*|*PilotSpas*", "classic-pilot-spas"],
  ["*level-three*|*LevelThree*", "master-rules-level-three"],
  ["*/ui/maps/*|*/maps/*|*/table/*|deploy/sites/*", "classic alpha-strike-table mechwarrior-rpg map-board-shared map-board-options"],
  ["*/ui/aces/*|*/aces/*", "aces aces-game aces-sortie aces-campaigns aces-after"],
  [
    "*/alpha-strike/*|*/ui/as/*|*AsHome*",
    "alpha-strike alpha-strike-aero alpha-strike-formations alpha-strike-packs alpha-strike-print alpha-strike-spas alpha-strike-specials",
  ],
  ["*/aero/*|*Aero*|*battlespace*|*BattleSpace*", "aerotech aero-ready-made battlespace battlespace-large-320 legacy-fighters"],
  ["*/gothic/*", "gothic"],
  ["*/rpg/*|*Rpg*|*mechwarrior*", "mechwarrior-rpg"],
  ["*/succession/*", "classic"],
  ["*/building*|*Building*|*structure*", "building-legacy building-multihex mobile-structure gun-emplacement"],
  ["*/infantry*|*Infantry*", "infantry master-rules-infantry"],
  ["*/battlearmor*|*BattleArmor*", "classic-battlearmor"],
  ["*/vehicle*|*Vehicle*|*support*", "vehicle support-vehicle"],
  ["*/protomech*|*Proto*", "protomech"],
  ["packages/family-battletech/src/ui/HomePage*|*/ui/classic*|*classicTypes*", "classic classic-wiring apocryphal"],
  [
    "packages/family-battletech/src/data/*|packages/family-battletech/src/rules/*|packages/family-battletech/src/editions/*",
    "classic classic-master-rules master-rules-1998 fourth-edition second-edition-ready-made battledroids apocryphal old-sheets",
  ],
  ["packages/family-battletech/*", "classic"],
].map(([pattern, specs]) => ({ re: glob(pattern), specs: specs === null ? null : specs.split(" ") }));

/** The specs to run for a set of changed files: the mapped ones plus `shell` as a smoke test. Unknown names are dropped. */
export function specsForChanges(files, specs) {
  const wanted = new Set(["shell"]);
  for (const raw of files) {
    const file = norm(raw);
    const entry = E2E_MAP.find((candidate) => candidate.re.test(file));
    if (!entry) continue;
    if (entry.specs === null) wanted.add(file.split("/").at(-1).replace(/\.spec\.ts$/, ""));
    else for (const name of entry.specs) wanted.add(name);
  }
  return specs.filter((name) => wanted.has(name));
}

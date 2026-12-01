// Builds the atlas star table: everything HYG carries inside 55 ly, plus the faint host stars of the further systems,
// which HYG does not reach. HYG (Hipparcos + Yale + Gliese) is CC BY-SA 4.0 — see THIRD_PARTY.md. Only the facts the
// map needs are kept, and the shipped file is a small extract rather than the database.
// Regenerate with: node scripts/build-starfield.mjs /path/to/hygdata_v41.csv
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const PARSEC_LY = 3.261563777;
// The nearest charted system is Ross 128 at 11 ly; the furthest is Senja at 1,194 ly. HYG covers the near field well;
// the Kepler, K2 and TOI hosts are far too faint for it and are listed by hand below.
const MAX_LY = 55;
const MAX_MAG = 11.5;

const csvPath = process.argv[2];
if (csvPath === undefined) {
  console.error("usage: node scripts/build-starfield.mjs <hygdata_v41.csv>");
  process.exit(1);
}

// Names for the stars the map actually names, so a reader does not meet "52Tau Cet" or "Eps Ind".
const NAMES = new Map([
  ["hyg-70666", "Proxima Centauri"],
  ["hyg-71456", "Alpha Centauri A"],
  ["hyg-8087", "Tau Ceti"],
  ["hyg-16496", "Epsilon Eridani"],
  ["hyg-108526", "Epsilon Indi"],
  ["hyg-103879", "61 Cygni"],
  ["hyg-32263", "Sirius"],
  ["hyg-87665", "Barnard's Star"],
  ["hyg-53879", "Lalande 21185"],
  ["hyg-92115", "Ross 154"],
  ["hyg-57375", "Ross 128"],
  ["hyg-113687", "Lacaille 9352"],
  ["hyg-57371", "Gliese 445"],
  ["hyg-74766", "Gliese 581"],
]);

/**
 * Host stars of the systems David names, from the NASA Exoplanet Archive's `pscomppars` table (Gaia-based parallax,
// positions ICRS J2000, distance in parsecs converted to light years). They are too faint for HYG. K2-72's own
 * distance and type come from Wikipedia (216.9 ly, M2V), as the archive's parallax is 66.43 pc = 216.7 ly.
 */
const MANUAL = [
  { id: "teegarden", name: "Teegarden's Star", designation: "2MASS J02530084+1652532", ra: 43.2537, dec: 16.8813, distanceLy: 12.497, magnitude: 15.13, spectral: "M7V", constellation: "Ari" },
  { id: "trappist-1", name: "TRAPPIST-1", designation: "2MASS J23062928-0502285", ra: 346.6263919, dec: -5.0434618, distanceLy: 40.55, magnitude: 18.798, spectral: "M8V", constellation: "Aqr" },
  { id: "lhs-1140", name: "LHS 1140", designation: "GJ 3053 · 2MASS J00445933-1516175", ra: 11.248632, dec: -15.2741085, distanceLy: 48.88, magnitude: 14.18, spectral: "M4.5V", constellation: "Cet" },
  { id: "gj-1061", name: "GJ 1061", designation: "LHS 1565 · 2MASS J03360078-4451310", ra: 54.0032486, dec: -44.5143104, distanceLy: 11.98, magnitude: 13.09, spectral: "M5.5V", constellation: "Hor" },
  { id: "gliese-667", name: "Gliese 667 C", designation: "GJ 667 C · HD 156384 C", ra: 259.7510609, dec: -34.9977651, distanceLy: 23.63, magnitude: 10.22, spectral: "M1.5V", constellation: "Sco" },
  { id: "gliese-12", name: "Gliese 12", designation: "2MASS J00154517+1333272", ra: 3.9579137, dec: 13.5576175, distanceLy: 39.82, magnitude: 12.65, spectral: "M4V", constellation: "Psc" },
  { id: "wolf-1069", name: "Wolf 1069", designation: "GJ 1253 · 2MASS J20261509+5831170", ra: 306.5242477, dec: 58.5753044, distanceLy: 31.25, magnitude: 13.18, spectral: "M5V", constellation: "Cyg" },
  { id: "toi-700", name: "TOI-700", designation: "TIC 150428135", ra: 97.0957165, dec: -65.5786149, distanceLy: 101.51, magnitude: 13.15, spectral: "M2.5V", constellation: "Dor" },
  { id: "lp-890-9", name: "LP 890-9", designation: "TOI-4306 · 2MASS J04163062-2818466", ra: 64.1309096, dec: -28.3157909, distanceLy: 105.77, magnitude: 18.0, spectral: "M6V", constellation: "Eri" },
  { id: "toi-715", name: "TOI-715", designation: "TIC 271971130", ra: 113.8523276, dec: -73.5774089, distanceLy: 138.3, magnitude: 16.4, spectral: "M4V", constellation: "Vol" },
  { id: "k2-3", name: "K2-3", designation: "EPIC 201367065", ra: 172.3353708, dec: -1.4551364, distanceLy: 143.74, magnitude: 12.17, spectral: "M0V", constellation: "Leo" },
  { id: "k2-72", name: "K2-72", designation: "EPIC 206209135", ra: 334.6227504, dec: -9.6120084, distanceLy: 216.69, magnitude: 15.37, spectral: "M2V", constellation: "Aqr" },
  { id: "kepler-1649", name: "Kepler-1649", designation: "KOI-3138 · 2MASS J19300071+4149478", ra: 292.5029676, dec: 41.8299933, distanceLy: 300.72, magnitude: 16.5, spectral: "M5V", constellation: "Cyg" },
  { id: "kepler-296", name: "Kepler-296", designation: "KOI-1422 · 2MASS J19060960+4926141", ra: 286.5400278, dec: 49.4372614, distanceLy: 544.68, magnitude: 15.0, spectral: "M2V", constellation: "Dra" },
  { id: "kepler-186", name: "Kepler-186", designation: "KOI-571 · 2MASS J19543501+4357400", ra: 298.652736, dec: 43.9549884, distanceLy: 579.23, magnitude: 14.62, spectral: "M1V", constellation: "Cyg" },
  { id: "kepler-1652", name: "Kepler-1652", designation: "KOI-2626 · 2MASS J19372785+4954541", ra: 294.3660313, dec: 49.9150219, distanceLy: 821.91, magnitude: 13.4, spectral: "M2V", constellation: "Dra" },
  { id: "kepler-1229", name: "Kepler-1229", designation: "KOI-2418 · 2MASS J19495684+4659480", ra: 297.4868347, dec: 46.9966782, distanceLy: 865.87, magnitude: 15.7, spectral: "M2V", constellation: "Cyg" },
  { id: "kepler-62", name: "Kepler-62", designation: "KOI-701 · 2MASS J18525138+4520488", ra: 283.2125621, dec: 45.3496992, distanceLy: 981.32, magnitude: 13.75, spectral: "K2V", constellation: "Lyr" },
  { id: "kepler-442", name: "Kepler-442", designation: "KOI-4742 · 2MASS J19012797+3916482", ra: 285.3666029, dec: 39.2800704, distanceLy: 1193.55, magnitude: 14.9, spectral: "K5V", constellation: "Lyr" },
];

const normalise = (text) =>
  text
    .replace(/\s+/g, " ")
    .replace(/^Gliese Gl /, "Gliese ")
    .trim();

const text = readFileSync(csvPath, "utf8");
const rows = text.split(/\r?\n/).filter((line) => line.length > 0);
const header = rows.shift().split(",").map((cell) => cell.replace(/^"|"$/g, ""));
const column = new Map(header.map((name, index) => [name, index]));

const cell = (fields, name) => {
  const value = fields[column.get(name)] ?? "";
  return value.replace(/^"|"$/g, "");
};

const stars = [];
for (const line of rows) {
  const fields = line.split(",");
  const distanceLy = Number(cell(fields, "dist")) * PARSEC_LY;
  const magnitude = Number(cell(fields, "mag"));
  if (!Number.isFinite(distanceLy) || distanceLy <= 0 || distanceLy > MAX_LY) continue;
  // Brightness cutoff for the wider field, lifted inside 20 ly so a faint nearby star still appears.
  if (!Number.isFinite(magnitude) || (magnitude > MAX_MAG && distanceLy > 20)) continue;
  if (Number(cell(fields, "comp")) > 1) continue;

  const id = `hyg-${cell(fields, "id")}`;
  const proper = cell(fields, "proper");
  // The catalogue writes the Gliese number as "Gl 551"; the app names it "Gliese 551".
  const gliese = cell(fields, "gl").replace(/^Gl\s*/, "");
  const hip = cell(fields, "hip");
  const bf = cell(fields, "bf");

  const name =
    NAMES.get(id) ??
    normalise(proper !== "" ? proper : bf !== "" ? bf : gliese !== "" ? `Gliese ${gliese}` : `HIP ${hip}`);
  if (name === "" || cell(fields, "ra") === "") continue;

  const designation = normalise(
    [gliese !== "" ? `Gliese ${gliese}` : "", hip !== "" ? `HIP ${hip}` : ""]
      .filter((part) => part !== "")
      .join(" · "),
  );

  stars.push({
    id,
    name,
    designation: designation === "" ? name : designation,
    // HYG's `ra` is in hours; the table and the projection work in degrees.
    ra: Number(cell(fields, "ra")) * 15,
    dec: Number(cell(fields, "dec")),
    distanceLy: Math.round(distanceLy * 1000) / 1000,
    magnitude: Math.round(magnitude * 100) / 100,
    spectral: cell(fields, "spect") || "unknown",
    constellation: cell(fields, "con"),
    proper: NAMES.has(id) || proper !== "",
  });
}

// A hand-added host is skipped when HYG already carries it (Ross 128, GJ 1002, Luyten's Star and Teegarden's Star are
// all in one or the other list).
for (const star of MANUAL) {
  const duplicate = stars.some(
    (entry) => Math.abs(entry.distanceLy - star.distanceLy) < 0.05 && Math.abs(entry.ra - star.ra) < 0.05,
  );
  if (duplicate) continue;
  stars.push({
    id: star.id,
    name: star.name,
    designation: star.designation,
    ra: star.ra,
    dec: star.dec,
    distanceLy: star.distanceLy,
    magnitude: star.magnitude,
    spectral: star.spectral,
    constellation: star.constellation,
    proper: true,
  });
}

stars.sort((a, b) => a.distanceLy - b.distanceLy);
stars.unshift({
  id: "sol",
  name: "Sol",
  designation: "The Sun",
  ra: 0,
  dec: 0,
  distanceLy: 0,
  magnitude: -26.7,
  spectral: "G2V",
  constellation: "",
  proper: true,
});

const out = [];
out.push("// The real sky behind the atlas: every star the map plots, with its J2000 position and distance.");
out.push("//");
out.push("// Generated by `scripts/build-starfield.mjs`. Positions, distances and spectral types come from the HYG");
out.push("// database v4.1 (Hipparcos + Yale Bright Star + Gliese, CC BY-SA 4.0) and, for the faint host stars of the");
out.push("// further systems, from the NASA Exoplanet Archive's pscomppars table (Gaia parallaxes). See THIRD_PARTY.md.");
out.push("// Only the factual fields below are kept. Do not hand-edit; rerun the script.");
out.push("");
out.push("export interface RealStar {");
out.push("  readonly id: string;");
out.push("  readonly name: string;");
out.push("  /** Catalogue designations, joined. */");
out.push("  readonly designation: string;");
out.push("  /** Right ascension, degrees, J2000. */");
out.push("  readonly ra: number;");
out.push("  /** Declination, degrees, J2000. */");
out.push("  readonly dec: number;");
out.push("  readonly distanceLy: number;");
out.push("  readonly magnitude: number;");
out.push("  readonly spectral: string;");
out.push("  /** IAU constellation abbreviation. */");
out.push("  readonly constellation: string;");
out.push("  /** True when the name is a proper name rather than a catalogue designation. */");
out.push("  readonly proper: boolean;");
out.push("}");
out.push("");
out.push(`/** ${String(stars.length)} stars, Sol first, then outward from 4 ly to 1,194 ly. */`);
out.push("export const REAL_STARS: readonly RealStar[] = [");
for (const star of stars) {
  out.push(
    `  { id: "${star.id}", name: ${JSON.stringify(star.name)}, designation: ${JSON.stringify(star.designation)}, ra: ${String(star.ra)}, dec: ${String(star.dec)}, distanceLy: ${String(star.distanceLy)}, magnitude: ${String(star.magnitude)}, spectral: ${JSON.stringify(star.spectral)}, constellation: ${JSON.stringify(star.constellation)}, proper: ${String(star.proper)} },`,
  );
}
out.push("];");
out.push("");
out.push("export const STAR_BY_ID: ReadonlyMap<string, RealStar> = new Map(");
out.push("  REAL_STARS.map((star) => [star.id, star]),");
out.push(");");
out.push("");
out.push("export const starById = (id: string | undefined): RealStar | undefined =>");
out.push("  id === undefined ? undefined : STAR_BY_ID.get(id);");
out.push("");

const here = dirname(fileURLToPath(import.meta.url));
const target = resolve(here, "../packages/family-ten-thousand-fleets/src/data/stars.ts");
writeFileSync(target, out.join("\n"), "utf8");
console.log(`wrote ${String(stars.length)} stars to ${target}`);

// Beyond 55 ly the chart stops naming stars, but the plate still has 500 pixels of sky to fill. HYG holds 85,000
// primaries out to 1,200 ly, far more than can be drawn; each distance band keeps only stars bright enough to be worth
// a dot at that range, which flattens the density across the logarithmic plate.
const BANDS = [
  { fromLy: 55, toLy: 100, maxMagnitude: 9 },
  { fromLy: 100, toLy: 200, maxMagnitude: 7.5 },
  { fromLy: 200, toLy: 400, maxMagnitude: 6.5 },
  { fromLy: 400, toLy: 700, maxMagnitude: 5.9 },
  { fromLy: 700, toLy: 1200, maxMagnitude: 5.5 },
];
const FIELD_LIMIT_LY = 1200;

const deep = [];
for (const line of rows) {
  if (line === "") continue;
  const fields = line.split(",");
  const distanceLy = Number(cell(fields, "dist")) * PARSEC_LY;
  const magnitude = Number(cell(fields, "mag"));
  const ra = Number(cell(fields, "ra")) * 15;
  if (!Number.isFinite(distanceLy) || distanceLy <= 55 || distanceLy > FIELD_LIMIT_LY) continue;
  if (!Number.isFinite(magnitude) || !Number.isFinite(ra) || cell(fields, "ra") === "") continue;
  if (Number(cell(fields, "comp")) > 1) continue;
  const band = BANDS.find((entry) => distanceLy <= entry.toLy);
  if (band === undefined || magnitude > band.maxMagnitude) continue;
  // A far star is one dot until it is clicked; then it needs a name to give. Hipparcos first, then Henry Draper, then
  // Gliese, then the catalogue row itself, so every dot can answer for itself without inventing anything.
  const hip = cell(fields, "hip");
  const hd = cell(fields, "hd");
  const gliese = cell(fields, "gl").replace(/^Gl\s*/, "");
  const designation =
    hip !== ""
      ? `HIP ${hip}`
      : hd !== ""
        ? `HD ${hd}`
        : gliese !== ""
          ? `Gliese ${gliese}`
          : `HYG ${cell(fields, "id")}`;
  deep.push({
    ra,
    dec: Number(cell(fields, "dec")),
    distanceLy,
    magnitude,
    label: `${designation}|${cell(fields, "spect")}|${cell(fields, "con")}`,
  });
}
deep.sort((a, b) => a.distanceLy - b.distanceLy);

const field = [];
field.push("// The far sky: every star the plate draws past the 55 ly catalogue, as [ra, dec, distance, magnitude] quads.");
field.push("//");
field.push("// Generated by `scripts/build-starfield.mjs` from HYG v4.1 (CC BY-SA 4.0 — see THIRD_PARTY.md). Kept as flat");
field.push("// numbers because the map plots these as a single path, not as objects; positions are J2000, degrees.");
field.push(`/** ${String(deep.length)} stars between 55 and ${String(FIELD_LIMIT_LY)} ly, furthest last. */`);
field.push("export const DEEP_FIELD: readonly number[] = [");
// Six quads to a line keeps the file scannable without making a single 200,000-character row.
for (let index = 0; index < deep.length; index += 6) {
  const chunk = deep
    .slice(index, index + 6)
    .map(
      (star) =>
        `${star.ra.toFixed(2)}, ${star.dec.toFixed(2)}, ${star.distanceLy.toFixed(1)}, ${star.magnitude.toFixed(2)}`,
    );
  const last = index + 6 >= deep.length;
  field.push(`  ${chunk.join(", ")}${last ? "" : ","}`);
}
field.push("];");
field.push("");
field.push("/** One `designation|spectral type|constellation` string per star, in the same order as the quads. */");
field.push("export const DEEP_LABELS: readonly string[] = [");
for (let index = 0; index < deep.length; index += 4) {
  const chunk = deep.slice(index, index + 4).map((star) => JSON.stringify(star.label));
  const last = index + 4 >= deep.length;
  field.push(`  ${chunk.join(", ")}${last ? "" : ","}`);
}
field.push("];");
field.push("");

const fieldTarget = resolve(here, "../packages/family-ten-thousand-fleets/src/data/deepfield.ts");
writeFileSync(fieldTarget, field.join("\n"), "utf8");
console.log(`wrote ${String(deep.length)} field stars to ${fieldTarget}`);

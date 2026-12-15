#!/usr/bin/env node
// Convert HeavyMetal designs to JSON and back:
//   node scripts/heavymetal-convert.mjs input.hmp output.json
//   node scripts/heavymetal-convert.mjs input.json output.hmp
//   node scripts/heavymetal-convert.mjs --to json input.hma
// Formats: hmp, hmv, hma, hmb/hmba, hml, and json (canonical document).
import fs from "node:fs";
import path from "node:path";
import {
  HEAVY_METAL_FORMATS,
  HeavyMetalError,
  detectHeavyMetalFormat,
  formatFromFileName,
  normalizeHeavyMetalFormat,
  readHeavyMetal,
  writeHeavyMetal,
} from "./lib/heavymetal/index.mjs";

const HELP = `HeavyMetal converter

Usage:
  node scripts/heavymetal-convert.mjs [options] <input> [output]

Input is a HeavyMetal file (.hmp, .hmv, .hma, .hmb/.hmba, .hml) or a canonical
JSON document written by this tool. Output is JSON, or a HeavyMetal binary of the
same kind as the document.

Options:
  --from <format>   input format: ${HEAVY_METAL_FORMATS.join(", ")}, json
  --to <format>     output format: ${HEAVY_METAL_FORMATS.join(", ")}, json
  --validate        parse, serialize, re-parse and verify the round trip
  -h, --help        show this help

If output is omitted, JSON is written to stdout (binary output needs a path).
Formats are also inferred from file extensions (.hmb and .hmba both mean HMBA).

Edit rules: readable fields win over their numeric code siblings. Raw-backed
custom definitions and HMBA item bodies must be restored or edited in raw form;
edits to labels derived from those raw bytes are rejected, not silently ignored.`;

function parseArgs(argv) {
  const out = { from: undefined, to: undefined, validate: false, help: false, positional: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") out.help = true;
    else if (arg === "--validate") out.validate = true;
    else if (arg === "--from" || arg === "--to") {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) throw new HeavyMetalError(`missing value for ${arg}`);
      out[arg.slice(2)] = value;
      i += 1;
    } else if (arg.startsWith("--from=") || arg.startsWith("--to=")) {
      const eq = arg.indexOf("=");
      out[arg.slice(2, eq)] = arg.slice(eq + 1);
    } else if (arg.startsWith("-")) {
      throw new HeavyMetalError(`unknown option: ${arg}`);
    } else {
      out.positional.push(arg);
    }
  }
  return out;
}

function outputFormat(raw) {
  const text = raw?.trim().toLowerCase();
  if (!text) return undefined;
  if (text === "json" || text === ".json") return "json";
  const fmt = normalizeHeavyMetalFormat(text);
  if (fmt) return fmt;
  throw new HeavyMetalError(`unknown format ${JSON.stringify(raw)}`);
}

function inputFormat(raw) {
  if (raw === undefined) return undefined;
  if (raw.trim().toLowerCase() === "json") return "json";
  const fmt = normalizeHeavyMetalFormat(raw);
  if (fmt) return fmt;
  throw new HeavyMetalError(`unknown input format ${JSON.stringify(raw)}`);
}

function formatForOutputPath(outputPath) {
  if (!outputPath) return undefined;
  if (outputPath.toLowerCase().endsWith(".json")) return "json";
  return formatFromFileName(outputPath);
}

function parseCanonicalJson(text, fileName) {
  let doc;
  try {
    doc = JSON.parse(text);
  } catch (error) {
    throw new HeavyMetalError(`${fileName}: invalid JSON (${error instanceof Error ? error.message : String(error)})`);
  }
  if (doc === null || typeof doc !== "object" || Array.isArray(doc)) throw new HeavyMetalError(`${fileName}: JSON must hold a HeavyMetal document object`);
  if (typeof doc.kind !== "string") throw new HeavyMetalError(`${fileName}: document needs a "kind" field`);
  return doc;
}

function deepEqualJson(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function stripRaw(value) {
  if (Array.isArray(value)) return value.map(stripRaw);
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, entry] of Object.entries(value)) {
      if (key === "raw") continue;
      // Derived display fields can be rebuilt; keep them for comparison because
      // they are deterministic from the structured fields.
      out[key] = stripRaw(entry);
    }
    return out;
  }
  return value;
}

function main(argv) {
  const args = parseArgs(argv);
  if (args.help) {
    console.log(HELP);
    return 0;
  }
  if (args.positional.length < 1 || args.positional.length > 2) throw new HeavyMetalError("give an input file and optionally an output file (use --help)");
  const [inputPath, outputPath] = args.positional;
  if (!fs.existsSync(inputPath) || !fs.statSync(inputPath).isFile()) throw new HeavyMetalError(`input file not found: ${inputPath}`);
  const fromText = inputFormat(args.from);
  const binaryInput = fromText ? fromText !== "json" : !inputPath.toLowerCase().endsWith(".json");
  const bytes = fs.readFileSync(inputPath);
  let doc;
  if (binaryInput) {
    const format = fromText ?? formatFromFileName(inputPath) ?? detectHeavyMetalFormat(bytes);
    doc = readHeavyMetal(bytes, { format, fileName: inputPath });
  } else {
    doc = parseCanonicalJson(bytes.toString("utf8"), inputPath);
  }
  let target = outputFormat(args.to);
  if (!target) target = formatForOutputPath(outputPath);
  if (!target && outputPath === undefined) target = "json";
  if (!target) throw new HeavyMetalError("cannot infer output format; pass --to <format> or use a .hmp/.hmv/.hma/.hmb/.hmba/.hml/.json output name");
  if (target !== "json") {
    const docKind = normalizeHeavyMetalFormat(doc.kind ?? "");
    if (docKind && docKind !== target) {
      throw new HeavyMetalError(`document is ${doc.kind}; it cannot be written as ${target}`);
    }
  }
  if (outputPath === undefined && target !== "json") throw new HeavyMetalError("binary output needs an output file path");
  let output;
  if (target === "json") {
    output = Buffer.from(`${JSON.stringify(doc, null, 2)}\n`, "utf8");
  } else {
    output = writeHeavyMetal(doc, { format: target });
  }
  if (args.validate) {
    if (target === "json") {
      const reparsed = parseCanonicalJson(output.toString("utf8"), "generated JSON");
      if (!deepEqualJson(stripRaw(doc), stripRaw(reparsed))) throw new HeavyMetalError("validate: JSON round trip changed the document");
    } else {
      const reparsed = readHeavyMetal(output, { format: target });
      if (!deepEqualJson(stripRaw(doc), stripRaw(reparsed))) throw new HeavyMetalError("validate: binary re-read changed the document");
    }
  }
  if (outputPath === undefined) process.stdout.write(output);
  else {
    fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
    fs.writeFileSync(outputPath, output);
    const kind = target === "json" ? "JSON" : target.toUpperCase();
    const warnings = Array.isArray(doc.warnings) ? doc.warnings : [];
    console.error(`wrote ${outputPath} (${kind}, ${output.length} bytes)${warnings.length ? `; ${warnings.length} note(s)` : ""}`);
  }
  return 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  const message = error instanceof HeavyMetalError ? error.message : error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}

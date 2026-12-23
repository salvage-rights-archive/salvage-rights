// Unified HeavyMetal converter API:
//   readHeavyMetal(bytes, { format?, fileName? }) -> canonical document
//   writeHeavyMetal(document, { format? }) -> Buffer
// Supported formats: hmp, hmv, hma, hmba (.hmb/.hmba) and hml.
import { asBuffer } from "./binary.mjs";
import { HeavyMetalError, badDocument } from "./errors.mjs";
import { readHmp, writeHmp } from "./hmp.mjs";
import { readHmv, writeHmv } from "./hmv.mjs";
import { readHma, writeHma } from "./hma.mjs";
import { readHmba, writeHmba } from "./hmba.mjs";
import { readHml, writeHml } from "./hml.mjs";

export { HeavyMetalError } from "./errors.mjs";

export const HEAVY_METAL_FORMATS = ["hmp", "hmv", "hma", "hmba", "hml"];

const EXTENSIONS = {
  ".hmp": "hmp",
  ".hmv": "hmv",
  ".hma": "hma",
  ".hmb": "hmba",
  ".hmba": "hmba",
  ".hml": "hml",
};

/** @param {string} value */
export function normalizeHeavyMetalFormat(value) {
  if (typeof value !== "string") return undefined;
  const lower = value.trim().toLowerCase().replace(/^\./, "");
  if (lower === "hmb" || lower === "hmba" || lower === "battlearmor") return "hmba";
  if (lower === "hmp" || lower === "hmv" || lower === "hma" || lower === "hml") return lower;
  return undefined;
}

/** @param {string} fileName */
export function formatFromFileName(fileName) {
  if (typeof fileName !== "string") return undefined;
  const match = /(\.[a-z0-9]+)$/i.exec(fileName.trim());
  if (!match) return undefined;
  return EXTENSIONS[match[1].toLowerCase()];
}

/**
 * Detect a HeavyMetal format from the first bytes of a file.
 * @param {Uint8Array | Buffer} input
 * @returns {"hmp"|"hmv"|"hma"|"hmba"|"hml"}
 */
export function detectHeavyMetalFormat(input) {
  const b = asBuffer(input);
  if (b.length >= 9 && b.subarray(0, 4).toString("latin1") === "HMBA") return "hmba";
  if (b.length >= 5) {
    const version = b.subarray(0, 5).toString("latin1");
    if (version === "V1.00" || /^V0\.\d\d$/.test(version)) return "hma";
    if (version === "V5.00") return "hmp";
    if (version === "V2.00") {
      if (b.length >= 11) {
        const word7 = b.readUInt16LE(7);
        const len9 = b.readUInt16LE(9);
        // HMV stores a movement bitfield at offset 7 (bit 1024/2048 set in the
        // recovered files); HML stores a small ProtoMech mass there and its
        // design name starts at offset 9.
        if (word7 < 1000 && len9 >= 1 && len9 <= 200 && 11 + len9 <= b.length) return "hml";
        if ((word7 & 1016) !== 0) return "hmv";
      }
      throw new HeavyMetalError("HeavyMetal: unrecognized V2.00 header (cannot tell HMV from HML)", { kind: "HeavyMetal", offset: 7 });
    }
  }
  throw new HeavyMetalError("HeavyMetal: unrecognized file header (not HMP, HMV, HMA, HMBA or HML)", { kind: "HeavyMetal", offset: 0 });
}

const READERS = { hmp: readHmp, hmv: readHmv, hma: readHma, hmba: readHmba, hml: readHml };
const WRITERS = { hmp: writeHmp, hmv: writeHmv, hma: writeHma, hmba: writeHmba, hml: writeHml };

/**
 * Parse a HeavyMetal file into a canonical JSON-safe document.
 * @param {Uint8Array | Buffer} input
 * @param {{ format?: string, fileName?: string } | string} [options]
 */
export function readHeavyMetal(input, options = {}) {
  const opts = typeof options === "string" ? { fileName: options } : options;
  const bytes = asBuffer(input);
  const requested = opts.format ? normalizeHeavyMetalFormat(opts.format) : undefined;
  if (opts.format && !requested) throw new HeavyMetalError(`HeavyMetal: unknown format ${JSON.stringify(opts.format)}`);
  const fromName = opts.fileName ? formatFromFileName(opts.fileName) : undefined;
  const format = requested ?? fromName ?? detectHeavyMetalFormat(bytes);
  return READERS[format](bytes);
}

/**
 * Serialize a canonical document to a HeavyMetal binary file.
 * @param {Record<string, any>} doc
 * @param {{ format?: string } | string} [options]
 * @returns {Buffer}
 */
export function writeHeavyMetal(doc, options = {}) {
  const opts = typeof options === "string" ? { format: options } : options;
  if (doc === null || typeof doc !== "object" || Array.isArray(doc)) badDocument("HeavyMetal", "document must be a JSON object");
  const requested = opts.format ? normalizeHeavyMetalFormat(opts.format) : undefined;
  if (opts.format && !requested) throw new HeavyMetalError(`HeavyMetal: unknown format ${JSON.stringify(opts.format)}`);
  const docKind = doc.kind ? normalizeHeavyMetalFormat(doc.kind) : undefined;
  if (doc.kind && !docKind) badDocument("HeavyMetal", `unknown document kind ${JSON.stringify(doc.kind)}`);
  if (requested && docKind && requested !== docKind) {
    throw new HeavyMetalError(`HeavyMetal: document kind ${docKind} cannot be written as ${requested}`, { kind: docKind });
  }
  const format = requested ?? docKind;
  if (!format) badDocument("HeavyMetal", "document has no kind and no target format was given");
  return WRITERS[format](doc);
}

import { badDocument, badInput } from "./errors.mjs";

/** @param {Uint8Array | Buffer} bytes */
export function asBuffer(bytes) {
  if (Buffer.isBuffer(bytes)) return bytes;
  if (bytes instanceof Uint8Array) return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  throw new TypeError("Expected a Buffer or Uint8Array");
}

export function hex(bytes) {
  return asBuffer(bytes).toString("hex");
}

/** @param {string} value */
export function unhex(value) {
  if (typeof value !== "string" || value.length % 2 !== 0 || !/^[0-9a-fA-F]*$/.test(value)) {
    throw new TypeError("Expected an even-length hexadecimal string");
  }
  return Buffer.from(value, "hex");
}

export function base64(bytes) {
  return asBuffer(bytes).toString("base64");
}

/** @param {string} value */
export function unbase64(value) {
  if (typeof value !== "string") throw new TypeError("Expected a base64 string");
  return Buffer.from(value, "base64");
}

/** HeavyMetal text fields are single-byte Latin-1 strings, not UTF-8. */
export function decodeLatin1(bytes) {
  return asBuffer(bytes).toString("latin1");
}

/** @param {string} value */
export function encodeLatin1(value) {
  if (typeof value !== "string") throw new TypeError("Expected a string");
  for (let i = 0; i < value.length; i += 1) {
    if (value.charCodeAt(i) > 0xff) {
      throw new RangeError(`Character at index ${i} cannot be stored in a Latin-1 HeavyMetal string`);
    }
  }
  return Buffer.from(value, "latin1");
}

export class Reader {
  /**
   * @param {Uint8Array | Buffer} bytes
   * @param {string} [kind]
   */
  constructor(bytes, kind = "HeavyMetal") {
    this.buffer = asBuffer(bytes);
    this.kind = kind;
    this.offset = 0;
  }

  get length() {
    return this.buffer.length;
  }

  get remaining() {
    return this.buffer.length - this.offset;
  }

  /** @param {number} count */
  need(count) {
    if (!Number.isInteger(count) || count < 0) badInput(this.kind, "negative or non-integer read length", this.offset);
    if (this.offset + count > this.buffer.length) {
      badInput(this.kind, `truncated input (need ${count} bytes, have ${this.remaining})`, this.offset);
    }
  }

  /** @param {number} count */
  skip(count) {
    this.need(count);
    const start = this.offset;
    this.offset += count;
    return this.buffer.subarray(start, this.offset);
  }

  u8() {
    this.need(1);
    return this.buffer[this.offset++];
  }

  u16() {
    this.need(2);
    const value = this.buffer.readUInt16LE(this.offset);
    this.offset += 2;
    return value;
  }

  u32() {
    this.need(4);
    const value = this.buffer.readUInt32LE(this.offset);
    this.offset += 4;
    return value;
  }

  f32() {
    this.need(4);
    const value = this.buffer.readFloatLE(this.offset);
    this.offset += 4;
    return value;
  }

  /** Read a u16-length-prefixed Latin-1 string. */
  str(maxLength = 1_000_000) {
    const length = this.u16();
    if (length > maxLength) badInput(this.kind, `string length ${length} exceeds limit ${maxLength}`, this.offset - 2);
    const bytes = this.skip(length);
    return decodeLatin1(bytes);
  }

  /** Peek a u16 at an absolute or relative position without moving. */
  peekU16(at = this.offset) {
    if (at < 0 || at + 2 > this.buffer.length) return undefined;
    return this.buffer.readUInt16LE(at);
  }

  /** @param {number} count */
  take(count) {
    return this.skip(count);
  }
}

export class Writer {
  /** @param {string} [kind] */
  constructor(kind = "HeavyMetal") {
    this.kind = kind;
    /** @type {Buffer[]} */
    this.parts = [];
  }

  /** @param {Buffer} part */
  bytes(part) {
    if (!Buffer.isBuffer(part)) throw new TypeError("Expected a Buffer");
    this.parts.push(part);
  }

  /** @param {string | Uint8Array} value */
  hex(value) {
    if (typeof value === "string") this.bytes(unhex(value));
    else this.bytes(asBuffer(value));
  }

  u8(value) {
    if (!Number.isInteger(value) || value < 0 || value > 0xff) throw new RangeError(`u8 out of range: ${String(value)}`);
    const b = Buffer.allocUnsafe(1);
    b.writeUInt8(value, 0);
    this.parts.push(b);
  }

  u16(value) {
    if (!Number.isInteger(value) || value < 0 || value > 0xffff) throw new RangeError(`u16 out of range: ${String(value)}`);
    const b = Buffer.allocUnsafe(2);
    b.writeUInt16LE(value, 0);
    this.parts.push(b);
  }

  u32(value) {
    if (!Number.isInteger(value) || value < 0 || value > 0xffffffff) throw new RangeError(`u32 out of range: ${String(value)}`);
    const b = Buffer.allocUnsafe(4);
    b.writeUInt32LE(value >>> 0, 0);
    this.parts.push(b);
  }

  f32(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) throw new RangeError(`f32 out of range: ${String(value)}`);
    const b = Buffer.allocUnsafe(4);
    b.writeFloatLE(value, 0);
    this.parts.push(b);
  }

  /** @param {string} value */
  str(value, maxLength = 0xffff) {
    const bytes = encodeLatin1(value);
    if (bytes.length > maxLength) throw new RangeError(`${this.kind}: string is too long (${bytes.length} > ${maxLength})`);
    this.u16(bytes.length);
    this.parts.push(bytes);
  }

  concat() {
    return Buffer.concat(this.parts);
  }
}

/**
 * Find a start offset for `count` consecutive u16-length-prefixed Latin-1 strings
 * that finish exactly at `end`. Searches backwards so an inner suffix is preferred.
 * @param {Buffer} buffer
 * @param {number} count
 * @param {number} start
 * @param {number} end
 * @param {{ maxLength?: number, allowControl?: boolean }} [options]
 * @returns {{ start: number, strings: string[] } | undefined}
 */
export function findTrailingStrings(buffer, count, start, end, options = {}) {
  const maxLength = options.maxLength ?? 512;
  const allowControl = options.allowControl ?? true;
  for (let candidate = end; candidate >= start; candidate -= 1) {
    if (candidate + 2 > end) continue;
    let pos = candidate;
    const strings = [];
    let ok = true;
    for (let i = 0; i < count; i += 1) {
      if (pos + 2 > end) {
        ok = false;
        break;
      }
      const length = buffer.readUInt16LE(pos);
      if (length > maxLength || pos + 2 + length > end) {
        ok = false;
        break;
      }
      const bytes = buffer.subarray(pos + 2, pos + 2 + length);
      for (const byte of bytes) {
        const printable = (byte >= 0x20 && byte <= 0x7e) || (allowControl && (byte === 0x09 || byte === 0x0a || byte === 0x0d));
        if (!printable) {
          ok = false;
          break;
        }
      }
      if (!ok) break;
      strings.push(bytes.toString("latin1"));
      pos += 2 + length;
    }
    if (ok && pos === end) return { start: candidate, strings };
  }
  return undefined;
}

/** Narrative text strings embedded in a raw HeavyMetal block: length-prefixed Latin-1 text of at least `minLength` bytes. */
export function narrativeSpans(buffer, minLength = 40, maxLength = 20_000) {
  const spans = [];
  for (let i = 0; i + 2 <= buffer.length; i += 1) {
    const length = buffer.readUInt16LE(i);
    if (length < minLength || length > maxLength || i + 2 + length > buffer.length) continue;
    const bytes = buffer.subarray(i + 2, i + 2 + length);
    let printable = true;
    for (const b of bytes) {
      if (!((b >= 0x20 && b <= 0x7e) || b === 0x09 || b === 0x0a || b === 0x0d)) {
        printable = false;
        break;
      }
    }
    if (printable) {
      spans.push({ offset: i, length, text: bytes.toString("latin1") });
      i += 1 + length; // the loop's own increment lands at the byte after the string
    }
  }
  return spans;
}

/**
 * Replace the narrative strings inside a preserved raw block without touching any other bytes.
 * An undefined `texts` keeps the raw block; a different number of texts cannot be represented in place.
 */
export function replaceNarrativeTexts(raw, texts, kind = "HeavyMetal") {
  if (texts === undefined) return raw;
  const spans = narrativeSpans(raw);
  if (!Array.isArray(texts) || texts.length !== spans.length) {
    badDocument(kind, `raw block holds ${spans.length} narrative text string(s); cannot replace with ${Array.isArray(texts) ? texts.length : 0}`);
  }
  if (spans.every((span, i) => span.text === texts[i])) return raw;
  const parts = [];
  let pos = 0;
  for (let i = 0; i < spans.length; i += 1) {
    const span = spans[i];
    parts.push(raw.subarray(pos, span.offset));
    const bytes = encodeLatin1(texts[i]);
    if (bytes.length > 0xffff) badDocument(kind, "narrative text is too long");
    const length = Buffer.allocUnsafe(2);
    length.writeUInt16LE(bytes.length, 0);
    parts.push(length, bytes);
    pos = span.offset + 2 + span.length;
  }
  parts.push(raw.subarray(pos));
  return Buffer.concat(parts);
}

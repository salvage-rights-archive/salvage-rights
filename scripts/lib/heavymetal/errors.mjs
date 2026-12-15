/** Error raised for malformed, truncated or unsupported HeavyMetal input/output. */
export class HeavyMetalError extends Error {
  /**
   * @param {string} message
   * @param {{ kind?: string, offset?: number, cause?: unknown }} [details]
   */
  constructor(message, details = {}) {
    super(message, details.cause === undefined ? undefined : { cause: details.cause });
    this.name = "HeavyMetalError";
    if (details.kind !== undefined) this.kind = details.kind;
    if (details.offset !== undefined) this.offset = details.offset;
  }
}

/**
 * @param {string} kind
 * @param {string} message
 * @param {number} [offset]
 * @returns {never}
 */
export function badInput(kind, message, offset) {
  const where = offset === undefined ? "" : ` at byte 0x${offset.toString(16)}`;
  throw new HeavyMetalError(`${kind}: ${message}${where}`, { kind, offset });
}

/**
 * @param {string} kind
 * @param {string} message
 * @returns {never}
 */
export function badDocument(kind, message) {
  throw new HeavyMetalError(`${kind}: ${message}`, { kind });
}

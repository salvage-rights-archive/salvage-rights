/** One piece of a credit line: plain text, or a web address to show as a link. */
export type TextPart = { kind: "text"; text: string } | { kind: "link"; text: string; href: string };

/** A web address in running text: https only, up to the next space, quote or angle bracket. */
const ADDRESS = /https:\/\/[^\s<>"]+/g;
/** What a sentence puts after an address without it being part of the address. */
const ENDING = /[.,;:!?'\]]$/;

function count(text: string, char: string): number {
  return text.split(char).length - 1;
}

/** Takes the sentence punctuation off the end of a matched address, and a closing bracket nothing opened. */
function trimAddress(address: string): string {
  let end = address;
  for (;;) {
    if (ENDING.test(end) || (end.endsWith(")") && count(end, ")") > count(end, "("))) end = end.slice(0, -1);
    else return end;
  }
}

/** A dotted host name of letters, digits and hyphens (a non-Latin name arrives from the URL parser in its ASCII form). */
const HOST_NAME = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/i;

/** The address as a link target, or null when it is not a plain https address: no user name or password, a real host. */
function safeHref(address: string): string | null {
  // The parser forgives extra slashes after "https:"; a link in a credit line should not.
  if (!/^https:\/\/[^/?#]/.test(address)) return null;
  try {
    const url = new URL(address);
    if (url.protocol !== "https:" || !HOST_NAME.test(url.hostname) || url.username !== "" || url.password !== "") return null;
    return url.href;
  } catch {
    return null;
  }
}

/**
 * Splits a line of credits into text and https addresses. Only https addresses become links (never http, mailto,
 * javascript or data), and the text is returned as text for the page to show as text, so nothing in a line can add
 * markup.
 */
export function splitAddresses(line: string): TextPart[] {
  const parts: TextPart[] = [];
  let rest = 0;
  const text = (value: string) => {
    if (value === "") return;
    const last = parts[parts.length - 1];
    if (last?.kind === "text") last.text += value;
    else parts.push({ kind: "text", text: value });
  };
  for (const match of line.matchAll(ADDRESS)) {
    const start = match.index;
    const address = trimAddress(match[0]);
    const href = safeHref(address);
    if (href === null) continue;
    text(line.slice(rest, start));
    parts.push({ kind: "link", text: address, href });
    rest = start + address.length;
  }
  text(line.slice(rest));
  return parts;
}

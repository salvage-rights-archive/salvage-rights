import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const scss = readFileSync(join(import.meta.dirname, "tokens.scss"), "utf8");

function colors(block: string): Map<string, string> {
  const found = new Map<string, string>();
  for (const match of block.matchAll(/(--sr-[a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    found.set(match[1] ?? "", match[2] ?? "");
  }
  return found;
}

/** The text between the braces that follow `opening`. Blocks in this file are not nested. */
function blockAfter(opening: string): string {
  const start = scss.indexOf(opening);
  if (start < 0) throw new Error(`tokens.scss has no "${opening}"`);
  const open = scss.indexOf("{", start);
  return scss.slice(open + 1, scss.indexOf("\n}", open));
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (channels[0] ?? 0) + 0.7152 * (channels[1] ?? 0) + 0.0722 * (channels[2] ?? 0);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

const PAIRS: [string, string][] = [
  ["--sr-ink", "--sr-bg"],
  ["--sr-ink", "--sr-surface"],
  ["--sr-ink-muted", "--sr-bg"],
  ["--sr-ink-muted", "--sr-surface"],
  ["--sr-accent", "--sr-bg"],
  ["--sr-accent", "--sr-surface"],
  ["--sr-on-accent", "--sr-accent-bg"],
  ["--sr-header-ink", "--sr-header-bg"],
  ["--sr-header-link", "--sr-header-bg"],
  ["--sr-header-focus", "--sr-header-bg"],
];

describe("token contrast", () => {
  it.each([
    ["dark", "@mixin sr-dark"],
    ["light", "@mixin sr-light"],
  ])("every listed text pair in the %s theme is at least 4.5:1", (_theme, mixin) => {
    const tokens = new Map([...colors(blockAfter(":root")), ...colors(blockAfter(mixin))]);
    const failing = PAIRS.flatMap(([fg, bg]) => {
      const fgHex = tokens.get(fg);
      const bgHex = tokens.get(bg);
      if (fgHex === undefined || bgHex === undefined) return [`${fg} on ${bg}: missing`];
      const ratio = contrast(fgHex, bgHex);
      return ratio >= 4.5 ? [] : [`${fg} on ${bg}: ${ratio.toFixed(2)}`];
    });
    expect(failing).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------
// Beyond the shell's --sr-* pairs: the record sheets' ink and paper, the Aero editor and sheets, and the Gothic theme. 4.5:1 for text, 3:1 for the parts of the
// interface and the drawings that are needed to use or understand them (WCAG 1.4.3, 1.4.11). Colors are read from the source files that set them, so a change there is tested.
// ---------------------------------------------------------------------------------------------------------------------------------------------------------------
const FAMILY = join(import.meta.dirname, "../../../family-battletech/src/ui");
const source = (path: string) => readFileSync(join(FAMILY, path), "utf8");

/** "#fff", "#ddd", "#d9d9d9" and "rgb(200,0,0)" as "#rrggbb". */
function hex(color: string): string {
  const rgb = /^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(color);
  if (rgb) return `#${[1, 2, 3].map((i) => Number(rgb[i]).toString(16).padStart(2, "0")).join("")}`;
  if (/^#[0-9a-fA-F]{3}$/.test(color)) return `#${[...color.slice(1)].map((c) => c + c).join("")}`;
  if (/^#[0-9a-fA-F]{6}$/.test(color)) return color.toLowerCase();
  throw new Error(`not a color: ${color}`);
}

/** The color a source file gives a named constant: `const NAME = "..."`. */
function constant(path: string, name: string): string {
  const found = new RegExp(`const ${name} = "([^"]+)"`).exec(source(path));
  if (!found) throw new Error(`${path} has no constant ${name}`);
  return hex(found[1] ?? "");
}

/** The color a source file puts in the first match of `pattern` (its first group). */
function literal(path: string, pattern: RegExp): string {
  const found = pattern.exec(source(path));
  if (!found) throw new Error(`${path} has nothing like ${String(pattern)}`);
  return hex(found[1] ?? "");
}

const ratioOf = (a: string, b: string): string => contrast(a, b).toFixed(2);

describe("record sheet contrast", () => {
  const paper = hex("#fff");
  const ink = constant("sheet/text.ts", "INK");
  const faint = constant("sheet/text.ts", "FAINT");
  const fixedShade = constant("sheet/CriticalTable.tsx", "FIXED_SHADE");
  const headerShade = literal("sheet/SheetTable.tsx", /r === 0 \? "(#[0-9a-f]{3,6})"/);
  const deadBox = literal("battlearmor/ListedBaSheet.tsx", /n === 0 \? "(#[0-9a-f]{3,6})"/);
  const doll = { ink: constant("doll/pen.tsx", "INK"), paper: constant("doll/pen.tsx", "PAPER"), damage: constant("doll/bubble.tsx", "DAMAGE"), error: constant("doll/mech-doll.tsx", "ERROR_INK") };

  it("text: the ink is at least 4.5:1 on the paper and on every shade the sheets print text over, and so are the lighter ink and the error ink on the paper", () => {
    const pairs: [string, string][] = [[ink, paper], [ink, headerShade], [ink, fixedShade], [ink, deadBox], [faint, paper], [doll.error, doll.paper]];
    expect(pairs.filter(([a, b]) => contrast(a, b) < 4.5).map(([a, b]) => `${a} on ${b}: ${ratioOf(a, b)}`)).toEqual([]);
  });
  it("text: the lighter ink is used on the paper only, never over the fixed-equipment shade (it would be under 4.5:1 there)", () => {
    expect(contrast(faint, fixedShade)).toBeLessThan(4.5);
    const table = source("sheet/CriticalTable.tsx");
    // The shade is drawn only behind a fixed slot, and a fixed slot is never empty, so its text is the ink.
    expect(table).toMatch(/isFixed && <rect/);
    expect(table).toMatch(/const empty = [^\n]*/);
  });
  it("drawings: the damage red and the pen are at least 3:1 on the paper", () => {
    for (const [a, b] of [[doll.damage, doll.paper], [doll.ink, doll.paper], [ink, paper]] as const) expect(contrast(a, b), `${a} on ${b}`).toBeGreaterThanOrEqual(3);
  });
});

describe("Aero and Gothic contrast", () => {
  it("the Aero editor and sheets set no colors of their own: the editor uses the shell tokens and the sheets the record sheet ink and paper", () => {
    expect(source("aero/aero.scss")).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(|hsla?\(/);
    const colored = ["aero/sheet/Blocks.tsx", "aero/sheet/Diagram.tsx", "aero/sheet/FighterSheet.tsx", "aero/sheet/VesselSheet.tsx"].flatMap((p) => [...source(p).matchAll(/"(#[0-9a-fA-F]{3,6}|rgb\([^)]*\))"/g)].map((m) => hex(m[1] ?? "")));
    expect([...new Set(colored)]).toEqual(["#ffffff"]);
  });

  const gothic = source("gothic/gothic-theme.scss");
  const gothicBlock = (mixin: string): string => {
    const open = gothic.indexOf("{", gothic.indexOf(mixin));
    return gothic.slice(open + 1, gothic.indexOf("\n}", open));
  };
  it.each([
    ["dark", "@mixin sr-dark", "@mixin bt-gothic-dark"],
    ["light", "@mixin sr-light", "@mixin bt-gothic-light"],
  ])("Gothic %s: the paper ink holds 4.5:1; the field edge, the focus ring and the sigil glow hold 3:1", (_mood, hostMixin, mixin) => {
    // The shell values first, the Gothic overrides on top, as the browser applies them.
    const tokens = new Map([...colors(blockAfter(":root")), ...colors(blockAfter(hostMixin)), ...colors(gothicBlock(mixin))]);
    for (const m of gothicBlock(mixin).matchAll(/(--(?:sr|bt-gothic)-[a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) tokens.set(m[1] ?? "", m[2] ?? "");
    const get = (name: string): string => tokens.get(name) ?? "#ff00ff";
    const text: [string, string][] = [["--sr-paper-ink", "--sr-bg"], ["--sr-paper-ink", "--sr-surface"]];
    const nonText: [string, string][] = [
      ["--sr-focus", "--sr-bg"],
      ["--sr-focus", "--sr-surface"],
      ["--sr-focus", "--sr-surface-alt"],
      ["--bt-gothic-glow", "--sr-bg"],
    ];
    // A field is told from its panel by its pale fill or by its edge: one of them must be 3:1 on the surface.
    const field = Math.max(contrast(get("--sr-field-bg"), get("--sr-surface")), contrast(get("--sr-field-line"), get("--sr-surface")));
    const failing = [
      ...(field < 3 ? [`field fill or edge on --sr-surface: ${field.toFixed(2)} (needs 3)`] : []),
      ...text.filter(([a, b]) => contrast(get(a), get(b)) < 4.5).map(([a, b]) => `${a} on ${b}: ${ratioOf(get(a), get(b))} (needs 4.5)`),
      ...nonText.filter(([a, b]) => contrast(get(a), get(b)) < 3).map(([a, b]) => `${a} on ${b}: ${ratioOf(get(a), get(b))} (needs 3)`),
    ];
    expect(failing).toEqual([]);
  });
});

describe("BattleTech section contrast", () => {
  const frame = source("frame/frame.scss");
  const block = (mixin: string): string => frame.slice(frame.indexOf(`${mixin} {`), frame.indexOf("\n}", frame.indexOf(`${mixin} {`)));
  it.each([
    ["dark", "@mixin sr-dark", "@mixin bt-dark"],
    ["light", "@mixin sr-light", "@mixin bt-light"],
  ])("%s: text holds 4.5:1; the field edge and the focus ring hold 3:1", (_mood, hostMixin, mixin) => {
    // The shell values first, the section's on top, as the browser applies them.
    const tokens = new Map([...colors(blockAfter(":root")), ...colors(blockAfter(hostMixin)), ...colors(block("@mixin bt-type")), ...colors(block(mixin))]);
    for (const m of block(mixin).matchAll(/(--bt-[a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) tokens.set(m[1] ?? "", m[2] ?? "");
    const get = (name: string): string => tokens.get(name) ?? "#ff00ff";
    const text: [string, string][] = [
      ...PAIRS,
      ["--sr-ink-muted", "--sr-surface-sunk"],
      ["--sr-accent", "--sr-surface-sunk"],
      ["--sr-on-accent", "--sr-accent-bg-hover"],
      ["--sr-on-secondary", "--sr-secondary-bg"],
      ["--sr-on-secondary", "--sr-secondary-bg-hover"],
      ["--sr-field-ink", "--sr-field-bg"],
      ["--sr-paper-ink", "--sr-surface"],
      ["--bt-chosen-ink", "--bt-chosen-bg"],
    ];
    const rings: [string, string][] = [["--sr-focus", "--sr-bg"], ["--sr-focus", "--sr-surface"], ["--sr-focus", "--sr-surface-alt"]];
    const fields = ["--sr-surface", "--sr-bg"].flatMap((surface) => (Math.max(contrast(get("--sr-field-bg"), get(surface)), contrast(get("--sr-field-line"), get(surface))) >= 3 ? [] : [`field on ${surface}`]));
    const under = (pairs: [string, string][], least: number) => pairs.filter(([a, b]) => contrast(get(a), get(b)) < least).map(([a, b]) => `${a} on ${b}: ${ratioOf(get(a), get(b))} (needs ${String(least)})`);
    expect([...fields, ...under(text, 4.5), ...under(rings, 3)]).toEqual([]);
  });
});

describe("shell non-text contrast", () => {
  it.each([
    ["dark", "@mixin sr-dark"],
    ["light", "@mixin sr-light"],
  ])("%s: the field edge and the focus ring are at least 3:1 on the surfaces they sit on", (_theme, mixin) => {
    const tokens = new Map([...colors(blockAfter(":root")), ...colors(blockAfter(mixin))]);
    const get = (name: string): string => tokens.get(name) ?? "#ff00ff";
    // The focus ring is drawn outside a control, so it is read against the surfaces, not the control. A field is told from its panel by its pale fill or its edge: one must be 3:1.
    const pairs: [string, string][] = [["--sr-focus", "--sr-bg"], ["--sr-focus", "--sr-surface"], ["--sr-focus", "--sr-surface-alt"]];
    const fields = ["--sr-surface", "--sr-bg"].flatMap((surface) => (Math.max(contrast(get("--sr-field-bg"), get(surface)), contrast(get("--sr-field-line"), get(surface))) >= 3 ? [] : [`field on ${surface}`]));
    expect([...fields, ...pairs.filter(([a, b]) => contrast(get(a), get(b)) < 3).map(([a, b]) => `${a} on ${b}: ${ratioOf(get(a), get(b))}`)]).toEqual([]);
  });
});

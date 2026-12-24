// The compact form the Dig Digests keep a unit file in, and the file MegaMek writes: "Line*3" is three equal lines, "-" an empty slot.
export function unitFileText(chassis: string, model: string, file: string): string {
  const lines = file.split("\n").flatMap((line) => {
    const run = /^(.+)\*(\d+)$/.exec(line);
    const one = run?.[1] ?? line;
    return Array.from({ length: run ? Number(run[2]) : 1 }, () => (one === "-" ? "-Empty-" : one));
  });
  return `chassis:${chassis}\nmodel:${model}\n\n${lines.join("\n")}\n`;
}

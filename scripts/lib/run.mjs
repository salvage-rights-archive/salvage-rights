// Running child commands for the check scripts: output goes straight to the terminal, and nothing here uses a shell
// except where Windows needs one (npm.cmd), so a file name with a space or a quote stays one argument.
import { spawnSync } from "node:child_process";

export const root = process.cwd();

/** The command and arguments that run `npm <args>` the same way on Linux, macOS and Windows. */
export function npmCommand(args) {
  const cli = process.env.npm_execpath; // set when this script was started by `npm run`
  if (cli && /\.[cm]?js$/.test(cli)) return { command: process.execPath, args: [cli, ...args], shell: false };
  return { command: process.platform === "win32" ? "npm.cmd" : "npm", args, shell: process.platform === "win32" };
}

/** Runs one step, printing a header first. Returns true when it exited 0. */
export function step(label, { command, args, shell = false }) {
  console.log(`\n== ${label}`);
  const started = Date.now();
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit", shell });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  const ok = result.status === 0;
  console.log(`-- ${label}: ${ok ? "ok" : `FAILED (${result.error?.message ?? `exit ${result.status}`})`} in ${seconds}s`);
  return ok;
}

export const node = (...args) => ({ command: process.execPath, args, shell: false });
export const npm = (...args) => npmCommand(args);

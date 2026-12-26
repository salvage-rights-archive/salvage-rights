// Where the test site is served. The Playwright config starts a static server there, on a free port it picks for each run and passes on in
// E2E_PORT, so runs from different worktrees never fight over a port. Without it (a spec opened on its own) the default applies.
export const BASE_PATH = "/salvage-rights";
export const ORIGIN = `http://127.0.0.1:${process.env["E2E_PORT"] ?? "4173"}`;
export const SITE = `${ORIGIN}${BASE_PATH}`;

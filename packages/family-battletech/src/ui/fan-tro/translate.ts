// A page in another language, read in English through Google Translate. The page itself stays on its own site.

/** Files Google Translate does not open by their address. */
const NOT_A_PAGE = /\.(pdf|zip|docx?|epub)$/i;

/** Sites that do not answer Google Translate (every address tried 2026-12-23). */
const REFUSES: readonly string[] = ["samlib.ru"];

/** The address that shows a web page in English, or nothing where it cannot be translated that way. */
export function translated(url: string): string | undefined {
  const { hostname, pathname } = new URL(url);
  return NOT_A_PAGE.test(pathname) || REFUSES.includes(hostname) ? undefined : `https://translate.google.com/translate?sl=auto&tl=en&u=${encodeURIComponent(url)}`;
}

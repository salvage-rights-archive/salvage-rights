import type { ReactNode } from "react";

/**
 * A link to another site. It opens in a new tab, takes no opener and no referrer, and tells a screen reader so. The
 * words for the screen reader are in the page's `sr-visually-hidden` style (the host's shell styles), so the visible
 * text stays as the caller wrote it.
 */
export function ExternalLink({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-visually-hidden"> (opens in a new tab)</span>
    </a>
  );
}

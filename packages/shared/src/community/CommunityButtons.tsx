import { COMMUNITY_LINKS } from "./links";
import type { CommunityLink } from "./links";
import { ExternalLink } from "./ExternalLink";

/**
 * Where a player reports a bug, suggests something, asks a question or offers a server. All four go to the project's
 * GitHub pages and open in a new tab.
 *
 * - `buttons`: a button for each, with a line saying when to use it, and a quieter link to what others have posted.
 *   For a page with room, such as About.
 * - `links`: one plain row of links, for the footer that every page shares.
 *
 * `links` is the list to show: all four by default, or what `communityLinksFor` gives for the build (an edition with no shared
 * table has no "Host a community server").
 *
 * The styles are the host's (`sr-button`, `sr-community`), written with the theme tokens, so both themes and the focus
 * ring come with them.
 */
export function CommunityButtons({ variant = "buttons", links = COMMUNITY_LINKS }: { variant?: "buttons" | "links"; links?: readonly CommunityLink[] }) {
  const shown = links;

  if (variant === "links") {
    return (
      <ul className="sr-community sr-community--links" aria-label="Feedback and community">
        {shown.map((link) => (
          <li key={link.id}>
            <ExternalLink href={link.href} className="sr-community__link">
              {link.label}
            </ExternalLink>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="sr-community sr-community--buttons">
      {shown.map((link) => (
        <li key={link.id} className="sr-community__item">
          <ExternalLink href={link.href} className={link.id === "bug" ? "sr-button" : "sr-button sr-button--secondary"}>
            {link.label}
          </ExternalLink>
          <span className="sr-community__hint">{link.hint}</span>
          {link.browse !== undefined && (
            <ExternalLink href={link.browse.href} className="sr-community__browse">
              {link.browse.label}
            </ExternalLink>
          )}
        </li>
      ))}
    </ul>
  );
}

import { splitAddresses } from "../link-text";

/**
 * A line of text in which every https address is a link. The links open in a new tab, which a screen reader is told
 * of, and carry the page's ordinary link style. Used for family credits, which name addresses such as the licence a
 * game was made under.
 */
export function LinkedText({ text }: { text: string }) {
  return (
    <>
      {splitAddresses(text).map((part, index) =>
        part.kind === "text" ? (
          part.text
        ) : (
          <a key={index} href={part.href} target="_blank" rel="noopener noreferrer">
            {part.text}
            <span className="sr-visually-hidden"> (opens in a new tab)</span>
          </a>
        ),
      )}
    </>
  );
}

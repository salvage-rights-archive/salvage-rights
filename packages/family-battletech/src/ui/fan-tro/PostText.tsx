// Text quoted from a Reddit post: paragraphs with the post's links and emphasis, and the write-up of one Pleiades Mechworks post.
import type { ReactNode } from "react";
import type { PleiadesFluff } from "../../data/pleiades-fluff";

const MARK = /\[([^\]]+)\]\((https:[^)\s]+)\)|\*([^*]+)\*/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  for (const mark of text.matchAll(MARK)) {
    const [whole, words, address, emphasis] = mark;
    if (mark.index > at) out.push(text.slice(at, mark.index));
    out.push(
      address === undefined ? (
        <em key={mark.index}>{emphasis}</em>
      ) : (
        <a key={mark.index} href={address} target="_blank" rel="noreferrer">
          {words}
        </a>
      ),
    );
    at = mark.index + whole.length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

export function Paragraphs({ text }: { text: readonly string[] }) {
  return text.map((line) => <p key={line}>{inline(line)}</p>);
}

/** Everything one post tells about its design or equipment. `name` labels the block for a screen reader. */
export function PostFluff({ name, fluff }: { name: string; fluff: PleiadesFluff }) {
  if (fluff.text.length === 0) return null;
  return (
    <section className="ft-fluff" aria-label={`${name} fluff`}>
      <h2>Fluff</h2>
      <Paragraphs text={fluff.text} />
      {fluff.quirks !== undefined && (
        <>
          <h3>Quirks the post gives it</h3>
          <ul>
            {fluff.quirks.map((quirk) => (
              <li key={quirk}>{quirk}</li>
            ))}
          </ul>
        </>
      )}
      {fluff.designer !== undefined && (
        <>
          <h3>{"Designer's note"}</h3>
          <Paragraphs text={fluff.designer} />
        </>
      )}
      {fluff.replies !== undefined && (
        <>
          <h3>From the author's replies</h3>
          {fluff.replies.map((reply) => (
            <div key={reply.about}>
              <p className="ft-fluff__about">{reply.about}:</p>
              <Paragraphs text={reply.text} />
            </div>
          ))}
        </>
      )}
    </section>
  );
}

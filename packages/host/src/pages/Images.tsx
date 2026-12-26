import { Link } from "react-router";
import { imageAlt } from "@salvage-rights/shared";
import type { ImageCredit, PlacedGame } from "@salvage-rights/shared";
import { siteImages } from "../image-credits";

function Prompt({ image }: { image: ImageCredit }) {
  if (image.prompt === undefined) return <>Not recorded.</>;
  return (
    <>
      “{image.prompt}
      {image.promptPartial === true ? "…" : ""}”{image.promptPartial === true ? " Only the start of the prompt was kept." : ""}
    </>
  );
}

function ImageEntry({ image }: { image: ImageCredit }) {
  const generated = image.tool !== undefined;
  return (
    <li className="sr-image">
      {image.src !== undefined && <img className="sr-image__thumb" src={image.src} alt={imageAlt(image)} loading="lazy" />}
      <div className="sr-image__text">
        <h3>{image.title}</h3>
        <dl>
          <dt>Appears</dt>
          <dd>{image.appears}</dd>
          {generated && (
            <>
              <dt>Generated with</dt>
              <dd>{image.tool}</dd>
            </>
          )}
          <dt>Made</dt>
          <dd>
            {image.madeBy}, {image.made}
          </dd>
          {generated && (
            <>
              <dt>Prompt</dt>
              <dd>
                <Prompt image={image} />
              </dd>
            </>
          )}
          {image.note !== undefined && (
            <>
              <dt>Note</dt>
              <dd>{image.note}</dd>
            </>
          )}
        </dl>
      </div>
    </li>
  );
}

/** The app's own pictures, and the games' pages about theirs. */
export function Images({ modules }: { modules: PlacedGame[] }) {
  const withPictures = modules.filter((game) => game.picture !== undefined);
  return (
    <div className="sr-page">
      <h1>Images</h1>
      <p>
        Some of the pictures in this app were generated with image tools. Here is each one: where it appears, the tool it
        was generated with and, when we have it, the prompt.
      </p>
      <p>
        <Link to="/about">Back to About</Link>
      </p>
      <section aria-labelledby="images-site">
        <h2 id="images-site">The site</h2>
        <ul className="sr-images">
          {siteImages(import.meta.env.BASE_URL).map((image) => (
            <ImageEntry key={image.id} image={image} />
          ))}
        </ul>
      </section>
      {withPictures.length > 0 && (
        <section aria-labelledby="images-games">
          <h2 id="images-games">The games</h2>
          <ul>
            {withPictures.map((game) => (
              <li key={game.id}>
                {game.name}: the picture on its tile is by {game.picture?.credit}.
                {game.about !== undefined && (
                  <>
                    {" "}
                    <a href={`${game.base}${game.about}`}>{`About ${game.name}`}</a> has the rest.
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

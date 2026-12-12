import { Link } from "react-router";
import { imageAlt, visibleFamilies } from "@salvage-rights/shared";
import type { FamilyManifest, ImageCredit } from "@salvage-rights/shared";
import { siteImages } from "../image-credits";
import { useSettings } from "../settings-context";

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

/**
 * Every picture in the app, grouped by the site and by family: where it appears, the tool it was made with and its prompt.
 * A family's pictures are listed only while its tile shows: the setting that shows or hides the family's tile and games
 * (Settings, Show these games) shows or hides what is said about its art here.
 */
export function Images({ families }: { families: FamilyManifest[] }) {
  const { settings, loaded } = useSettings();
  const visible = visibleFamilies(families, settings);
  const leftOut = families.some((family) => (family.images?.length ?? 0) > 0 && !visible.includes(family));
  const groups = [
    { id: "site", name: "The site", images: siteImages(import.meta.env.BASE_URL) },
    ...visible.flatMap((family) =>
      family.images !== undefined && family.images.length > 0 ? [{ id: family.id, name: family.name, images: family.images }] : [],
    ),
  ];
  return (
    <div className="sr-page">
      <h1>Images</h1>
      <p>
        Some of the pictures in this app were generated with image tools. Here is each one: where it appears, the tool it
        was generated with and, when we have it, the prompt. Where a prompt shows only its start, the rest was not kept.
      </p>
      <p>
        <Link to="/about">Back to About</Link>
      </p>
      {loaded && leftOut && <p>Games you have hidden in Settings are left out of this list.</p>}
      {loaded &&
        groups.map((group) => (
          <section key={group.id} aria-labelledby={`images-${group.id}`}>
            <h2 id={`images-${group.id}`}>{group.name}</h2>
            <ul className="sr-images">
              {group.images.map((image) => (
                <ImageEntry key={image.id} image={image} />
              ))}
            </ul>
          </section>
        ))}
    </div>
  );
}

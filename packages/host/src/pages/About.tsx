import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CommunityButtons, REPO_URL } from "@salvage-rights/shared";
import type { PlacedGame } from "@salvage-rights/shared";
import { resetAppCache, workerVersion } from "../pwa";

const FONTS = [
  {
    name: "Stardos Stencil Bold",
    by: "Vernon Adams",
    license: "SIL Open Font License 1.1",
    url: "https://fonts.google.com/specimen/Stardos+Stencil",
  },
  {
    name: "Special Elite",
    by: "Astigmatic",
    license: "Apache License 2.0",
    url: "https://fonts.google.com/specimen/Special+Elite",
  },
];

/** The same name as NOTICES_FILE in vite/notices-plugin.ts, which writes the file. */
const NOTICES_FILE = "third-party-notices.txt";

/** The app's offline copy: which version is saved, and the way out if it ever misbehaves. */
function AppCache() {
  // undefined while asking; null when there is no worker (or the browser has none).
  const [version, setVersion] = useState<string | null | undefined>(() =>
    "serviceWorker" in navigator ? undefined : null,
  );
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let current = true;
    void workerVersion().then((found) => {
      if (current) setVersion(found);
    });
    return () => {
      current = false;
    };
  }, []);
  return (
    <section aria-labelledby="cache-heading">
      <h2 id="cache-heading">Offline copy</h2>
      <p>
        This site keeps a copy of itself on your device so it opens without a connection.{" "}
        {version === undefined ? "" : version === null ? "No offline copy is installed in this browser." : `Offline copy version: ${version}.`}
      </p>
      <p>
        If the app looks broken or stuck on an old version, reset it. This removes only the saved copy of the app and
        reloads the page. The games you added, your saved work and your settings are kept.
      </p>
      <p>
        <button
          type="button"
          className="sr-settings__button"
          onClick={() => {
            void resetAppCache();
          }}
        >
          Reset the app cache
        </button>
      </p>
    </section>
  );
}

export function About({ modules }: { modules: PlacedGame[] }) {
  return (
    <div className="sr-page">
      <h1>About Salvage Rights</h1>
      <p>
        Salvage Rights is a fan project, not affiliated with or endorsed by the owners of the games it covers.
      </p>
      <p>These tools are built with AI assistance.</p>

      <section id="feedback" aria-labelledby="feedback-heading">
        <h2 id="feedback-heading">Feedback and community</h2>
        <p>
          Found a bug, or have an idea? Tell us on GitHub. The buttons open the project&rsquo;s GitHub pages in a new tab,
          and you need a free GitHub account to post there. Nothing here costs anything.
        </p>
        <CommunityButtons />
      </section>

      {modules.length > 0 && (
        <section id="credits" aria-labelledby="credits-heading">
          <h2 id="credits-heading">The games</h2>
          <p>
            Each game is an app of its own, with its own license. Its About page names its owners and sources, and says whom to ask when something
            in it is yours.
          </p>
          <ul>
            {modules.map((game) => (
              <li key={game.id}>
                <a href={`${game.base}${game.about ?? ""}`}>{game.about === undefined ? game.name : `About ${game.name}`}</a>, license: {game.license}.
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="images-heading">
        <h2 id="images-heading">Images</h2>
        <p>
          Some of the pictures in this app were generated with image tools.{" "}
          <Link to="/about/images">See each image, the tool it was made with and its prompt</Link>.
        </p>
      </section>

      <h2>Fonts</h2>
      <ul>
        {FONTS.map((font) => (
          <li key={font.name}>
            <a href={font.url}>{font.name}</a> by {font.by}, {font.license}.
          </li>
        ))}
      </ul>

      <section aria-labelledby="source-heading">
        <h2 id="source-heading">Source code and licenses</h2>
        <p>
          The complete source code of this site is public: <a href={REPO_URL}>{REPO_URL}</a>. Each part carries its
          own license there.
        </p>
        <p>
          {/* Written by the build (see the notices plugin); the dev server has no such file. */}
          <a href={`${import.meta.env.BASE_URL}${NOTICES_FILE}`}>Third-party notices</a>: the software and fonts made
          by others that this build contains, with their licenses.
        </p>
      </section>

      <AppCache />
    </div>
  );
}

import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router";
import type { FamilyManifest, ModuleDescription } from "@salvage-rights/shared";
import { AppErrorBoundary } from "./components/AppErrorBoundary";
import { DigestBar } from "./components/DigestBar";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { PwaBar } from "./components/PwaBar";
import { AppRoutes } from "./routes";
import { SettingsProvider, useSettings } from "./settings-context";

const SITE_NAME = "Salvage Rights";

/** Puts focus on the page's heading, or on the page itself while it has none yet. */
function focusHeading(container: HTMLElement | null) {
  const target = container?.querySelector("h1") ?? container;
  if (!target) return;
  target.tabIndex = -1;
  target.focus();
}

interface AppProps {
  families: FamilyManifest[];
  editionId: string;
  /** The games that are apps of their own, beside this one. */
  modules?: ModuleDescription[];
}

function Frame({ families, editionId, modules }: AppProps) {
  const { settings } = useSettings();
  const { pathname, key } = useLocation();
  const how = useNavigationType();
  const main = useRef<HTMLElement>(null);
  const announced = useRef<string>(undefined);

  useEffect(() => {
    document.body.classList.remove("light", "dark");
    if (settings.theme !== "device") document.body.classList.add(settings.theme);
  }, [settings.theme]);

  // On every route change the document title follows the page heading and focus moves to it. Lazy pages
  // arrive later, so wait for the heading to appear. The first page shown does not take focus,
  // and a page that rewrites its own address (a search box, a filter, a pick on a map) leaves it where the reader is.
  useEffect(() => {
    const container = main.current;
    if (!container) return;
    const moveFocus = key !== "default" && !(how === "REPLACE" && announced.current === pathname);
    const announce = () => {
      const heading = container.querySelector("h1");
      if (!heading) return false;
      announced.current = pathname;
      document.title = `${heading.textContent ?? ""} · ${SITE_NAME}`;
      if (moveFocus) {
        heading.tabIndex = -1;
        heading.focus();
      }
      return true;
    };
    if (announce()) return;
    const observer = new MutationObserver(() => {
      if (announce()) observer.disconnect();
    });
    observer.observe(container, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
    };
  }, [pathname, key, how]);

  return (
    <div className="sr-frame">
      {/* First in the tab order: past the header to the page. The heading takes focus, as it does on a route change. */}
      <a
        className="sr-skip"
        href="#sr-content"
        onClick={(event) => {
          event.preventDefault();
          focusHeading(main.current);
        }}
      >
        Skip to content
      </a>
      <Header />
      <PwaBar />
      <DigestBar />
      <main ref={main} id="sr-content" className="sr-content">
        <AppRoutes families={families} editionId={editionId} modules={modules} />
      </main>
      <Footer families={families} />
    </div>
  );
}

/** The app frame. The caller supplies the router, so tests can use a memory router. */
export function App({ families, editionId, modules }: AppProps) {
  return (
    <AppErrorBoundary>
      <SettingsProvider>
        <Frame families={families} editionId={editionId} modules={modules} />
      </SettingsProvider>
    </AppErrorBoundary>
  );
}

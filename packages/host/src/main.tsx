import { loadSettings, openStore } from "@salvage-rights/shared";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider, createBrowserRouter } from "react-router";
import { App } from "./App";
import { carryOver, hadOfflineCopy, startGames } from "./games";
import { startPwa } from "./pwa";
import { gameFrontPage, restoredPath } from "./restore-path";
import "./styles/tokens.scss";
import "./styles/shell.scss";
import "./styles/landing.scss";
import "./styles/games.scss";
import { modules } from "virtual:modules";

// public/404.html leaves the address the visitor asked for here before sending them to the base path.
const REDIRECT_KEY = "sr-redirect";
try {
  const stored = sessionStorage.getItem(REDIRECT_KEY);
  sessionStorage.removeItem(REDIRECT_KEY);
  const wanted = restoredPath(stored, import.meta.env.BASE_URL);
  if (wanted !== null) history.replaceState(null, "", wanted);
} catch {
  // Session storage is unavailable: the visitor lands on the start page.
}

/**
 * A host that answers every unknown address with this page also does so for a page of a game, which is another app. The game's front page then opens the address,
 * the way it does after public/404.html.
 */
function sendToGame(): boolean {
  const { pathname, search, hash } = window.location;
  const front = gameFrontPage(pathname, modules.map(({ base }) => base));
  if (front === null) return false;
  try {
    sessionStorage.setItem(REDIRECT_KEY, `${pathname}${search}${hash}`);
  } catch {
    // Without session storage the visitor lands on the game's front page.
  }
  window.location.replace(front);
  return true;
}

function start(): void {
  const container = document.getElementById("root");
  if (!container) throw new Error("index.html has no #root");

  // A data router, so a page can ask to hold a navigation.
  const router = createBrowserRouter([{ path: "*", element: <App modules={modules} /> }], { basename: import.meta.env.BASE_URL });
  createRoot(container).render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );

  // The offline workers belong to built sites only; the dev server runs without one.
  const offline = import.meta.env.PROD && "serviceWorker" in navigator;
  const hadCopy = hadOfflineCopy();
  if (import.meta.env.PROD) startPwa(import.meta.env.BASE_URL);
  void startGames(modules, offline).then(async () => {
    if (!offline) return;
    const { hiddenFamilies } = await loadSettings(await openStore("host"));
    await carryOver(modules, hadCopy, hiddenFamilies);
  });
}

if (!sendToGame()) start();

import { useEffect } from "react";
import { useLocation } from "react-router";

/** An address that moved into a game's folder. The game is another app, so this is a real page load, and Back does not return here. */
export function OldPage({ to }: { to: string }) {
  const { search, hash } = useLocation();
  const target = `${to}${search}${hash}`;
  useEffect(() => {
    window.location.replace(target);
  }, [target]);
  return (
    <div className="sr-page">
      <h1>This page has moved</h1>
      <p>
        <a className="sr-action" href={target}>Go to the page</a>
      </p>
    </div>
  );
}

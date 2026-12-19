import { Link } from "react-router";
import { CommunityButtons, RIGHTS_PATH, communityLinksFor, keepsFanArchive } from "@salvage-rights/shared";
import type { FamilyManifest } from "@salvage-rights/shared";

export function Footer({ families }: { families: FamilyManifest[] }) {
  return (
    <footer className="sr-footer">
      <p>
        Salvage Rights is a fan project, not affiliated with or endorsed by the owners of the games it covers.
      </p>
      {keepsFanArchive(families) && (
        <p>
          <Link to={RIGHTS_PATH}>Names, privacy and copyright</Link>
        </p>
      )}
      <CommunityButtons variant="links" links={communityLinksFor(families)} />
    </footer>
  );
}

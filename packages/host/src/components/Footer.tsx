import { CommunityButtons, communityLinksFor } from "@salvage-rights/shared";
import type { FamilyManifest } from "@salvage-rights/shared";

export function Footer({ families }: { families: FamilyManifest[] }) {
  return (
    <footer className="sr-footer">
      <p>
        Salvage Rights is a fan project, not affiliated with or endorsed by the owners of the games it covers.
      </p>
      <CommunityButtons variant="links" links={communityLinksFor(families)} />
    </footer>
  );
}

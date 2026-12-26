import { CommunityButtons } from "@salvage-rights/shared";

export function Footer() {
  return (
    <footer className="sr-footer">
      <p>
        Salvage Rights is a fan project, not affiliated with or endorsed by the owners of the games it covers.
      </p>
      <CommunityButtons variant="links" />
    </footer>
  );
}

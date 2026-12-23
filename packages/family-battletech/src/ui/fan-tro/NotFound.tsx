// An address that names nothing we have.
import { EntryPage } from "@salvage-rights/shared";
import type { BackLink } from "@salvage-rights/shared";

export default function NotFound({ back, what }: { back: BackLink; what: string }) {
  return <EntryPage back={back} title="Not found" line={`The Fan TROs have no ${what} at this address. The list has every one there is.`} />;
}

// Fan-made weapons and equipment from every maker, and the old Solaris7 site's weapon pages, built or not, by type (gear-homes.ts), source or creator.
import { useMemo } from "react";
import { DigestStatus } from "@salvage-rights/shared";
import { GEAR_PAGE } from "./archaeology";
import BrowsePage from "./BrowsePage";
import { EQUIPMENT_ROWS, GEAR_STATES, isEquipmentPage, useWeaponPages, weaponRow } from "./fan-lists";
import { GEAR_GROUPS } from "./gear-homes";
import { WEAPON_GROUPS } from "./Solaris7Weapons";
import { MarkKey } from "./WiringMark";

const STATES = GEAR_STATES.filter((state) => state !== "Lost").map((state) => ({ value: state, name: state }));

export default function GearPage() {
  const { data, problem, retry } = useWeaponPages();
  const rows = useMemo(() => [...EQUIPMENT_ROWS, ...(data ?? []).filter(isEquipmentPage).map(weaponRow)].sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true, ignorePunctuation: true })), [data]);
  return (
    <BrowsePage
      title="Fan equipment"
      page={GEAR_PAGE}
      rows={rows}
      groups={GEAR_GROUPS}
      noun={["item", "items"]}
      searchLabel="Search by name, kind or maker"
      filter={{ param: "state", label: "In the games", all: "Built or not", options: STATES, of: (row) => row.values?.["state"]?.[0] ?? "" }}
      loading={data === undefined ? <DigestStatus what="the old Solaris7 site's weapons" problem={problem} retry={retry} /> : undefined}
      about={
        <>
          <p>
            None of this equipment is OFFICIAL. Plain ammunition is on its weapon&apos;s page. The builders offer what is built at the Fan-made level, or at
            Unlimited where it is a joke or unbalanced. Solaris7&apos;s pages are sorted by what we made of them:
          </p>
          <ul>
            {WEAPON_GROUPS.filter((group) => group.id !== "lost").map((group) => (
              <li key={group.id}>
                <strong>{`${group.title}: `}</strong>
                {group.blurb}
              </li>
            ))}
          </ul>
          <MarkKey />
        </>
      }
    />
  );
}

// Fan-made weapons, ammunition and equipment, from every maker, and the old Solaris7 site's weapon pages, built or not.
import { DigestStatus, ListPage, filterOptions } from "@salvage-rights/shared";
import { FAN_TRO_HOME } from "./archaeology";
import { GEAR_ROWS, GEAR_STATES, useWeaponPages, weaponRow } from "./fan-lists";
import { WEAPON_GROUPS } from "./Solaris7Weapons";
import { MarkKey } from "./WiringMark";
import "../classic.scss";
import "./fan-tro.scss";

export default function GearPage() {
  const { data, problem, retry } = useWeaponPages();
  const rows = [...GEAR_ROWS, ...(data ?? []).map(weaponRow)];
  return (
    <ListPage
      back={{ to: FAN_TRO_HOME, label: "Fan TROs" }}
      title="Fan gear"
      line="Fan-made weapons, ammunition and equipment. None of it is OFFICIAL."
      searchLabel="Search by name, kind or maker"
      noun={["item", "items"]}
      rows={rows}
      filters={[
        { id: "maker", label: "Maker", all: "All makers", options: filterOptions(rows, "maker") },
        { id: "state", label: "In the games", all: "Built or not", options: filterOptions(rows, "state", GEAR_STATES) },
      ]}
      status={data === undefined ? <DigestStatus what="the old Solaris7 site's weapons" problem={problem} retry={retry} /> : undefined}
      about={
        <>
          <p>The builders offer what is built at the Fan-made level, or at Unlimited where it is a joke or unbalanced. Solaris7&apos;s pages are sorted by what we made of them:</p>
          <ul>
            {WEAPON_GROUPS.map((group) => (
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

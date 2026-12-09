// The configurations of one saved Omni chassis as rows on a home page or shelf, the Primary first: each with what the family says of it
// (`detail`: its Battle Value and cost) and the links that open it in the editor and print its sheet. Shared by every unit type that has Omni units.
import type { ReactNode } from "react";
import { Link } from "react-router";
import { configurationTitle, primaryFirst } from "../../rules/omni-core";
import type { AnyChassis } from "../../rules/omni-core";

export function ConfigurationRows<Ch extends AnyChassis>({
  chassis,
  editorRoute,
  sheetRoute,
  detail,
  actions,
}: {
  chassis: Ch;
  /** The editor's route; a configuration opens at `?id=<chassis>&c=<configuration>`. */
  editorRoute: string;
  /** The record sheet's route, opened the same way. */
  sheetRoute: string;
  /** What to say under a configuration's name: its marks and figures. */
  detail: (configurationId: string) => ReactNode;
  /** More buttons for a configuration, after its links; `name` is what the links call it. */
  actions?: (configurationId: string, name: string) => ReactNode;
}) {
  const link = (route: string, id: string) => `${route}?id=${encodeURIComponent(chassis.id)}&c=${encodeURIComponent(id)}`;
  return (
    <ul className="bt-list bt-row__configs" aria-label={`Configurations of ${chassis.name.chassis}`}>
      {primaryFirst(chassis).map((configuration) => {
        const title = configurationTitle(configuration);
        return (
          <li key={configuration.id} className="bt-row">
            <span className="bt-row__text">
              <strong>{`${chassis.name.chassis} ${title}`}</strong>
              {configuration.id === chassis.primaryId && " (Primary)"}
              {detail(configuration.id)}
            </span>
            <span className="bt-row__actions">
              <Link className="bt-button" aria-label={`Open ${chassis.name.chassis} ${title}`} to={link(editorRoute, configuration.id)}>
                Open
              </Link>
              <Link className="bt-button bt-button--secondary" aria-label={`Record sheet for ${chassis.name.chassis} ${title}`} to={link(sheetRoute, configuration.id)}>
                Record sheet
              </Link>
              {actions?.(configuration.id, `${chassis.name.chassis} ${title}`)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

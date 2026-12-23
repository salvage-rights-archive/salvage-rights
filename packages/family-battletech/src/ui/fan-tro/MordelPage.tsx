// mordel.net's designs, found with the player's own key.
import { Back, searchWords } from "@salvage-rights/shared";
import { useSearchParams } from "react-router";
import { FAN_UNITS_PAGE } from "./archaeology";
import MordelUnits from "./MordelUnits";
import "../classic.scss";
import "./fan-tro.scss";

export default function MordelPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  return (
    <div className="sr-page sr-listpage ft-page">
      <Back to={FAN_UNITS_PAGE} label="Fan units" />
      <h1>Search mordel.net</h1>
      <div className="sr-list__search">
        <label htmlFor="ft-mordel-search">Search by name, tonnage, year or designer</label>
        <input
          id="ft-mordel-search"
          type="search"
          value={query}
          onChange={(event) => {
            setParams(event.target.value === "" ? {} : { q: event.target.value }, { replace: true });
          }}
        />
      </div>
      <MordelUnits words={searchWords(query)} />
    </div>
  );
}

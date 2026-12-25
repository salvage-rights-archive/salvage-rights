// mordel.net's designs, found with the player's own key.
import { Back, searchWords, useAddressSearch } from "@salvage-rights/shared";
import { FAN_UNITS_PAGE } from "./archaeology";
import MordelUnits from "./MordelUnits";
import "../classic.scss";
import "./fan-tro.scss";

export default function MordelPage() {
  const { params, text, set } = useAddressSearch();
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
          value={text}
          onChange={(event) => {
            set({ q: event.target.value });
          }}
        />
      </div>
      <MordelUnits words={searchWords(query)} />
    </div>
  );
}

// The battlefield conditions as a set of fields (ASCE pp. 58, 61-64), shared by the Alpha Strike table, the play aids and a new Aces game.
import { cleanEnvironment, DARKNESS_ROWS, ENVIRONMENT_CITE, WEATHER_ROWS, WIND_ROWS } from "../../rules/as-environment";
import type { Darkness, Environment, Temperature, Weather, WindForce } from "../../rules/as-environment";

interface Props {
  /** The start of every field's id, so two sets on one page never clash. */
  id: string;
  value: Environment | undefined;
  change: (next: Environment | undefined) => void;
  /** Gravity and temperature change Move and heat, so a lone attack does not ask for them. */
  attackOnly?: boolean;
}

/** The conditions in a few words, for the closed heading: "Night, rain, wind force 3". */
export function environmentWords(env: Environment | undefined): string {
  if (env === undefined) return "fair weather";
  const words = [
    DARKNESS_ROWS.find((r) => r.id === env.light)?.label,
    WEATHER_ROWS.find((r) => r.id === env.weather)?.label,
    env.wind === undefined ? undefined : `wind force ${String(env.wind)}`,
    env.gravity === undefined ? undefined : `${String(env.gravity)} G`,
    env.temperature === undefined ? undefined : `extreme ${env.temperature === "cold" ? "cold" : "heat"}`,
    env.emi === true ? "interference" : undefined,
    env.quake === undefined ? undefined : `earthquake ${String(env.quake)}`,
  ].filter((w): w is string => w !== undefined);
  return words.length === 0 ? "fair weather" : words.join(", ");
}

export function EnvironmentFields({ id, value, change, attackOnly = false }: Props) {
  const env = value ?? {};
  const set = (key: keyof Environment, next: string | number | boolean | undefined) => {
    const { [key]: _old, ...rest } = env;
    void _old;
    change(cleanEnvironment((next === undefined ? rest : { ...rest, [key]: next }) as Environment));
  };
  return (
    <>
      <div className="as-aids__grid">
        <div className="bt-field">
          <label htmlFor={`${id}-light`}>Light</label>
          <select id={`${id}-light`} value={env.light ?? ""} onChange={(e) => { set("light", (e.target.value || undefined) as Darkness | undefined); }}>
            <option value="">Daylight</option>
            {DARKNESS_ROWS.map((r) => <option key={r.id} value={r.id}>{`${r.label} (+${String(r.value)})`}</option>)}
          </select>
        </div>
        <div className="bt-field">
          <label htmlFor={`${id}-weather`}>Weather</label>
          <select id={`${id}-weather`} value={env.weather ?? ""} onChange={(e) => { set("weather", (e.target.value || undefined) as Weather | undefined); }}>
            <option value="">Clear</option>
            {WEATHER_ROWS.map((r) => <option key={r.id} value={r.id}>{`${r.label} (+${String(r.value)})`}</option>)}
          </select>
        </div>
        <div className="bt-field">
          <label htmlFor={`${id}-wind`}>Wind</label>
          <select id={`${id}-wind`} value={env.wind ?? ""} onChange={(e) => { set("wind", e.target.value ? (Number(e.target.value) as WindForce) : undefined); }}>
            <option value="">Calm</option>
            {WIND_ROWS.map((r) => <option key={r.id} value={r.id}>{r.value > 0 ? `${r.label} (+${String(r.value)})` : r.label}</option>)}
          </select>
        </div>
        {!attackOnly && (
          <>
            <div className="bt-field">
              <label htmlFor={`${id}-temperature`}>Temperature</label>
              <select id={`${id}-temperature`} value={env.temperature ?? ""} onChange={(e) => { set("temperature", (e.target.value || undefined) as Temperature | undefined); }}>
                <option value="">Normal</option>
                <option value="cold">Extreme cold</option>
                <option value="hot">Extreme heat</option>
              </select>
            </div>
            <div className="bt-field">
              <label htmlFor={`${id}-gravity`}>Gravity in G</label>
              <input id={`${id}-gravity`} type="number" inputMode="decimal" min={0.1} max={5} step={0.1} value={env.gravity ?? 1} onChange={(e) => { const g = Number.parseFloat(e.target.value); set("gravity", Number.isFinite(g) && g > 0 ? g : undefined); }} />
            </div>
          </>
        )}
      </div>
      <label className="as-aids__flag" htmlFor={`${id}-emi`}>
        <input id={`${id}-emi`} type="checkbox" checked={env.emi === true} onChange={(e) => { set("emi", e.target.checked || undefined); }} />
        Electromagnetic interference (+2 on weapon attacks)
      </label>
      <p className="bt-hint">{`Darkness does not count for BattleMechs, aerospace units, a unit with a searchlight, or against a target that a light shows up. ${ENVIRONMENT_CITE}`}</p>
    </>
  );
}

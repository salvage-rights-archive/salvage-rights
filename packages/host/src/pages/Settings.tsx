import { useState } from "react";
import type { ChangeEvent } from "react";
import { Link } from "react-router";
import type { ModuleDescription, Settings, Theme } from "@salvage-rights/shared";
import { BackupEverything } from "../components/BackupEverything";
import { InstallApp } from "../components/InstallApp";
import { saveFile } from "../save-file";
import { useSettings } from "../settings-context";

const THEMES: { value: Theme; label: string }[] = [
  { value: "device", label: "Follow this device" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const MAX_IMPORT_BYTES = 1024 * 1024;

export function SettingsPage({ modules }: { modules: ModuleDescription[] }) {
  const { settings, update, persistent, saveFailed, loaded, exportSettings, importSettings } = useSettings();
  const [problems, setProblems] = useState<string[]>([]);
  const [imported, setImported] = useState(false);

  const change = (patch: Partial<Settings>) => {
    update({ ...settings, ...patch });
  };

  const download = async () => {
    setProblems([]);
    setImported(false);
    try {
      const file = await exportSettings();
      saveFile("salvage-rights-settings.json", JSON.stringify(file, null, 2));
    } catch {
      setProblems(["We could not make the export file."]);
    }
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const chosen = input.files?.[0];
    if (!chosen) return;
    setProblems([]);
    setImported(false);
    let found: string[];
    if (chosen.size > MAX_IMPORT_BYTES) {
      found = ["That file is too large to be a settings file."];
    } else {
      const text = await chosen.text();
      try {
        found = importSettings(JSON.parse(text));
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        found = ["That file is not a Salvage Rights settings file."];
      }
    }
    setProblems(found);
    setImported(found.length === 0);
    input.value = "";
  };

  return (
    <div className="sr-page sr-settings">
      <h1>Settings</h1>
      <div role="status" aria-label="Saving">
        {loaded && !persistent && (
          <p className="sr-settings__warning">
            This browser is not letting us save. Your choices last until you close this tab.
          </p>
        )}
        {loaded && persistent && saveFailed && (
          <p className="sr-settings__warning">We could not save that change. It will last until you close this tab.</p>
        )}
      </div>
      {loaded && (
        <>
          <fieldset className="sr-settings__group">
            <legend>Theme</legend>
            {THEMES.map((theme) => (
              <label key={theme.value} className="sr-settings__choice">
                <input
                  type="radio"
                  name="theme"
                  checked={settings.theme === theme.value}
                  onChange={() => {
                    change({ theme: theme.value });
                  }}
                />
                {theme.label}
              </label>
            ))}
          </fieldset>

          <fieldset className="sr-settings__group">
            <legend>Your games</legend>
            <p>
              <Link to="/modules">Add, update or remove games</Link> on the Modules page. Each game has settings of its own, inside the game.
            </p>
          </fieldset>

          <InstallApp />

          <BackupEverything modules={modules} />

          <fieldset className="sr-settings__group">
            <legend>Back up your settings</legend>
            <button
              type="button"
              className="sr-settings__button"
              onClick={() => {
                void download();
              }}
            >
              Export settings
            </button>
            <label className="sr-settings__choice sr-settings__file">
              Import settings
              <input
                type="file"
                accept="application/json,.json"
                onChange={(event) => {
                  void upload(event);
                }}
              />
            </label>
            <div role="status" aria-label="Import result">{imported && "Settings imported."}</div>
            <div role="alert">
              {problems.map((problem) => (
                <p key={problem}>{problem}</p>
              ))}
            </div>
          </fieldset>
        </>
      )}
    </div>
  );
}

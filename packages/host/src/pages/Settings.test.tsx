import "fake-indexeddb/auto";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useEffect } from "react";
import { MemoryRouter } from "react-router";
import { IDBFactory } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_SETTINGS, loadSettings, openStore, saveSettings } from "@salvage-rights/shared";
import type { Settings } from "@salvage-rights/shared";
import { SettingsProvider, useSettings } from "../settings-context";
import { testGame } from "../test-games";
import { SettingsPage } from "./Settings";

const control = vi.hoisted(() => ({ failSaves: false }));

vi.mock("@salvage-rights/shared", async (importOriginal) => {
  const original = await importOriginal<typeof import("@salvage-rights/shared")>();
  return {
    ...original,
    saveSettings: (...args: Parameters<typeof original.saveSettings>) =>
      control.failSaves ? Promise.reject(new Error("disk full")) : original.saveSettings(...args),
  };
});

async function renderSettings(settings: Partial<Settings> = {}) {
  const store = await openStore("host");
  await saveSettings(store, { ...DEFAULT_SETTINGS, ...settings });
  render(
    <MemoryRouter>
      <SettingsProvider>
        <SettingsPage modules={GAMES} />
      </SettingsProvider>
    </MemoryRouter>,
  );
  await screen.findByRole("group", { name: "Theme" });
}

async function storedSettings(): Promise<Settings> {
  return loadSettings(await openStore("host"));
}

const GAMES = [testGame("beta")];

beforeEach(() => {
  globalThis.indexedDB = new IDBFactory();
  control.failSaves = false;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("settings page", () => {
  it("chooses the theme", async () => {
    await renderSettings();
    const theme = screen.getByRole("group", { name: "Theme" });
    expect(within(theme).getAllByRole("radio").map((radio) => radio.parentElement?.textContent)).toEqual([
      "Follow this device",
      "Light",
      "Dark",
    ]);
    await userEvent.click(within(theme).getByRole("radio", { name: "Dark" }));
    await waitFor(async () => {
      expect((await storedSettings()).theme).toBe("dark");
    });
  });

  it("leads to the Modules page for the games", async () => {
    await renderSettings();
    expect(within(screen.getByRole("group", { name: "Your games" })).getByRole("link").getAttribute("href")).toBe("/modules");
  });

  it("says so when the browser is not letting us save", async () => {
    vi.stubGlobal("indexedDB", undefined);
    await renderSettings();
    expect(
      screen.getByText("This browser is not letting us save. Your choices last until you close this tab."),
    ).toBeTruthy();
  });

  it("says so when a change could not be saved", async () => {
    await renderSettings();
    control.failSaves = true;
    await userEvent.click(screen.getByRole("radio", { name: "Light" }));
    expect(await screen.findByText("We could not save that change. It will last until you close this tab.")).toBeTruthy();
    // The choice stays as made, in memory.
    expect((screen.getByRole("radio", { name: "Light" }) as HTMLInputElement).checked).toBe(true);
  });

  it("imports only the settings of a host file and shows them", async () => {
    await renderSettings();
    const file = {
      app: "salvage-rights",
      version: 1,
      namespace: "host",
      exportedAt: "",
      entries: { settings: { theme: "dark", hiddenFamilies: ["beta"], hiddenGames: [] }, other: 1 },
    };
    await userEvent.upload(
      screen.getByLabelText("Import settings"),
      new File([JSON.stringify(file)], "settings.json", { type: "application/json" }),
    );
    expect((await screen.findByRole("status", { name: "Import result" })).textContent).toBe("Settings imported.");
    expect((screen.getByRole("radio", { name: "Dark" }) as HTMLInputElement).checked).toBe(true);
    await waitFor(async () => {
      expect(await storedSettings()).toMatchObject({ theme: "dark", hiddenFamilies: ["beta"] });
    });
  });

  it("exports stored settings that were never touched in this session, even when asked at once", async () => {
    await saveSettings(await openStore("host"), { ...DEFAULT_SETTINGS, theme: "dark" });
    let exported: unknown;
    function Probe() {
      const { exportSettings } = useSettings();
      useEffect(() => {
        // Asked on the first render, before the stored settings have been read.
        void exportSettings().then((file) => {
          exported ??= file; // only the first answer counts
        });
      }, [exportSettings]);
      return null;
    }
    render(
      <SettingsProvider>
        <Probe />
      </SettingsProvider>,
    );
    await waitFor(() => {
      expect(exported).toMatchObject({ namespace: "host", entries: { settings: { theme: "dark" } } });
    });
  });

  it("refuses a file for another namespace and changes nothing", async () => {
    await renderSettings({ theme: "light" });
    const other = { app: "salvage-rights", version: 1, namespace: "elsewhere", exportedAt: "", entries: {} };
    await userEvent.upload(
      screen.getByLabelText("Import settings"),
      new File([JSON.stringify(other)], "other.json", { type: "application/json" }),
    );
    expect((await screen.findByRole("alert")).textContent).toContain("different namespace");
    expect(screen.getByRole("status", { name: "Import result" }).textContent).toBe("");
    expect((screen.getByRole("radio", { name: "Light" }) as HTMLInputElement).checked).toBe(true);
    expect(await storedSettings()).toMatchObject({ theme: "light" });
  });
});

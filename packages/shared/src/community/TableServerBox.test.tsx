import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CUSTOM_SERVER_KEY, readCustomServer, setCustomServer } from "../table-server";
import { TableServerBox } from "./TableServerBox";

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, "", "/");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const box = () => screen.getByRole("group", { name: "Table server" });
const field = () => within(box()).getByLabelText("Your table server address") as HTMLInputElement;
const press = (name: string | RegExp) => {
  fireEvent.click(within(box()).getByRole("button", { name }));
};

describe("the Table server box", () => {
  it("is a labelled group with a field and three buttons, and starts on our free server", () => {
    render(<TableServerBox />);
    expect(within(box()).getByText("This device uses our free server.")).toBeTruthy();
    expect(field().value).toBe("");
    for (const name of ["Save", "Use our free server", "Test the server"]) {
      expect(within(box()).getByRole("button", { name })).toBeTruthy();
    }
    // The hint is tied to the field for a screen reader.
    expect(field().getAttribute("aria-describedby")).toBeTruthy();
  });

  it("shows the server this device already keeps", () => {
    setCustomServer("https://tables.example.org");
    render(<TableServerBox />);
    expect(field().value).toBe("https://tables.example.org");
    expect(within(box()).getByText("This device uses your server, tables.example.org.")).toBeTruthy();
  });

  it("saves a good address, as the one value every game reads, and says so", () => {
    render(<TableServerBox />);
    fireEvent.change(field(), { target: { value: "https://tables.example.org/" } });
    press("Save");
    expect(localStorage.getItem(CUSTOM_SERVER_KEY)).toBe("https://tables.example.org");
    expect(readCustomServer()).toBe("https://tables.example.org");
    expect(field().value).toBe("https://tables.example.org");
    expect(within(box()).getByRole("status").textContent).toContain("Saved");
    expect(within(box()).getByText("This device uses your server, tables.example.org.")).toBeTruthy();
    expect(within(box()).getByRole("alert").textContent).toBe("");
  });

  it("announces why an address is refused, marks the field, and keeps what was saved", () => {
    setCustomServer("https://kept.example.org");
    render(<TableServerBox />);
    const cases: [string, string][] = [
      ["http://tables.example.org", "https://"],
      ["https://tables.example.org/api", "nothing after the host name"],
      ["https://me:pw@tables.example.org", "user name or a password"],
      ["tables.example.org", "not an address"],
      ["", "Type the address"],
    ];
    for (const [typed, reason] of cases) {
      fireEvent.change(field(), { target: { value: typed } });
      press("Save");
      expect(within(box()).getByRole("alert").textContent, typed).toContain(reason);
      expect(field().getAttribute("aria-invalid"), typed).toBe("true");
      expect(document.activeElement, typed).toBe(field());
    }
    expect(readCustomServer()).toBe("https://kept.example.org");
  });

  it("goes back to our free server and says so", () => {
    setCustomServer("https://tables.example.org");
    render(<TableServerBox />);
    press("Use our free server");
    expect(readCustomServer()).toBeNull();
    expect(localStorage.getItem(CUSTOM_SERVER_KEY)).toBeNull();
    expect(field().value).toBe("");
    expect(within(box()).getByText("This device uses our free server.")).toBeTruthy();
    expect(within(box()).getByRole("status").textContent).toContain("free server again");
  });

  it("tests the typed address with the server's health route and says reachable", async () => {
    const fetcher = vi.fn(() => Promise.resolve(new Response(JSON.stringify({ ok: true, tables: true }), { status: 200 })));
    vi.stubGlobal("fetch", fetcher);
    render(<TableServerBox />);
    fireEvent.change(field(), { target: { value: "https://tables.example.org" } });
    press("Test the server");
    await waitFor(() => {
      expect(within(box()).getByRole("status").textContent).toContain("Reachable: tables.example.org answered as a table server.");
    });
    expect(fetcher).toHaveBeenCalledWith("https://tables.example.org/api/table/health", expect.anything());
    // A test does not save: the device still uses our free server.
    expect(readCustomServer()).toBeNull();
    expect(within(box()).getByRole("alert").textContent).toBe("");
  });

  it("says not reachable, in the alert, when nothing answers", async () => {
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("blocked")));
    render(<TableServerBox />);
    fireEvent.change(field(), { target: { value: "https://down.example.org" } });
    press("Test the server");
    await waitFor(() => {
      expect(within(box()).getByRole("alert").textContent).toContain("Not reachable: nothing answered as a table server at down.example.org");
    });
    expect(within(box()).getByRole("status").textContent).toBe("");
  });

  it("does not test an address that may not be used, and does not call the network", () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    render(<TableServerBox />);
    fireEvent.change(field(), { target: { value: "ftp://tables.example.org" } });
    press("Test the server");
    expect(fetcher).not.toHaveBeenCalled();
    expect(within(box()).getByRole("alert").textContent).toContain("https://");
  });

  it("shows the server a link named, as kept on this device", () => {
    window.history.replaceState({}, "", "/battletech/classic/shared-table?code=ABCDE&server=https%3A%2F%2Fbox-link.example.org");
    render(<TableServerBox />);
    expect(field().value).toBe("https://box-link.example.org");
    expect(within(box()).getByText(/This device uses your server, box-link.example.org\. The link you opened named it\./)).toBeTruthy();
    expect(readCustomServer()).toBe("https://box-link.example.org");
  });
});

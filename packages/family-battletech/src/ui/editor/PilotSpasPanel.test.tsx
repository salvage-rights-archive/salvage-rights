import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { PilotSpa } from "../../data/co-spas";
import PilotSpasPanel from "./PilotSpasPanel";

afterEach(cleanup);

function Harness({ gunnery = 3, piloting = 4, start = [] }: { gunnery?: number; piloting?: number; start?: PilotSpa[] }) {
  const [spas, setSpas] = useState<PilotSpa[]>(start);
  return <PilotSpasPanel gunnery={gunnery} piloting={piloting} unit="mech" spas={spas} onChange={setSpas} />;
}

describe("PilotSpasPanel", () => {
  it("names the Skill Rating and what it allows", () => {
    render(<Harness gunnery={4} piloting={5} />);
    expect(screen.getByText(/is a Regular pilot: up to 1 ability and 2 points/)).toBeTruthy();
  });

  it("offers only the abilities a 'Mech may take, each with cost and page", () => {
    render(<Harness />);
    const options = [...screen.getByLabelText("Add an ability").querySelectorAll("option")].map((o) => o.textContent);
    expect(options).toContain("Zweihander (2 points, p. 82)");
    expect(options).toContain("Terrain Master (Frogman) (3 points, p. 81)");
    expect(options.some((o) => o?.startsWith("Cross-Country"))).toBe(false);
    expect(options.some((o) => o?.startsWith("Foot Cavalry"))).toBe(false);
  });

  it("adds an ability, asks for its choice, and reports a finding rather than refusing", () => {
    render(<Harness gunnery={5} piloting={6} />);
    fireEvent.change(screen.getByLabelText("Add an ability"), { target: { value: "weapon-specialist" } });
    fireEvent.click(screen.getByRole("button", { name: "Add ability" }));
    expect(screen.getByRole("status").textContent).toBe("1 ability, 3 points");
    const found = screen.getByRole("list", { name: "What the rules say of these abilities" }).textContent ?? "";
    expect(found).toContain("needs a choice");
    expect(found).toContain("should have no special pilot abilities");
    fireEvent.change(screen.getByLabelText(/^Weapon Specialist: /), { target: { value: "ER PPC" } });
    expect(screen.getByRole("list", { name: "What the rules say of these abilities" }).textContent).not.toContain("needs a choice");
    fireEvent.click(screen.getByRole("button", { name: "Remove Weapon Specialist" }));
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("sells Lucky by the point", () => {
    render(<Harness gunnery={1} piloting={1} />);
    fireEvent.change(screen.getByLabelText("Add an ability"), { target: { value: "lucky" } });
    fireEvent.click(screen.getByRole("button", { name: "Add ability" }));
    expect(screen.getByRole("status").textContent).toBe("1 ability, 1 point");
    fireEvent.change(screen.getByLabelText("Lucky points"), { target: { value: "4" } });
    expect(screen.getByRole("status").textContent).toBe("1 ability, 4 points");
  });
});

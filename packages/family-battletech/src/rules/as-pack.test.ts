import { describe, expect, it } from "vitest";
import { AS_PACKS } from "../data/as-packs";
import { AS_FORMATIONS, AS_ORGANISATIONS } from "../data/as-formations";
import { AS_GROUND_ROLES, AS_UNIT_TYPES } from "../data/alpha-strike";
import { checkFormation } from "./as-force";
import { packForce, packSets, packUnits } from "./as-pack";
import { formatMove, knownSpecial, parseDamage, parseMove, unitFindings } from "./as-unit";
import { pointValue } from "./as-pv";

describe("Alpha Strike Force Packs", () => {
  it("has unique pack ids, a known organisation and formation, and cards", () => {
    expect(new Set(AS_PACKS.map((p) => p.id)).size).toBe(AS_PACKS.length);
    for (const pack of AS_PACKS) {
      expect(AS_ORGANISATIONS.some((o) => o.id === pack.org), pack.id).toBe(true);
      if (pack.formation) expect(AS_FORMATIONS.some((f) => f.id === pack.formation), `${pack.id} formation`).toBe(true);
      expect(pack.cards.length, pack.id).toBeGreaterThanOrEqual(4);
    }
  });

  it("gives every card the required printed fields in a form the card code reads", () => {
    for (const pack of AS_PACKS) {
      for (const card of pack.cards) {
        const where = `${pack.id} ${card.chassis} ${card.model}`;
        expect(card.chassis && card.model, where).toBeTruthy();
        expect(AS_UNIT_TYPES.some((t) => t.code === card.type), `${where} type`).toBe(true);
        expect(card.size, `${where} size`).toBeGreaterThanOrEqual(1);
        expect(card.size, `${where} size`).toBeLessThanOrEqual(4);
        expect(Number.isInteger(card.tmm) && card.tmm >= 0, `${where} TMM`).toBe(true);
        const move = parseMove(card.move);
        expect(move.ok && move.value.length > 0 && formatMove(move.value).length > 0, `${where} move`).toBe(true);
        expect(AS_GROUND_ROLES, `${where} role`).toContain(card.role);
        for (const d of card.dmg) expect(parseDamage(d).ok, `${where} damage ${d}`).toBe(true);
        expect(card.ov, `${where} OV`).toBeGreaterThanOrEqual(0);
        expect(card.armor, `${where} armor`).toBeGreaterThan(0);
        expect(card.structure, `${where} structure`).toBeGreaterThan(0);
        expect(card.pv, `${where} PV`).toBeGreaterThan(0);
        expect(card.specials.includes("�") && card.specials.includes(";"), `${where} specials`).toBe(false);
      }
    }
  });

  it("makes units that the card checks accept, with every special code known", () => {
    for (const pack of AS_PACKS) {
      const units = packUnits(pack);
      expect(new Set(units.map((u) => u.id)).size, pack.id).toBe(units.length);
      for (const unit of units) {
        expect(unitFindings(unit).map((f) => f.text), `${pack.id} ${unit.name.chassis} ${unit.name.model}`).toEqual([]);
        for (const s of unit.card.specials) expect(knownSpecial(s.code), `${pack.id} ${s.raw}`).toBe(true);
        expect(unit.card.move.length).toBeGreaterThan(0);
      }
    }
  });

  it("splits a pack into sets of one card per chassis and puts each set in its own group", () => {
    for (const pack of AS_PACKS) {
      const sets = packSets(pack);
      expect(sets.flat().sort((a, b) => a - b), pack.id).toEqual(pack.cards.map((_, i) => i));
      if (new Set(pack.cards.map((c) => c.chassis)).size * 2 >= pack.cards.length) for (const set of sets) expect(new Set(set.map((i) => pack.cards[i]?.chassis)).size, pack.id).toBe(set.length);
      const force = packForce(pack);
      expect(force.members.length).toBe(pack.cards.length);
      expect(force.groups?.length).toBe(sets.length);
    }
  });

  it("meets the printed formation with each set of cards, or the pack has a finding that says why not", () => {
    const failing: string[] = [];
    for (const pack of AS_PACKS) {
      if (!pack.formation) continue;
      const type = AS_FORMATIONS.find((f) => f.id === pack.formation);
      if (!type) throw new Error(pack.id);
      const units = packUnits(pack);
      packSets(pack).forEach((set, n) => {
        const lines = packForce(pack).members.filter((m) => set.some((i) => units[i]?.id === m.unitId)).map((member) => ({ unit: units.find((u) => u.id === member.unitId), member, total: 0 }));
        const check = checkFormation(type, lines as never);
        if (!check.met) {
          failing.push(`${pack.id} set ${String(n + 1)}`);
          expect(pack.findings.some((f) => f.startsWith(`Set ${String(n + 1)} does not meet the ${type.name}`)), `${pack.id} set ${String(n + 1)} needs a finding: ${check.missing.join(" | ")}`).toBe(true);
        }
      });
    }
    expect(failing.length).toBeLessThan(AS_PACKS.length * 2);
  });

  it("prints a Point Value the app method also reaches, except where a finding says the two differ", () => {
    for (const pack of AS_PACKS) {
      for (const unit of packUnits(pack)) {
        const computed = pointValue(unit.card).value;
        const title = `${unit.name.chassis} ${unit.name.model}`;
        if (computed !== unit.card.pv) expect(pack.findings.some((f) => f.includes(title) && f.includes("Point Value")), `${pack.id} ${title}: card ${String(unit.card.pv)}, method ${String(computed)}`).toBe(true);
      }
    }
  });
});

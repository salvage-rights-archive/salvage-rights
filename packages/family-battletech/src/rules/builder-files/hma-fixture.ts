// A made-up Heavy Metal Aero file (.hma) for the tests, written the way ./hma.ts reads one.
import { Out } from "./fixtures";

type HmaEntry = [count: number, size: number, each: number, label: string];
/** What a test changes in the made-up craft below; the numbers are the ones the file uses. */
export interface HmaParts {
  version?: string;
  kind?: number;
  /** 0 Inner Sphere, 1 Clan. */
  tech?: number;
  /** Whose parts a craft of mixed tech has: unknown, engine or heat sinks, armor, unknown. */
  mixed?: [number, number, number, number];
  tons?: number;
  military?: boolean;
  doubleSinks?: boolean;
  heatSinks?: number;
  fuelTons?: number;
  drive?: number;
  battery?: boolean;
  si?: number;
  foodTons?: number;
  collars?: number;
  towing?: boolean;
  hpg?: boolean;
  engine?: number;
  thrust?: number;
  armor?: number;
  points?: number[];
  omni?: boolean;
  weapons?: [count: number, code: number, place: number, rounds?: number][];
  bays?: [first: number, last: number][];
  crew?: HmaEntry[];
  decks?: HmaEntry[];
  cargo?: HmaEntry[];
  case?: boolean;
  computer?: number;
  artemis?: number;
  vstol?: boolean;
  sail?: number;
  driveOfItsOwn?: [name: string, percent: number];
  bombs?: number;
  custom?: [name: string, tons: number][];
}

/** The Test Kestrel TK-1 is a 50-ton aerospace fighter, 6/9, standard fusion, with 10 tons of standard armor, 5 tons of fuel, an Autocannon/10 with a ton of ammunition and a PPC in the nose, a Medium Laser in each wing, a Small Pulse Laser and a Small Laser aft: exactly 50 tons. */
export function hmaFile(p: HmaParts = {}): Uint8Array<ArrayBuffer> {
  const { kind = 1, points = [50, 40, 0, 0, 30, 40, 0, 0] } = p; // nose, one side's front, middle and aft, aft, and the other side's
  const { weapons = [[1, 64, 1, 10], [1, 58, 1], [1, 56, 2], [1, 61, 5], [1, 57, 5]] } = p;
  const out = new Out();
  const zeros = (count: number) => out.u8(...Array.from({ length: count }, () => 0));
  const long = (value: number) => out.u16(value % 65536, Math.floor(value / 65536));
  const currency = (value: number) => {
    const units = Math.round(value * 10000);
    long(units % 2 ** 32);
    long(Math.floor(units / 2 ** 32));
  };
  const texts = (count: number) => {
    for (let i = 0; i < count; i += 1) out.text("");
  };
  /** A list is told by its length less one, 65535 for none. */
  const list = (entries: HmaEntry[]) => {
    out.u16(entries.length === 0 ? 65535 : entries.length - 1);
    for (const [count, size, each, label] of entries) {
      out.u16(count, 0, size);
      currency(each);
      currency(0);
      currency(each * count);
      zeros(4);
      out.text(label);
    }
  };

  out.chars(p.version ?? "V1.00").u16(1, kind);
  zeros(8);
  out.u16(p.tech ?? 0);
  currency(p.tons ?? 50);
  out.text("Test Kestrel").text("TK-1").u16(1, 3055);
  zeros(40);
  out.text("AF").u16(0, p.military === false ? 0 : 1);
  texts(4);
  currency(0);
  out.u16(p.doubleSinks ? 1 : 0, p.heatSinks ?? 10, 0);
  currency(p.fuelTons ?? 5);
  out.u16(p.drive ?? 0, p.battery ? 1 : 0, p.si ?? 0);
  currency(p.foodTons ?? 0);
  out.u16(p.collars ?? 0, p.towing ? 1 : 0, p.hpg ? 1 : 0, p.mixed ? 2 : 0, ...(p.mixed ?? []), kind);
  zeros(4);
  out.u16(p.engine ?? 1, p.thrust ?? 6);
  zeros(4);
  out.u16(p.armor ?? 0);
  for (const n of points) long(n);
  out.u16(p.omni ? 1 : 0, weapons.length === 0 ? 65535 : weapons.length);
  for (const [count, code, place, rounds] of weapons) {
    out.u16(count, code).text("Test Yards").u16(place, rounds ?? 0);
    zeros(4);
  }
  if (kind >= 4) {
    const bays = p.bays ?? [];
    out.u16(bays.length);
    for (const [first, last] of bays) out.u16(first, last);
  }
  list(p.crew ?? []);
  list(p.decks ?? []);
  list(p.cargo ?? []);
  for (let i = 0; i < 5; i += 1) list([]);
  zeros(12);
  out.u16(p.case ? 65535 : 0, p.computer ?? 0, p.artemis ?? 0);
  zeros(4);
  out.u16(p.vstol ? 1 : 0, 0);
  long(points.reduce((sum, n) => sum + n, 0));
  out.text("A made-up craft.");
  texts(6);
  zeros(6);
  out.u16(p.sail ?? 0);
  zeros(18);
  out.u16(p.driveOfItsOwn ? 1 : 0);
  if (p.driveOfItsOwn) {
    out.text(p.driveOfItsOwn[0]);
    currency(p.driveOfItsOwn[1]);
    currency(0);
  }
  out.u16(0, 0);
  zeros(6);
  if (kind < 4) {
    out.u16(p.bombs ?? 0);
    for (let i = 0; i < Math.max(5, p.bombs ?? 0); i += 1) {
      out.text("");
      zeros(16);
      out.text("");
      zeros(42);
    }
  }
  out.u16(p.custom?.length ?? 0);
  for (const [name, tons] of p.custom ?? []) {
    zeros(6);
    out.text(name);
    texts(2);
    zeros(8);
    out.text("");
    zeros(18);
    out.f64(tons);
    zeros(28);
    out.text("");
    zeros(2);
    out.text("");
    zeros(18);
  }
  texts(9);
  return out.data;
}

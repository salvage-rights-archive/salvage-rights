// The star map: drag it, pinch it or turn the wheel, and pick a star. The two thousand stars are a few stroked paths and not elements of their own, so a pick
// goes to the nearest one. The list beside the map holds the same systems, for a keyboard or a screen reader.
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { Realm, StarMapData } from "../../data/star-map";
import { HOMEWORLDS, INNER_SPHERE, REALMS, cameraOver, held, lookAt, moveCamera, onPicture, realmOf, starAt, within } from "./star-map";
import type { Camera, Size, Spot, Star } from "./star-map";

// Named before the rest when the names do not all fit.
const FIRST_NAMES = new Set(["Terra", "Luthien", "New Avalon", "Sian", "Tharkad", "Atreus", "Taurus", "Canopus IV", "Alpheratz", "Circinus", "Rasalhague", "Solaris", "Strana Mechty", "Tortuga Prime"]);
const STEP = 60;
const TAP = 6;

const pathOf = (stars: readonly Star[]): string => stars.flatMap(({ at }) => (at === undefined ? [] : [`M${String(at[0])} ${String(-at[1])}h.01`])).join("");

/** The middle of the fingers on the map, and how far apart two of them are. */
function handOf(fingers: ReadonlyMap<number, Spot>): { middle: Spot; spread: number } | undefined {
  const [a, b] = [...fingers.values()];
  if (a === undefined) return undefined;
  return b === undefined ? { middle: a, spread: 1 } : { middle: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, spread: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
}

interface Props {
  readonly map: StarMapData;
  /** Every star that may show. */
  readonly stars: readonly Star[];
  readonly chart: number;
  /** What a search or a filter found; the other stars go dim. */
  readonly found?: ReadonlySet<string>;
  readonly picked?: Star;
  readonly onPick: (star: Star) => void;
}

export default function StarMap({ map, stars, chart, found, picked, onPick }: Props) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const fingers = useRef(new Map<number, Spot>());
  const travelled = useRef(0);
  const [size, setSize] = useState<Size>({ width: 640, height: 480 });
  const [moved, setMoved] = useState<Camera>();
  const [seen, setSeen] = useState<string>();
  const [under, setUnder] = useState<string>();
  const camera = held(moved ?? cameraOver(INNER_SPHERE, size), size);
  const { scale } = camera;

  // A star picked in the list comes into the picture.
  if (picked?.id !== seen) {
    setSeen(picked?.id);
    if (picked?.at !== undefined) setMoved(lookAt(camera, size, picked.at));
  }

  useEffect(() => {
    const element = svg.current;
    if (element === null || typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(() => {
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) setSize({ width, height });
    });
    watch.observe(element);
    return () => {
      watch.disconnect();
    };
  }, []);

  // React's own wheel listener cannot hold the page still. At the end of the zoom the page scrolls again, so nobody gets stuck on the map.
  useEffect(() => {
    const element = svg.current;
    if (element === null) return undefined;
    const turn = (event: WheelEvent) => {
      const box = element.getBoundingClientRect();
      const spot = { x: event.clientX - box.left, y: event.clientY - box.top };
      const next = moveCamera({ x: camera.x, y: camera.y, scale: camera.scale }, size, spot, spot, Math.exp(-within(event.deltaY, -120, 120) / 400));
      if (next.scale === camera.scale) return;
      event.preventDefault();
      setMoved(next);
    };
    element.addEventListener("wheel", turn, { passive: false });
    return () => {
      element.removeEventListener("wheel", turn);
    };
  }, [camera.x, camera.y, camera.scale, size]);

  const layers = useMemo(() => {
    const plain = new Map<string, { realm: Realm; dim: boolean; stars: Star[] }>();
    for (const star of stars) {
      const realm = realmOf(map, star, chart);
      const dim = found !== undefined && !found.has(star.id);
      const key = `${realm}${dim ? "-dim" : ""}`;
      const layer = plain.get(key) ?? { realm, dim, stars: [] };
      layer.stars.push(star);
      plain.set(key, layer);
    }
    const bright = stars.filter((star) => found === undefined || found.has(star.id));
    return {
      dots: [...plain].map(([key, layer]) => ({ key, realm: layer.realm, dim: layer.dim, path: pathOf(layer.stars) })),
      rings: pathOf(bright.filter(({ fan }) => fan?.kind === "official")),
      squares: pathOf(bright.filter(({ fan }) => fan !== undefined && fan.kind !== "official")),
    };
  }, [map, stars, chart, found]);

  const names = useMemo(() => {
    const view = { x: camera.x, y: camera.y, scale };
    const few = found !== undefined && found.size <= 60;
    const rank = (star: Star): number => {
      if (star.id === picked?.id) return 0;
      if (star.id === under) return 1;
      if (found !== undefined && !found.has(star.id)) return Infinity;
      if (few) return 2;
      if (star.name === "Terra") return 2.5;
      if (FIRST_NAMES.has(star.name) && star.fan?.kind !== "invented") return 3;
      if (star.fan !== undefined && star.fan.kind !== "official") return scale > 1.5 ? 4 : Infinity;
      if (star.fan !== undefined) return scale > 1.5 ? 5 : Infinity;
      return scale > 3 ? 6 : Infinity;
    };
    const placed: { left: number; right: number; y: number }[] = [];
    return stars
      .flatMap((star) => {
        if (star.at === undefined) return [];
        const { x, y } = onPicture(view, size, star.at);
        const order = x < 0 || y < 8 || x > size.width || y > size.height ? Infinity : rank(star);
        return order === Infinity ? [] : [{ star, x, y, order }];
      })
      .sort((a, b) => a.order - b.order)
      .filter(({ star, x, y, order }) => {
        const wide = star.name.length * 7 + 12;
        const left = x + wide > size.width ? x - wide : x;
        const free = order === 0 || !placed.some((one) => Math.abs(one.y - y) < 15 && left < one.right && left + wide > one.left);
        if (free) placed.push({ left, right: left + wide, y });
        return free;
      })
      .map((one) => ({ ...one, end: one.x + one.star.name.length * 7 + 12 > size.width }));
  }, [stars, found, picked, under, camera.x, camera.y, scale, size]);

  const spotOf = (event: PointerEvent<SVGSVGElement>): Spot => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const nearest = (spot: Spot, reach: number): Star | undefined => (found === undefined ? undefined : starAt(stars.filter((star) => found.has(star.id)), camera, size, spot, reach)) ?? starAt(stars, camera, size, spot, reach);

  const press = (event: PointerEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    if (fingers.current.size === 0) travelled.current = 0;
    fingers.current.set(event.pointerId, spotOf(event));
    // A second finger makes it a pinch, never a tap.
    if (fingers.current.size > 1) travelled.current = TAP;
  };
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const spot = spotOf(event);
    const before = handOf(fingers.current);
    if (before === undefined) {
      if (event.pointerType === "mouse") setUnder(nearest(spot, 12)?.id);
      return;
    }
    const last = fingers.current.get(event.pointerId);
    if (last === undefined) return;
    fingers.current.set(event.pointerId, spot);
    travelled.current += Math.hypot(spot.x - last.x, spot.y - last.y);
    if (travelled.current < TAP) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const after = handOf(fingers.current) ?? before;
    setMoved((now) => moveCamera(now ?? camera, size, before.middle, after.middle, after.spread / before.spread));
  };
  const lift = (event: PointerEvent<SVGSVGElement>) => {
    if (!fingers.current.delete(event.pointerId) || event.type !== "pointerup" || travelled.current >= TAP) return;
    const star = nearest(spotOf(event), event.pointerType === "mouse" ? 14 : 24);
    if (star !== undefined) onPick(star);
  };

  const middle = { x: size.width / 2, y: size.height / 2 };
  const zoom = (grow: number) => {
    setMoved(moveCamera(camera, size, middle, middle, grow));
  };
  const steer = (event: KeyboardEvent) => {
    const [dx, dy] = { ArrowLeft: [STEP, 0], ArrowRight: [-STEP, 0], ArrowUp: [0, STEP], ArrowDown: [0, -STEP] }[event.key] ?? [0, 0];
    if (dx !== 0 || dy !== 0) setMoved(moveCamera(camera, size, middle, { x: middle.x + (dx ?? 0), y: middle.y + (dy ?? 0) }));
    else if (event.key === "+" || event.key === "=") zoom(1.5);
    else if (event.key === "-") zoom(1 / 1.5);
    else return;
    event.preventDefault();
  };

  const wide = (pixels: number): number => pixels / scale;
  const dot = within(1.5 + scale * 0.9, 2.2, 7);
  const spot = picked?.at === undefined ? undefined : onPicture(camera, size, picked.at);
  const settings = new Set(stars.map(({ fan }) => fan?.setting));
  const used = (Object.keys(REALMS) as Realm[]).filter((realm) => layers.dots.some((layer) => layer.realm === realm));

  return (
    <div className="ft-map">
      <svg
        ref={svg}
        className="ft-map__sky"
        role="group"
        aria-label="Star map"
        aria-describedby={`${id}how`}
        tabIndex={0}
        onKeyDown={steer}
        onPointerDown={press}
        onPointerMove={move}
        onPointerUp={lift}
        onPointerCancel={lift}
        onPointerLeave={(event) => {
          setUnder(undefined);
          // A press that left the map before it became a drag has ended somewhere else.
          if (travelled.current < TAP) fingers.current.delete(event.pointerId);
        }}
      >
        <g transform={`translate(${String(middle.x)} ${String(middle.y)}) scale(${String(scale)}) translate(${String(-camera.x)} ${String(camera.y)})`}>
          {map.areas
            .filter(([name]) => settings.has(name))
            .map(([name, x, y, radius]) => (
              <circle key={name} className="ft-map__area" cx={x} cy={-y} r={radius} strokeWidth={wide(1.5)} strokeDasharray={`${String(wide(6))} ${String(wide(5))}`} />
            ))}
          <path className="ft-map__ring" d={layers.rings} strokeWidth={wide(dot + 7)} />
          <path className="ft-map__gap" d={layers.rings} strokeWidth={wide(dot + 4)} />
          {layers.dots.map(({ key, realm, dim, path }) => (
            <path key={key} className={`ft-map__dots ft-map__dots--${realm}${dim ? " ft-map__dots--dim" : ""}`} d={path} strokeWidth={wide(dot)} />
          ))}
          <path className="ft-map__square" d={layers.squares} strokeWidth={wide(dot + 3)} />
        </g>
        {spot !== undefined && <circle className="ft-map__picked" cx={spot.x} cy={spot.y} r={dot + 7} />}
        <g aria-hidden="true">
          {names.map(({ star, x, y, end }) => (
            <text key={star.id} className={star.fan === undefined ? "ft-map__name" : "ft-map__name ft-map__name--fan"} x={end ? x - dot - 4 : x + dot + 4} y={y + 4} textAnchor={end ? "end" : "start"}>
              {star.name}
            </text>
          ))}
        </g>
      </svg>
      <div className="ft-map__zoom">
        <button type="button" className="sr-button" aria-label="Zoom in" onClick={() => { zoom(1.6); }}>
          +
        </button>
        <button type="button" className="sr-button" aria-label="Zoom out" onClick={() => { zoom(1 / 1.6); }}>
          &minus;
        </button>
      </div>
      <div className="ft-map__buttons">
        <button type="button" className="sr-button" onClick={() => { setMoved(cameraOver(INNER_SPHERE, size)); }}>
          Inner Sphere
        </button>
        <button type="button" className="sr-button" onClick={() => { setMoved(cameraOver(HOMEWORLDS, size)); }}>
          Clan homeworlds
        </button>
      </div>
      <details className="sr-about ft-map__key">
        <summary>Key to the map</summary>
        <p id={`${id}how`}>Drag to move, turn the wheel or pinch to zoom, and pick a star. With the keyboard: the arrows, plus and minus.</p>
        <ul>
          <li>
            <span className="ft-map__mark ft-map__mark--ring" aria-hidden="true" />
            Has something made by fans
          </li>
          <li>
            <span className="ft-map__mark ft-map__mark--square" aria-hidden="true" />
            Made up by a fan. The place is our guess
          </li>
          {used.map((realm) => (
            <li key={realm}>
              <span className={`ft-map__mark ft-map__mark--${realm}`} aria-hidden="true" />
              {REALMS[realm]}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}

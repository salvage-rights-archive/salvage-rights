// The P1 spike: a greybox contact bed, not a game. One flat yard, one box 'Mech sized from the T-3 Tyro, one weapon,
// and a HUD that reads the same PlayUnit the table tracker writes. Its job is to answer whether the rules package can
// drive a first-person view on a phone inside this build; the answer is the frame time and the chunk size, not the
// looks. Delete the route and the three dependencies if the gate fails.
//
// The scene is deliberately ugly: boxes, one light, no textures. Every number on the HUD is a number the sheet
// prints, and every shot goes through `fireBurst`, which is `resolveAttack` with a burst count.
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import * as THREE from "three";
import {
  aimAssistDegrees,
  coneRadiusM,
  dispersionMrad,
  fireBurst,
  weaponName,
} from "../contact/aim";
import {
  playUnitFor,
  spendBattery,
  withArcDefence,
  withCounters,
  type PlayUnit,
} from "../data/counters";
import { applyCritical } from "../rules/critical";
import { sampleUnitById } from "../rules/data";
import type { Hex } from "../rules/hex";
import { presentArc } from "../rules/los";
import type { Arc, UnitDesign } from "../rules/types";
import { tkfHref } from "./routes";

const WEAPON_ID = "light-laser";
const GUNNERY = 4;
const MECH_AT = new THREE.Vector3(0, 0, -14);
const EYE_HEIGHT = 1.7;
const WALK_SPEED = 3.6;
const YARD = 28;
const COOLDOWN_MS = 350;
const HEADINGS = [
  "East",
  "North-east",
  "North-west",
  "West",
  "South-west",
  "South-east",
] as const;

/** The yard is not a hex map, so the arc is asked for in the same pixel space `hexToPixel` uses. */
const worldToHex = (position: THREE.Vector3): Hex => ({
  col: Math.round(position.x / (Math.sqrt(3) * 0.5)),
  row: Math.round(position.z / 1.5),
});

/**
 * Input is one small object with methods rather than two loose refs, because a first-person rig has to be able to
 * reset what it has consumed every frame without the page and the scene fighting over the same field.
 */
class Input {
  readonly keys = new Set<string>();
  private moveX = 0;
  private moveY = 0;
  private lookX = 0;
  private lookY = 0;

  press(key: string): void {
    this.keys.add(key);
  }

  release(key: string): void {
    this.keys.delete(key);
  }

  setMove(x: number, y: number): void {
    this.moveX = x;
    this.moveY = y;
  }

  clearMove(): void {
    this.moveX = 0;
    this.moveY = 0;
  }

  addLook(dx: number, dy: number): void {
    this.lookX += dx;
    this.lookY += dy;
  }

  takeLook(): { readonly x: number; readonly y: number } {
    const taken = { x: this.lookX, y: this.lookY };
    this.lookX = 0;
    this.lookY = 0;
    return taken;
  }

  axes(): { readonly forward: number; readonly strafe: number } {
    const held = (key: string): number => (this.keys.has(key) ? 1 : 0);
    return {
      forward: held("w") - held("s") + held("arrowup") - held("arrowdown"),
      strafe: held("d") - held("a") + held("arrowright") - held("arrowleft"),
    };
  }

  stick(): { readonly x: number; readonly y: number } {
    return { x: this.moveX, y: this.moveY };
  }
}

function Rig({
  target,
  heading,
  input,
  onShot,
  onMiss,
  fireRef,
}: {
  readonly target: RefObject<THREE.Group | null>;
  readonly heading: RefObject<number>;
  readonly input: Input;
  readonly onShot: (distanceM: number, arc: Arc) => void;
  readonly onMiss: () => void;
  readonly fireRef: RefObject<(() => void) | null>;
}): ReactNode {
  const { camera, gl } = useThree();
  const yaw = useRef(0);
  const pitch = useRef(0);
  const lastShot = useRef(0);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const step = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const canvas = gl.domElement;
    const onKeyDown = (event: KeyboardEvent) => {
      input.press(event.key.toLowerCase());
    };
    const onKeyUp = (event: KeyboardEvent) => {
      input.release(event.key.toLowerCase());
    };
    const onMove = (event: MouseEvent) => {
      if (document.pointerLockElement !== canvas) return;
      yaw.current -= event.movementX * 0.0022;
      pitch.current = Math.max(
        -1.2,
        Math.min(1.2, pitch.current - event.movementY * 0.0022),
      );
    };
    const onClick = () => {
      if (document.pointerLockElement !== canvas) {
        void canvas.requestPointerLock();
      }
    };
    canvas.addEventListener("click", onClick);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("mousemove", onMove);
    return () => {
      canvas.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mousemove", onMove);
    };
  }, [gl, input]);

  useEffect(() => {
    fireRef.current = () => {
      const now = Date.now();
      if (now - lastShot.current < COOLDOWN_MS) return;
      lastShot.current = now;
      const body = target.current;
      if (body === null) return;
      const ray = new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(0, 0), camera);
      const found = ray.intersectObject(body, true)[0];
      if (found === undefined) {
        onMiss();
        return;
      }
      onShot(
        found.distance,
        presentArc(
          heading.current,
          worldToHex(MECH_AT),
          worldToHex(camera.position),
        ),
      );
    };
  }, [camera, fireRef, heading, onMiss, onShot, target]);

  useFrame((_, delta) => {
    const look = input.takeLook();
    yaw.current -= look.x;
    pitch.current = Math.max(-1.2, Math.min(1.2, pitch.current - look.y));

    const { forward, strafe } = input.axes();
    const stick = input.stick();
    const stride = Math.min(delta, 0.05) * WALK_SPEED;
    const cos = Math.cos(yaw.current);
    const sin = Math.sin(yaw.current);
    step.set(
      (-sin * forward + cos * strafe + stick.x) * stride,
      0,
      (-cos * forward - sin * strafe + stick.y) * stride,
    );
    const nextX = Math.max(-YARD, Math.min(YARD, camera.position.x + step.x));
    const nextZ = Math.max(-YARD, Math.min(YARD, camera.position.z + step.z));
    camera.position.set(nextX, EYE_HEIGHT, nextZ);

    euler.set(pitch.current, yaw.current, 0);
    camera.quaternion.setFromEuler(euler);
  });

  return null;
}

function Mech({
  target,
}: {
  readonly target: RefObject<THREE.Group | null>;
}): ReactNode {
  return (
    <group ref={target} position={MECH_AT}>
      <mesh position={[0, 4.5, 0]}>
        <boxGeometry args={[4, 4.4, 3]} />
        <meshStandardMaterial color="#6f7f86" />
      </mesh>
      <mesh position={[-1.6, 6.8, 0]}>
        <boxGeometry args={[1.2, 1.4, 1.6]} />
        <meshStandardMaterial color="#8c9aa0" />
      </mesh>
      <mesh position={[1.6, 6.8, 0]}>
        <boxGeometry args={[1.2, 1.4, 1.6]} />
        <meshStandardMaterial color="#8c9aa0" />
      </mesh>
      <mesh position={[0, 1.9, 0]}>
        <boxGeometry args={[1.6, 2.2, 1.4]} />
        <meshStandardMaterial color="#616e74" />
      </mesh>
      <mesh position={[-1.1, 1.4, 0]}>
        <boxGeometry args={[1.1, 2.8, 1.2]} />
        <meshStandardMaterial color="#5d6a70" />
      </mesh>
      <mesh position={[1.1, 1.4, 0]}>
        <boxGeometry args={[1.1, 2.8, 1.2]} />
        <meshStandardMaterial color="#5d6a70" />
      </mesh>
      <mesh position={[0, 7.6, 0.6]} rotation={[0.4, 0, 0]}>
        <boxGeometry args={[0.35, 0.35, 3]} />
        <meshStandardMaterial color="#b9c4c8" />
      </mesh>
    </group>
  );
}

export default function ContactSpikePage(): ReactNode {
  const design = useMemo(() => sampleUnitById("t3-tyro"), []);
  const [track, setTrack] = useState<PlayUnit | undefined>(() =>
    design === undefined ? undefined : playUnitFor(design),
  );
  const [heading, setHeading] = useState(0);
  const [status, setStatus] = useState(
    "Range hot. Hit the machine; the arc is worked out from where you stand.",
  );
  const [shots, setShots] = useState(0);
  const [hits, setHits] = useState(0);

  const target = useRef<THREE.Group | null>(null);
  const fireRef = useRef<(() => void) | null>(null);
  const headingRef = useRef(0);
  const input = useMemo(() => new Input(), []);

  useEffect(() => {
    headingRef.current = heading;
  }, [heading]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Control") {
        event.preventDefault();
        fireRef.current?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      input.clearMove();
    };
  }, [input]);

  if (design === undefined || track === undefined) {
    return (
      <div className="sr-page tkf">
        <h1>Contact (spike)</h1>
        <p className="tkf-problem">
          The sample T-3 Tyro is missing from the catalogue.
        </p>
      </div>
    );
  }

  const shoot = (distanceM: number, arc: Arc) => {
    if (track.counters.battery <= 0) {
      setStatus("Capacitors empty. Reset the sheet to charge the banks.");
      return;
    }
    const distanceKm = Math.max(0.001, distanceM / 1000);
    const shot = fireBurst({
      weaponId: WEAPON_ID,
      attackerGunnery: GUNNERY,
      distanceKm,
      environment: "ground",
      target: { ...design, defence: track.defence } satisfies UnitDesign,
      facing: arc,
    });
    setShots((count) => count + 1);
    const result = shot.result;
    if (result === undefined) {
      setStatus("No shot: the arc or the mount is missing.");
      return;
    }
    setTrack((current) => {
      if (current === undefined) return current;
      let next = withCounters(
        current,
        spendBattery(current.counters, WEAPON_ID),
      );
      if (result.hit) next = withArcDefence(next, arc, result.defenceAfter);
      if (result.critical !== undefined) {
        next = applyCritical(next, design, result.critical, WEAPON_ID);
      }
      if (result.destroyed) {
        next = {
          ...next,
          morale: "broken",
          criticals: { ...next.criticals, destroyed: true },
        };
      }
      return next;
    });
    if (!result.hit) {
      setStatus(
        `Miss at ${String(Math.round(distanceM))} m (${String(result.roll.total)} against ${String(result.targetNumber)}) — ${arc}.`,
      );
      return;
    }
    setHits((count) => count + 1);
    setStatus(
      result.penetrated
        ? `Penetrated the ${arc} for ${String(result.damage)}${result.destroyed ? " and destroyed it" : ""}${result.critical === undefined ? "" : `, ${result.critical} critical`}.`
        : `Hit the ${arc}; WR ${String(result.effectiveRating ?? 0)} against DR ${String(result.defenceBefore.rating)} — one point of armour stripped.`,
    );
  };

  const onTouch = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < rect.width / 2) {
      input.setMove(
        ((x - rect.width * 0.25) / (rect.width * 0.25)) * 1.4,
        ((y - rect.height * 0.6) / (rect.height * 0.4)) * 1.4,
      );
      return;
    }
    input.addLook(event.movementX * 0.0022, event.movementY * 0.0022);
  };

  const battery = track.counters.battery;
  const knifeCone = coneRadiusM(
    dispersionMrad(WEAPON_ID, 0.014, "ground"),
    14,
  );

  return (
    <div className="sr-page tkf">
      <h1>Contact (spike)</h1>
      <p className="tkf-lead">
        A greybox proof of the stack, not a game. One yard, one box &lsquo;Mech
        built from the T-3 Tyro, one light laser. Every shot runs the table&apos;s
        own resolver, so the armour you strip here is the armour on the sheet.
      </p>

      <div className="tkf-contact">
        <Canvas
          className="tkf-contact__stage"
          camera={{
            fov: 75,
            near: 0.1,
            far: 200,
            position: [0, EYE_HEIGHT, 6],
          }}
          dpr={[1, 1.5]}
          gl={{ antialias: false, powerPreference: "high-performance" }}
        >
          <color attach="background" args={["#0b1110"]} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[8, 14, 6]} intensity={1.6} />
          <gridHelper args={[60, 30, "#3a524b", "#22322d"]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[60, 60]} />
            <meshStandardMaterial color="#2d3b32" />
          </mesh>
          {[
            [-6, 1, -8],
            [7, 1.2, -10],
            [-10, 0.8, -3],
            [4, 0.7, -4],
          ].map(([x, y, z]) => (
            <mesh
              key={`${String(x)}-${String(z)}`}
              position={[x ?? 0, y ?? 1, z ?? 0]}
            >
              <boxGeometry args={[2, 2, 2]} />
              <meshStandardMaterial color="#3f4a43" />
            </mesh>
          ))}
          <Mech target={target} />
          <Rig
            target={target}
            heading={headingRef}
            input={input}
            onShot={shoot}
            onMiss={() => {
              setShots((count) => count + 1);
              setStatus("Miss — nothing in the cone.");
            }}
            fireRef={fireRef}
          />
        </Canvas>

        <div className="tkf-contact__reticle" aria-hidden="true" />

        <div
          className="tkf-contact__touch"
          onPointerDown={(event) => {
            if (event.pointerType === "mouse") {
              const canvas = event.currentTarget.parentElement?.querySelector("canvas");
              if (
                canvas instanceof HTMLCanvasElement &&
                document.pointerLockElement !== canvas
              ) {
                void canvas.requestPointerLock();
              }
              return;
            }
            event.currentTarget.setPointerCapture(event.pointerId);
            onTouch(event);
          }}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") onTouch(event);
          }}
          onPointerUp={(event) => {
            if (event.pointerType === "mouse") return;
            input.clearMove();
          }}
          aria-hidden="true"
        />

        <div className="tkf-contact__hud">
          <div className="tkf-contact__block">
            <h2>{weaponName(WEAPON_ID)}</h2>
            <p>
              Battery {String(battery)} banks · Gunnery {String(GUNNERY)} ·{" "}
              {String(shots)} shots, {String(hits)} hits
            </p>
            <p className="tkf-hint">
              {dispersionMrad(WEAPON_ID, 0.014, "ground").toFixed(1)} mrad at
              knife · {knifeCone.toFixed(2)} m cone at 14 m · aim assist{" "}
              {aimAssistDegrees(14, "standard").toFixed(1)}° on a phone
            </p>
          </div>
          <div className="tkf-contact__block">
            <label className="tkf-field tkf-field--narrow">
              <span>Their heading</span>
              <select
                value={heading}
                onChange={(event) => {
                  setHeading(Number(event.target.value));
                }}
              >
                {HEADINGS.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <ul className="tkf-contact__arcs">
              {Object.entries(track.defence).map(([arc, defence]) => (
                <li key={arc}>
                  <strong>{arc}</strong> DR {String(defence.rating)} · INT{" "}
                  {String(defence.integrity)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="tkf-contact__foot">
          <p role="status">{status}</p>
          <div className="tkf-contact__buttons">
            <button
              type="button"
              className="tkf-button"
              onPointerDown={() => {
                fireRef.current?.();
              }}
            >
              Fire
            </button>
            <button
              type="button"
              className="tkf-button tkf-button--quiet"
              onClick={() => {
                setTrack(playUnitFor(design));
                setShots(0);
                setHits(0);
                setStatus("Sheet reset. Armour full.");
              }}
            >
              Reset sheet
            </button>
          </div>
        </div>
      </div>

      <p className="tkf-hint">
        Desktop: click the yard to lock the mouse, WASD to walk, Ctrl to fire,
        Esc to release. Phone: drag the left half to move, the right half to
        look, and use Fire. The full layer is planned in the Contact design doc;
        this page is the spike it asks for.{" "}
        <a href={tkfHref("play")}>Back to the table tracker</a>.
      </p>
    </div>
  );
}

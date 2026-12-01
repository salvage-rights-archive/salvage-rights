// P4's first-person view: a cockpit interior, drawn in three.js, with the target ahead of the twisted nose. It is
// deliberately a greybox — struts, a dash, a horizon line and a target box — because the point of this phase is to
// prove the instruments can drive a first-person camera, not to model a 'Mech. Loaded lazily and only where WebGL
// exists, so the page keeps its SVG canopy on machines (and in tests) that have no context.
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

interface CanopyProps {
  /** Torso twist in degrees, ±60. */
  readonly twist: number;
  /** Bearing from the twisted nose to the target, degrees. */
  readonly bearing: number;
}

const YAW = Math.PI / 180;

const Frame = ({ twist, bearing }: CanopyProps) => {
  const torso = useRef<THREE.Group>(null);
  const target = useRef<THREE.Mesh>(null);

  useFrame(() => {
    // The hull is fixed and the torso swings within it: the camera follows the cockpit, the target does not move.
    if (torso.current !== null) {
      torso.current.rotation.y = THREE.MathUtils.lerp(
        torso.current.rotation.y,
        -twist * YAW,
        0.12,
      );
    }
    if (target.current !== null) {
      const angle = (bearing - twist) * YAW;
      target.current.position.set(Math.sin(angle) * 16, -0.2, -Math.cos(angle) * 16);
    }
  });

  return (
    <group>
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 8, 3]} intensity={1.2} />
      <hemisphereLight args={["#2b4b57", "#0a1410", 0.5]} />

      {/* The world: a ground plane and a horizon band, so the camera's twist is visible against something fixed. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#0a1410" roughness={1} />
      </mesh>
      <mesh position={[0, 6, -60]}>
        <planeGeometry args={[240, 30]} />
        <meshBasicMaterial color="#0b1a24" />
      </mesh>

      {/* The target sits in the world, not on the canopy: twisting turns the cockpit towards it or away. */}
      <mesh ref={target} position={[0, -0.2, -16]}>
        <boxGeometry args={[2.4, 3.6, 2.4]} />
        <meshStandardMaterial color="#c98a6a" roughness={0.85} />
      </mesh>

      <group ref={torso}>
        {/* Canopy frame: two A-pillars, a roof rail and the dash. */}
        <mesh position={[-1.05, 0.55, -0.9]} rotation={[0, 0, -0.16]}>
          <boxGeometry args={[0.14, 2.3, 0.16]} />
          <meshStandardMaterial color="#101a17" roughness={0.9} />
        </mesh>
        <mesh position={[1.05, 0.55, -0.9]} rotation={[0, 0, 0.16]}>
          <boxGeometry args={[0.14, 2.3, 0.16]} />
          <meshStandardMaterial color="#101a17" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.62, -0.95]}>
          <boxGeometry args={[2.3, 0.16, 0.16]} />
          <meshStandardMaterial color="#101a17" roughness={0.9} />
        </mesh>
        <mesh position={[0, -0.72, -0.85]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[2.6, 0.5, 0.9]} />
          <meshStandardMaterial color="#13201c" roughness={0.95} />
        </mesh>
        {/* Two MFD housings on the dash, matching the panels beside the viewport. */}
        <mesh position={[-0.72, -0.44, -1.05]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[0.7, 0.05, 0.4]} />
          <meshBasicMaterial color="#17342c" />
        </mesh>
        <mesh position={[0.72, -0.44, -1.05]} rotation={[0.42, 0, 0]}>
          <boxGeometry args={[0.7, 0.05, 0.4]} />
          <meshBasicMaterial color="#17342c" />
        </mesh>
      </group>
    </group>
  );
};

export default function CockpitCanopy({ twist, bearing }: CanopyProps) {
  return (
    <Canvas
      camera={{ position: [0, 0.35, 0.4], fov: 72, near: 0.1, far: 200 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: "low-power" }}
      style={{ height: "100%", width: "100%" }}
    >
      <color attach="background" args={["#070c12"]} />
      <Frame twist={twist} bearing={bearing} />
    </Canvas>
  );
}

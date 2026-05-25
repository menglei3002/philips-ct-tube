import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TechLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { SceneTitle, TechLabel, PhilipsBar } from "../components/TechOverlay";
import { SCENES, COLORS } from "../config";

// Spiral groove helix curve
function helixPoints(
  radius: number,
  height: number,
  turns: number,
  segments: number
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2 * turns;
    const y = (i / segments) * height - height / 2;
    pts.push(new THREE.Vector3(Math.cos(t) * radius, y, Math.sin(t) * radius));
  }
  return pts;
}

// Liquid metal particles flowing along helix
const LiquidMetalParticles: React.FC<{
  radius: number;
  height: number;
  turns: number;
  count: number;
  speed: number;
  color: string;
}> = ({ radius, height, turns, count, speed, color }) => {
  const frame = useCurrentFrame();

  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 2.0,
        metalness: 0.9,
        roughness: 0.1,
      }),
    [color]
  );

  const totalAngle = Math.PI * 2 * turns;

  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const tBase = (i / count) * totalAngle;
        const t = tBase + frame * speed;
        const frac = t / totalAngle;
        const y = (frac % 1) * height - height / 2;
        const angle = t % totalAngle;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        return (
          <mesh key={i} position={[x, y, z]} material={mat}>
            <sphereGeometry args={[0.015, 8, 8]} />
          </mesh>
        );
      })}
    </group>
  );
};

// LMB cutaway assembly
const LMBCutaway: React.FC = () => {
  const frame = useCurrentFrame();

  const shaftSpin = frame * 0.04;
  const materials = useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({
      color: "#aabbcc",
      metalness: 0.9,
      roughness: 0.25,
    });
    const bronze = new THREE.MeshStandardMaterial({
      color: "#cc9944",
      metalness: 0.85,
      roughness: 0.3,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: "#445566",
      metalness: 0.8,
      roughness: 0.4,
    });
    return { steel, bronze, dark };
  }, []);

  // Helix curves for spiral grooves
  const helix1 = useMemo(
    () => new THREE.CatmullRomCurve3(helixPoints(0.09, 1.2, 8, 200)),
    []
  );
  const helix2 = useMemo(
    () => new THREE.CatmullRomCurve3(helixPoints(0.09, 1.2, 8, 200)),
    []
  );

  return (
    <group>
      {/* Outer bearing housing — cutaway half-cylinder */}
      <mesh position={[0, 0, 0]} material={materials.dark}>
        <cylinderGeometry args={[0.2, 0.22, 1.5, 64, 1, false, 0, Math.PI]} />
      </mesh>
      {/* Outer race inner surface */}
      <mesh position={[0, 0, 0]} material={materials.steel}>
        <cylinderGeometry args={[0.12, 0.12, 1.4, 64]} />
      </mesh>
      {/* Bearing end caps */}
      <mesh position={[0, 0.7, 0]} material={materials.bronze}>
        <torusGeometry args={[0.15, 0.03, 16, 64]} />
      </mesh>
      <mesh position={[0, -0.7, 0]} material={materials.bronze}>
        <torusGeometry args={[0.15, 0.03, 16, 64]} />
      </mesh>

      {/* Inner shaft — rotating */}
      <group rotation={[0, shaftSpin, 0]}>
        <mesh position={[0, 0, 0]} material={materials.steel}>
          <cylinderGeometry args={[0.07, 0.07, 1.4, 64]} />
        </mesh>

        {/* Spiral grooves on shaft surface */}
        <mesh>
          <tubeGeometry args={[helix1, 200, 0.012, 8, false]} />
          <meshStandardMaterial
            color="#ff8844"
            emissive="#ff4400"
            emissiveIntensity={0.5}
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>
        <mesh>
          <tubeGeometry args={[helix2, 200, 0.012, 8, false]} />
          <meshStandardMaterial
            color="#ff8844"
            emissive="#ff4400"
            emissiveIntensity={0.5}
            metalness={0.3}
            roughness={0.4}
          />
        </mesh>

        {/* Liquid metal in grooves */}
        <LiquidMetalParticles
          radius={0.09}
          height={1.2}
          turns={8}
          count={40}
          speed={0.15}
          color="#FF6600"
        />
      </group>

      {/* Gap visualization — translucent layer between shaft and race */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.095, 0.095, 1.3, 64]} />
        <meshPhysicalMaterial
          color="#ffaa44"
          metalness={0.1}
          roughness={0.2}
          transparent
          opacity={0.18}
          emissive="#ff8800"
          emissiveIntensity={0.3}
        />
      </mesh>
    </group>
  );
};

export const Scene03_LMB: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[2];

  // Slow dolly camera
  const t = Math.min(frame / scene.durFrames, 1);
  const camZ = 3.5 - t * 2.0; // dolly in from 3.5 to 1.5
  const camY = 0.3 + Math.sin(frame * 0.003) * 0.2;

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <TechLighting />
        <CameraController
          position={[0.8, camY, camZ]}
          target={[0, 0, 0]}
        />
        <LMBCutaway />
      </ThreeCanvas>

      <SceneTitle
        title={scene.title}
        subtitle={scene.subtitle}
        delay={10}
        duration={scene.durFrames - 20}
      />

      {/* Engineering labels */}
      <TechLabel text="转子（轴）" x={42} y={45} delay={60} />
      <TechLabel text="定子（套）" x={60} y={30} delay={100} />
      <TechLabel text="螺旋沟槽" x={35} y={55} delay={180} />
      <TechLabel text="液态金属镓合金" x={65} y={62} delay={280} color={COLORS.warmOrange} />

      {/* Zero wear callout */}
      <div
        style={{
          position: "absolute",
          bottom: "18%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 350, [0, 40], [0, 0.9], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <div
          style={{
            color: COLORS.warmOrange,
            fontSize: 32,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 700,
            letterSpacing: "0.12em",
            textShadow: "0 4px 20px rgba(240,160,48,0.5)",
          }}
        >
          零接触 · 零摩擦 · 零磨损
        </div>
      </div>

      <PhilipsBar />
    </div>
  );
};

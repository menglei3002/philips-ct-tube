import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { TechLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { SceneTitle, TechLabel, PhilipsBar } from "../components/TechOverlay";
import { SCENES, COLORS } from "../config";

// Simplified bearing cross-section (LMB style)
const LMBMini: React.FC = () => {
  const frame = useCurrentFrame();
  const shaftSpin = frame * 0.03;

  const mat = useMemo(() => ({
    steel: new THREE.MeshStandardMaterial({ color: "#aabbcc", metalness: 0.9, roughness: 0.25 }),
    outer: new THREE.MeshStandardMaterial({ color: "#445566", metalness: 0.8, roughness: 0.4 }),
    lqMetal: new THREE.MeshStandardMaterial({
      color: "#ffaa44", emissive: "#ff8800", emissiveIntensity: 0.5,
      metalness: 0.2, roughness: 0.3, transparent: true, opacity: 0.6,
    }),
  }), []);

  return (
    <group>
      {/* Outer housing */}
      <mesh position={[0, 0, 0]} material={mat.outer}>
        <cylinderGeometry args={[0.18, 0.18, 1.2, 64, 1, false, 0, Math.PI]} />
      </mesh>
      {/* Inner shaft */}
      <group rotation={[0, shaftSpin, 0]}>
        <mesh position={[0, 0, 0]} material={mat.steel}>
          <cylinderGeometry args={[0.07, 0.07, 1.2, 64]} />
        </mesh>
      </group>
      {/* Liquid metal layer */}
      <mesh position={[0, 0, 0]} material={mat.lqMetal}>
        <cylinderGeometry args={[0.09, 0.09, 1.1, 64]} />
      </mesh>
      {/* Particles */}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + shaftSpin;
        const y = ((i * 0.7) % 1) * 1.0 - 0.5;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.09, y, Math.sin(a) * 0.09]}>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color="#ffaa00" emissive="#ff6600" emissiveIntensity={2.0} />
          </mesh>
        );
      })}
    </group>
  );
};

// Airglide bearing cross-section
const AirglideMini: React.FC = () => {
  const frame = useCurrentFrame();
  const shaftSpin = frame * 0.04;

  const mat = useMemo(() => ({
    steel: new THREE.MeshStandardMaterial({ color: "#ccddff", metalness: 0.9, roughness: 0.2 }),
    outer: new THREE.MeshStandardMaterial({ color: "#334455", metalness: 0.8, roughness: 0.35 }),
    gas: new THREE.MeshPhysicalMaterial({
      color: "#44aaff", emissive: "#2288dd", emissiveIntensity: 0.4,
      metalness: 0.05, roughness: 0.1, transparent: true, opacity: 0.25,
    }),
  }), []);

  return (
    <group>
      {/* Outer housing */}
      <mesh position={[0, 0, 0]} material={mat.outer}>
        <cylinderGeometry args={[0.18, 0.18, 1.2, 64, 1, false, 0, Math.PI]} />
      </mesh>
      {/* Inner shaft */}
      <group rotation={[0, shaftSpin, 0]}>
        <mesh position={[0, 0, 0]} material={mat.steel}>
          <cylinderGeometry args={[0.07, 0.07, 1.2, 64]} />
        </mesh>
      </group>
      {/* Gas cushion layers */}
      <mesh position={[0, -0.1, 0]} material={mat.gas}>
        <cylinderGeometry args={[0.092, 0.092, 0.35, 64]} />
      </mesh>
      <mesh position={[0, 0.1, 0]} material={mat.gas}>
        <cylinderGeometry args={[0.092, 0.092, 0.35, 64]} />
      </mesh>
      {/* Airflow arrows — small cones */}
      {[-0.2, 0, 0.2].map((y, i) => (
        <mesh key={i} position={[0.12, y, 0]} rotation={[0, 0, Math.PI / 2]}>
          <coneGeometry args={[0.02, 0.06, 8]} />
          <meshStandardMaterial color="#88ccff" emissive="#44aaff" emissiveIntensity={0.8} />
        </mesh>
      ))}
    </group>
  );
};

export const Scene04_iMRC: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[3];

  // Split screen slide-in
  const leftSlide = interpolate(frame, [0, 30], [-1.5, -0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rightSlide = interpolate(frame, [15, 45], [1.5, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <TechLighting />
        <CameraController position={[0, 0.2, 3.8]} target={[0, 0, 0]} />
        {/* LMB side */}
        <group position={[leftSlide, 0, 0]}>
          <LMBMini />
        </group>
        {/* Airglide side */}
        <group position={[rightSlide, 0, 0]}>
          <AirglideMini />
        </group>
      </ThreeCanvas>

      <SceneTitle
        title={scene.title}
        subtitle={scene.subtitle}
        delay={10}
        duration={scene.durFrames - 20}
      />

      {/* Side labels */}
      <TechLabel text="LMB 液态金属" x={25} y={75} delay={60} color={COLORS.warmOrange} />
      <TechLabel text="Airglide 气垫" x={75} y={75} delay={80} color={COLORS.accent} />

      {/* Upgrade arrow */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          opacity: interpolate(frame - 100, [0, 30], [0, 0.9], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <div
          style={{
            color: COLORS.accent,
            fontSize: 28,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 700,
            textShadow: "0 0 20px rgba(0,163,224,0.6)",
          }}
        >
          →
        </div>
        <div
          style={{
            color: COLORS.accent,
            fontSize: 14,
            fontFamily: "Microsoft YaHei, sans-serif",
            marginTop: 4,
          }}
        >
          双膜润滑升级
        </div>
      </div>

      {/* Dual-mode callout */}
      <div
        style={{
          position: "absolute",
          bottom: "15%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 200, [0, 40], [0, 0.9], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        <div
          style={{
            color: COLORS.textPrimary,
            fontSize: 24,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 600,
            textShadow: "0 2px 12px rgba(0,0,0,0.8)",
            textAlign: "center",
          }}
        >
          液态金属主承载 + 气膜二次悬浮
        </div>
        <div
          style={{
            color: COLORS.textSecondary,
            fontSize: 16,
            fontFamily: "Microsoft YaHei, sans-serif",
            textAlign: "center",
            marginTop: 4,
          }}
        >
          微米级旋转精度 · 靶盘径向跳动最小化
        </div>
      </div>

      <PhilipsBar />
    </div>
  );
};

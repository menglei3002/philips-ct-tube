import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CTTubeParts } from "../components/CTTube";
import { TechLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { SceneTitle, PhilipsBar } from "../components/TechOverlay";
import { GaugeWidget } from "../components/GaugeWidget";
import { SCENES, COLORS } from "../config";

// Sensor indicator dots on the 3D tube
const SensorDots: React.FC<{ frame: number }> = ({ frame }) => {
  const pulseMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#00A3E0",
        emissive: "#00A3E0",
        emissiveIntensity: 2.5,
      }),
    []
  );

  const sensors = [
    { pos: [0.25, 0.8, 0.35] as [number, number, number], phase: 0 },
    { pos: [-0.3, 0.1, -0.3] as [number, number, number], phase: 40 },
    { pos: [0.35, -0.6, 0.2] as [number, number, number], phase: 80 },
    { pos: [-0.2, -0.3, 0.4] as [number, number, number], phase: 120 },
  ];

  return (
    <group>
      {sensors.map((s, i) => {
        const pulse = Math.sin((frame + s.phase) * 0.06) * 0.5 + 0.5;
        const scale = 0.8 + pulse * 0.6;
        return (
          <mesh key={i} position={s.pos} scale={scale} material={pulseMat}>
            <sphereGeometry args={[0.04, 16, 16]} />
          </mesh>
        );
      })}
    </group>
  );
};

// Wireframe grid background
const GridFloor: React.FC = () => {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]}>
      <planeGeometry args={[8, 8, 20, 20]} />
      <meshBasicMaterial color="#224466" wireframe transparent opacity={0.3} />
    </mesh>
  );
};

export const Scene06_Maintain: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[5];

  const camY = 0.5 + Math.sin(frame * 0.004) * 0.3;
  const camZ = 2.6 + Math.cos(frame * 0.003) * 0.3;

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <TechLighting />
        <CameraController
          position={[0.5, camY, camZ]}
          target={[0, 0, 0]}
        />
        <GridFloor />
        <CTTubeParts rotation={[0, frame * 0.006, 0]} bearingSpin />
        <SensorDots frame={frame} />
      </ThreeCanvas>

      <SceneTitle
        title={scene.title}
        subtitle={scene.subtitle}
        delay={10}
        duration={scene.durFrames - 20}
      />

      {/* 4 Gauge widgets */}
      <GaugeWidget
        label="管电流漂移"
        value={28}
        unit="%"
        delay={30}
        x={15}
        y={60}
      />
      <GaugeWidget
        label="打火频率"
        value={15}
        unit="/周"
        delay={60}
        x={38}
        y={60}
      />
      <GaugeWidget
        label="油温趋势"
        value={72}
        unit="°C"
        delay={90}
        x={62}
        y={60}
        alert
      />
      <GaugeWidget
        label="旋转噪音频谱"
        value={45}
        unit="dB"
        delay={120}
        x={85}
        y={60}
      />

      {/* Warning text */}
      <div
        style={{
          position: "absolute",
          bottom: "8%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 300, [0, 40], [0, 0.85], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          color: COLORS.warning,
          fontSize: 18,
          fontFamily: "Microsoft YaHei, sans-serif",
          fontWeight: 600,
          pointerEvents: "none",
          zIndex: 10,
          textShadow: "0 2px 10px rgba(245,158,11,0.5)",
        }}
      >
        ⚠ 提前3个月预警 — 来得及做预算，来得及约装机
      </div>

      <PhilipsBar />
    </div>
  );
};

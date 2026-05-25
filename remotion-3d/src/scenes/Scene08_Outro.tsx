import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CTTubeParts } from "../components/CTTube";
import { ParticleField } from "../components/ParticleField";
import { StudioLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { PhilipsBar } from "../components/TechOverlay";
import { SCENES, COLORS } from "../config";

export const Scene08_Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[7];

  // Reassemble: explode goes from 1→0 (reverse of Scene 2)
  const explode = interpolate(frame, [20, 200], [0.8, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Camera pulls back
  const camZ = interpolate(frame, [20, 600], [1.8, 3.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Fade out at end
  const fadeOut = interpolate(frame, [scene.durFrames - 100, scene.durFrames - 10], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <StudioLighting />
        <CameraController
          position={[0.2, 0.3, camZ]}
          target={[0, 0, 0]}
        />
        <CTTubeParts
          explode={explode}
          rotation={[0, frame * 0.006, 0]}
          anodeGlow={interpolate(frame, [20, 200], [0.3, 0.1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
        <ParticleField count={100} spread={4} speed={0.15} color="#005CAB" />
      </ThreeCanvas>

      {/* Scene title */}
      <div
        style={{
          position: "absolute",
          top: "12%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame, [0, 30], [0, 1], {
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
            fontSize: 42,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 700,
            letterSpacing: "0.1em",
            textShadow: "0 4px 20px rgba(0,0,0,0.7)",
            textAlign: "center",
          }}
        >
          {scene.title}
        </div>
        <div
          style={{
            color: COLORS.textSecondary,
            fontSize: 22,
            fontFamily: "Microsoft YaHei, sans-serif",
            marginTop: 8,
            textAlign: "center",
            textShadow: "0 2px 10px rgba(0,0,0,0.6)",
          }}
        >
          {scene.subtitle}
        </div>
      </div>

      {/* Key message */}
      <div
        style={{
          position: "absolute",
          top: "38%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 150, [0, 40], [0, 0.85], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
          zIndex: 10,
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: COLORS.accent,
            fontSize: 20,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 600,
            lineHeight: 1.8,
            textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}
        >
          从突然报废 → 渐进可监测
        </div>
        <div
          style={{
            color: COLORS.accent,
            fontSize: 20,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 600,
            lineHeight: 1.8,
            textShadow: "0 2px 10px rgba(0,0,0,0.8)",
          }}
        >
          从定期更换 → 按需预警
        </div>
      </div>

      {/* Philips branding */}
      <div
        style={{
          position: "absolute",
          bottom: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 400, [0, 60], [0, 0.9], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
          zIndex: 10,
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: COLORS.textPrimary,
            fontSize: 32,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 700,
            letterSpacing: "0.15em",
            textShadow: "0 4px 20px rgba(0,0,0,0.8)",
          }}
        >
          PHILIPS
        </div>
        <div
          style={{
            color: COLORS.textSecondary,
            fontSize: 16,
            fontFamily: "Microsoft YaHei, sans-serif",
            marginTop: 4,
            letterSpacing: "0.2em",
          }}
        >
          三十年技术沉淀 · MRC纳米CT球管
        </div>
      </div>

      {/* Full fade overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: COLORS.bgDark,
          opacity: 1 - fadeOut,
          pointerEvents: "none",
          zIndex: 20,
        }}
      />

      <PhilipsBar />
    </div>
  );
};

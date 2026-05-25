import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CTTubeParts } from "../components/CTTube";
import { StudioLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { SceneTitle, TechLabel, PhilipsBar } from "../components/TechOverlay";
import { SCENES, COLORS } from "../config";

export const Scene02_Anatomy: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[1];

  // Explode animation: 0→1 over first 90 frames
  const explode = interpolate(frame, [30, 120], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Light camera orbit
  const angle = frame * 0.004;
  const camX = Math.sin(angle) * 3.0;
  const camZ = Math.cos(angle) * 3.0;
  const camY = interpolate(frame, [30, 120], [0.3, 0.8], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Highlights cycle through subsystems
  const highlightPhase = Math.floor(frame / 180);
  const highlights = ["anode", "bearing", "cathode", "housing"] as const;
  const currentHighlight =
    frame > 80 ? highlights[highlightPhase % highlights.length] : null;

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <StudioLighting />
        <CameraController
          position={[camX, camY, camZ]}
          target={[0, 0, 0]}
        />
        <CTTubeParts
          explode={explode}
          highlight={currentHighlight}
          rotation={[0, angle * 0.5, 0]}
        />
      </ThreeCanvas>

      <SceneTitle
        title={scene.title}
        subtitle={scene.subtitle}
        delay={15}
        duration={scene.durFrames - 25}
      />

      {/* Subsystem labels appear when highlighted */}
      <TechLabel text="阳极靶盘" x={48} y={30} delay={90} />
      <TechLabel text="轴承系统" x={52} y={48} delay={270} />
      <TechLabel text="阴极灯丝" x={48} y={70} delay={450} />
      <TechLabel text="管壳真空" x={48} y={18} delay={630} />

      {/* 4 pillars indicator */}
      <div
        style={{
          position: "absolute",
          right: "5%",
          top: "30%",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          opacity: interpolate(frame - 80, [0, 30], [0, 0.8], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        {[
          { label: "阳极", color: COLORS.warmOrange },
          { label: "轴承", color: COLORS.accent },
          { label: "管壳", color: COLORS.philipsBlue },
          { label: "阴极", color: COLORS.textSecondary },
        ].map((item, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              opacity: currentHighlight ===
                (i === 0 ? "anode" : i === 1 ? "bearing" : i === 2 ? "housing" : "cathode")
                ? 1
                : 0.4,
              transition: "opacity 0.5s",
            }}
          >
            <div
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: item.color,
                boxShadow:
                  currentHighlight ===
                  (i === 0 ? "anode" : i === 1 ? "bearing" : i === 2 ? "housing" : "cathode")
                    ? `0 0 12px ${item.color}`
                    : "none",
              }}
            />
            <span
              style={{
                color: COLORS.textPrimary,
                fontSize: 14,
                fontFamily: "Microsoft YaHei, sans-serif",
                textShadow: "0 2px 6px rgba(0,0,0,0.8)",
              }}
            >
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <PhilipsBar />
    </div>
  );
};

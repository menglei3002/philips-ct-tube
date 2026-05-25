import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CTTubeParts } from "../components/CTTube";
import { StudioLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { SceneTitle, PhilipsBar } from "../components/TechOverlay";
import { SCENES, COLORS } from "../config";

export const Scene05_Compare: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[4];

  // OEM tube: pristine, slight rotation
  // Alternative: degraded, wobble
  const oemX = interpolate(frame, [0, 30], [-1.5, -0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const altX = interpolate(frame, [15, 45], [1.5, 0.6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Degradation animation
  const altGlow = interpolate(frame % 80, [0, 10, 20, 40], [0, 0.3, 0, 0.15], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }) + 0.05 * Math.sin(frame * 0.1);

  const altWobble = interpolate(frame, [120, 240], [0, 0.04], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <StudioLighting />
        <CameraController position={[0, 0.3, 2.8]} target={[0, 0, 0]} />

        {/* OEM tube — pristine */}
        <group position={[oemX, 0, 0]}>
          <CTTubeParts rotation={[0, frame * 0.01, 0]} materialVariant="standard" anodeGlow={0.15} />
        </group>

        {/* Alternative tube — degraded */}
        <group position={[altX, 0, 0]}>
          <CTTubeParts
            rotation={[0, frame * 0.008, 0]}
            materialVariant="degraded"
            anodeGlow={altGlow}
            wobble={altWobble}
            bearingSpin
          />
        </group>
      </ThreeCanvas>

      <SceneTitle
        title={scene.title}
        subtitle={scene.subtitle}
        delay={10}
        duration={scene.durFrames - 20}
      />

      {/* Tube labels */}
      <div
        style={{
          position: "absolute",
          top: "65%",
          left: "22%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 40, [0, 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          color: COLORS.accent,
          fontSize: 22,
          fontFamily: "Microsoft YaHei, sans-serif",
          fontWeight: 700,
          textShadow: "0 2px 12px rgba(0,163,224,0.5)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        原厂 MRC
      </div>
      <div
        style={{
          position: "absolute",
          top: "65%",
          left: "78%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 60, [0, 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          color: COLORS.danger,
          fontSize: 22,
          fontFamily: "Microsoft YaHei, sans-serif",
          fontWeight: 700,
          textShadow: "0 2px 12px rgba(239,68,68,0.5)",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        替代管
      </div>

      {/* Data overlay cards */}
      {[
        { label: "寿命", oem: "100万秒", alt: "20-40万秒", delay: 150 },
        { label: "散热", oem: "高效液态金属", alt: "点接触低效", delay: 250 },
        { label: "失效模式", oem: "渐进可监测", alt: "突然灾难性", delay: 400 },
        { label: "维护成本", oem: "全生命周期低", alt: "隐性成本高", delay: 600 },
      ].map((item, i) => {
        const op = interpolate(frame - item.delay, [0, 30], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              bottom: `${38 - i * 6}%`,
              left: "50%",
              transform: "translateX(-50%)",
              opacity: op,
              display: "flex",
              gap: 60,
              alignItems: "center",
              pointerEvents: "none",
              zIndex: 10,
            }}
          >
            <span style={{ color: COLORS.accent, fontSize: 14, fontFamily: "monospace", fontWeight: 600, minWidth: 120, textAlign: "right", textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>
              {item.oem}
            </span>
            <span style={{ color: COLORS.textSecondary, fontSize: 14, fontFamily: "Microsoft YaHei, sans-serif", fontWeight: 600, textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>
              {item.label}
            </span>
            <span style={{ color: COLORS.danger, fontSize: 14, fontFamily: "monospace", fontWeight: 600, minWidth: 120, textShadow: "0 1px 4px rgba(0,0,0,0.8)" }}>
              {item.alt}
            </span>
          </div>
        );
      })}

      <PhilipsBar />
    </div>
  );
};

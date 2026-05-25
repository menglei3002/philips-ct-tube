import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CTTubeParts } from "../components/CTTube";
import { OrbitRing } from "../components/ParticleField";
import { PremiumLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { SceneTitle, PhilipsBar } from "../components/TechOverlay";
import { TimelineBar } from "../components/TimelineBar";
import { SCENES, COLORS } from "../config";

export const Scene07_TFL: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[6];

  // Cinematic camera orbit
  const angle = frame * 0.005;
  const camX = Math.sin(angle) * 3.2;
  const camZ = Math.cos(angle) * 3.2;
  const camY = 0.4 + Math.sin(frame * 0.003) * 0.2;

  // Timeline progress
  const progress = interpolate(frame, [60, scene.durFrames - 60], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Count-up for "10年"
  const tenYearReveal = interpolate(frame, [2400, 2550], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <PremiumLighting />
        <CameraController
          position={[camX, camY, camZ]}
          target={[0, 0.2, 0]}
        />
        {/* Premium gold-platinum CT tube */}
        <CTTubeParts
          rotation={[0, frame * 0.008, 0]}
          materialVariant="premium"
          anodeGlow={0.25}
        />
        {/* Orbiting rings — 10 year cycle */}
        <OrbitRing radius={1.1} count={50} color="#D4AF37" speed={0.015} tilt={0.3} />
        <OrbitRing radius={1.3} count={40} color="#E5E4E2" speed={-0.01} tilt={-0.2} />
        <OrbitRing radius={1.5} count={30} color="#FFD700" speed={0.02} tilt={0.5} />
      </ThreeCanvas>

      <SceneTitle
        title={scene.title}
        subtitle={scene.subtitle}
        delay={10}
        duration={scene.durFrames - 20}
      />

      {/* Timeline */}
      <TimelineBar
        milestones={[
          { at: 0.1, label: "1年", value: "验收校准" },
          { at: 0.3, label: "3年", value: "正常运行" },
          { at: 0.5, label: "5年", value: "中期维护" },
          { at: 0.7, label: "7年", value: "状态监测" },
          { at: 0.9, label: "10年", value: "终身质保" },
        ]}
        progress={progress}
        delay={60}
      />

      {/* 10 year celebration */}
      <div
        style={{
          position: "absolute",
          top: "55%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${0.5 + tenYearReveal * 0.5})`,
          opacity: tenYearReveal,
          pointerEvents: "none",
          zIndex: 10,
          textAlign: "center",
        }}
      >
        <div
          style={{
            color: COLORS.gold,
            fontSize: 64,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 900,
            letterSpacing: "0.15em",
            textShadow: "0 0 40px rgba(212,175,55,0.7), 0 4px 20px rgba(0,0,0,0.9)",
          }}
        >
          10年
        </div>
        <div
          style={{
            color: COLORS.platinum,
            fontSize: 28,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 600,
            marginTop: 8,
            textShadow: "0 2px 12px rgba(229,228,226,0.5)",
          }}
        >
          终身质保
        </div>
      </div>

      {/* Cost breakdown */}
      <div
        style={{
          position: "absolute",
          bottom: "28%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 2800, [0, 30], [0, 0.9], {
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
            color: COLORS.textSecondary,
            fontSize: 16,
            fontFamily: "Microsoft YaHei, sans-serif",
          }}
        >
          一次触发即可回本
        </div>
        <div
          style={{
            color: COLORS.gold,
            fontSize: 24,
            fontFamily: "monospace",
            fontWeight: 700,
            marginTop: 4,
          }}
        >
          50-80万 RMB
        </div>
      </div>

      <PhilipsBar />
    </div>
  );
};

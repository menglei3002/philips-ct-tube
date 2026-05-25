import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CTTubeParts } from "../components/CTTube";
import { ParticleField } from "../components/ParticleField";
import { DramaticLighting } from "../three/lighting";
import { CameraController } from "../three/camera";
import { SceneTitle, PhilipsBar } from "../components/TechOverlay";
import { SCENES, COLORS } from "../config";

export const Scene01_Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const scene = SCENES[0];

  // Camera: slow orbit
  const angle = frame * 0.006;
  const camX = Math.sin(angle) * 3.5;
  const camZ = Math.cos(angle) * 3.5;

  // Tube rotates slowly into view
  const tubeY = interpolate(frame, [0, 60], [-0.3, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Background vignette fade
  const vignetteOpacity = interpolate(frame, [0, 40], [0.4, 0.2], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ width, height, position: "relative", overflow: "hidden" }}>
      <ThreeCanvas width={width} height={height}>
        <DramaticLighting />
        <CameraController
          position={[camX, 0.5, camZ]}
          target={[0, 0, 0]}
        />
        <group position={[0, tubeY, 0]}>
          <CTTubeParts rotation={[0, angle * 0.3, 0]} />
        </group>
        <ParticleField count={250} spread={6} speed={0.2} color="#0077CC" />
      </ThreeCanvas>

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at center, transparent 50%, rgba(0,10,30,${vignetteOpacity}) 100%)`,
          pointerEvents: "none",
        }}
      />

      <SceneTitle
        title={scene.title}
        subtitle={scene.subtitle}
        delay={40}
        duration={scene.durFrames - 50}
      />

      {/* Bottom tagline */}
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          left: "50%",
          transform: "translateX(-50%)",
          opacity: interpolate(frame - 80, [0, 30], [0, 0.7], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          color: COLORS.textMuted,
          fontSize: 18,
          fontFamily: "Microsoft YaHei, sans-serif",
          letterSpacing: "0.15em",
          pointerEvents: "none",
          zIndex: 10,
        }}
      >
        PHILIPS · MRC NANO CT TUBE · ENGINEERING DEEP DIVE
      </div>

      <PhilipsBar />
    </div>
  );
};

import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORS } from "../config";

// Floating label positioned near 3D landmarks
interface TechLabelProps {
  text: string;
  x: number; // % from left (0-100)
  y: number; // % from top (0-100)
  delay?: number; // frames delay before appearing
  color?: string;
  size?: number;
}

export const TechLabel: React.FC<TechLabelProps> = ({
  text,
  x,
  y,
  delay = 0,
  color = COLORS.accent,
  size = 16,
}) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame - delay, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const slideY = interpolate(frame - delay, [0, 20], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(-50%, -50%) translateY(${slideY}px)`,
        color,
        fontSize: size,
        fontFamily: "Microsoft YaHei, sans-serif",
        fontWeight: 600,
        opacity,
        textShadow: "0 2px 8px rgba(0,0,0,0.8)",
        pointerEvents: "none",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

// Scene title overlay
interface SceneTitleProps {
  title: string;
  subtitle?: string;
  delay?: number;
  duration?: number;
}

export const SceneTitle: React.FC<SceneTitleProps> = ({
  title,
  subtitle,
  delay = 0,
  duration = 150,
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame - delay, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame - delay - duration + 40, [0, 40], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = fadeIn * fadeOut;

  return (
    <div
      style={{
        position: "absolute",
        top: "8%",
        left: "50%",
        transform: "translateX(-50%)",
        textAlign: "center",
        opacity,
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      <div
        style={{
          color: COLORS.textPrimary,
          fontSize: 52,
          fontFamily: "Microsoft YaHei, sans-serif",
          fontWeight: 700,
          letterSpacing: "0.08em",
          textShadow: "0 4px 20px rgba(0,0,0,0.7)",
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            color: COLORS.textSecondary,
            fontSize: 26,
            fontFamily: "Microsoft YaHei, sans-serif",
            fontWeight: 400,
            marginTop: 8,
            textShadow: "0 2px 10px rgba(0,0,0,0.6)",
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
};

// Bottom bar with Philips branding
export const PhilipsBar: React.FC = () => {
  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: 3,
        background: `linear-gradient(90deg, ${COLORS.philipsBlue}, ${COLORS.accent}, ${COLORS.philipsBlue})`,
        pointerEvents: "none",
        zIndex: 10,
      }}
    />
  );
};

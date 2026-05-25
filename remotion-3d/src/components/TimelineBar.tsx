import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { COLORS } from "../config";

interface Milestone {
  at: number; // 0-1 position along timeline
  label: string;
  value: string;
}

interface TimelineBarProps {
  milestones: Milestone[];
  progress: number; // 0-1 fill amount
  delay?: number;
}

export const TimelineBar: React.FC<TimelineBarProps> = ({
  milestones,
  progress,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const appear = interpolate(frame - delay, [0, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: "12%",
        left: "10%",
        right: "10%",
        opacity: appear,
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      {/* Track */}
      <div
        style={{
          position: "relative",
          height: 4,
          background: "rgba(255,255,255,0.1)",
          borderRadius: 2,
          overflow: "visible",
        }}
      >
        {/* Fill */}
        <div
          style={{
            height: "100%",
            width: `${progress * 100}%`,
            background: `linear-gradient(90deg, ${COLORS.philipsBlue}, ${COLORS.accent}, ${COLORS.gold})`,
            borderRadius: 2,
            transition: "none",
          }}
        />
        {/* Milestones */}
        {milestones.map((m, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${m.at * 100}%`,
              top: -6,
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: m.at <= progress ? COLORS.gold : "rgba(255,255,255,0.3)",
              border: `2px solid ${m.at <= progress ? COLORS.gold : "rgba(255,255,255,0.5)"}`,
              transform: "translateX(-50%)",
              boxShadow:
                m.at <= progress ? "0 0 12px rgba(212,175,55,0.6)" : "none",
            }}
          />
        ))}
      </div>
      {/* Labels */}
      <div style={{ position: "relative", marginTop: 16, height: 40 }}>
        {milestones.map((m, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${m.at * 100}%`,
              top: (i % 2) * 20,
              transform: "translateX(-50%)",
              textAlign: "center",
            }}
          >
            <div
              style={{
                color: m.at <= progress ? COLORS.gold : COLORS.textMuted,
                fontSize: 13,
                fontFamily: "Microsoft YaHei, sans-serif",
                fontWeight: 600,
                textShadow: "0 2px 6px rgba(0,0,0,0.8)",
              }}
            >
              {m.label}
            </div>
            <div
              style={{
                color: COLORS.textSecondary,
                fontSize: 11,
                fontFamily: "monospace",
                textShadow: "0 1px 4px rgba(0,0,0,0.8)",
              }}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

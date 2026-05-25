import React from "react";
import { interpolate, useCurrentFrame, spring } from "remotion";
import { COLORS } from "../config";

interface GaugeWidgetProps {
  label: string;
  value: number; // 0-100
  unit: string;
  color?: string;
  alert?: boolean;
  delay?: number;
  x: number; // % from left
  y: number; // % from top
}

export const GaugeWidget: React.FC<GaugeWidgetProps> = ({
  label,
  value,
  unit,
  color = COLORS.accent,
  alert = false,
  delay = 0,
  x,
  y,
}) => {
  const frame = useCurrentFrame();
  const appear = spring({
    frame: frame - delay,
    fps: 30,
    config: { damping: 15, stiffness: 100 },
  });
  const needleAnim = spring({
    frame: frame - delay - 15,
    fps: 30,
    config: { damping: 12, stiffness: 80 },
  });

  const needleAngle = -120 + (value / 100) * 240; // -120 to +120 degrees
  const animAngle = -120 + needleAnim * (needleAngle + 120);
  const opacity = appear;

  const alertColor = alert ? COLORS.danger : COLORS.warning;
  const gaugeColor = alert ? alertColor : color;

  // SVG arc
  const r = 60;
  const cx = 80;
  const cy = 80;

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        transform: "translate(-50%, -50%)",
        opacity,
        pointerEvents: "none",
        zIndex: 10,
      }}
    >
      <svg width={160} height={120} viewBox="0 0 160 120">
        {/* Background arc */}
        <path
          d={`M ${cx - r * 0.85} ${cy + r * 0.5} A ${r} ${r} 0 0 1 ${cx + r * 0.85} ${cy + r * 0.5}`}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={8}
          strokeLinecap="round"
        />
        {/* Value arc */}
        <path
          d={`M ${cx - r * 0.85} ${cy + r * 0.5} A ${r} ${r} 0 0 1 ${cx + r * 0.85} ${cy + r * 0.5}`}
          fill="none"
          stroke={gaugeColor}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={`${(value / 100) * 230} 230`}
          style={{ transition: "none" }}
        />
        {/* Needle */}
        <line
          x1={cx}
          y1={cy}
          x2={cx + r * 0.75 * Math.cos((animAngle * Math.PI) / 180)}
          y2={cy + r * 0.75 * Math.sin((animAngle * Math.PI) / 180)}
          stroke={alert ? alertColor : "#ffffff"}
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* Center dot */}
        <circle cx={cx} cy={cy} r={4} fill={gaugeColor} />
      </svg>
      {/* Label */}
      <div
        style={{
          textAlign: "center",
          color: COLORS.textPrimary,
          fontSize: 14,
          fontFamily: "Microsoft YaHei, sans-serif",
          fontWeight: 600,
          marginTop: -25,
          textShadow: "0 2px 6px rgba(0,0,0,0.8)",
        }}
      >
        {label}
      </div>
      <div
        style={{
          textAlign: "center",
          color: gaugeColor,
          fontSize: 22,
          fontFamily: "monospace",
          fontWeight: 700,
          textShadow: "0 2px 6px rgba(0,0,0,0.8)",
        }}
      >
        {value}{unit}
      </div>
    </div>
  );
};

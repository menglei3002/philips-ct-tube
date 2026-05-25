// Scene durations derived from actual audio file lengths (measured by ffprobe)
// All values in microseconds → frames at 30fps
const FPS = 30;

function usToFrames(us: number): number {
  return Math.round((us / 1_000_000) * FPS);
}

export interface SceneConfig {
  id: string;
  title: string;
  subtitle: string;
  durUs: number;
  durFrames: number;
  audioFile: string;
}

const SCENES_RAW = [
  { id: "01-title",    title: "飞利浦纳米CT球管",      subtitle: "工程深度讲解" },
  { id: "02-anatomy",  title: "球管的结构密码",         subtitle: "四大子系统拆解" },
  { id: "03-lmb",      title: "液态金属轴承 LMB",       subtitle: "零摩擦 · 零磨损" },
  { id: "04-imrc",     title: "iMRC 冰球管",            subtitle: "Airglide气垫轴承升级" },
  { id: "05-compare",  title: "原厂 vs 替代管",         subtitle: "工程数据双轨对比" },
  { id: "06-maintain", title: "故障预警与维护实战",      subtitle: "四个关键监控指标" },
  { id: "07-tfl",      title: "Tube for Life",          subtitle: "10年终身质保工程拆解" },
  { id: "08-outro",    title: "MRC球管的工程哲学",      subtitle: "三十年技术沉淀" },
];

// Audio durations in microseconds (from ffprobe)
const AUDIO_DURATIONS_US: Record<string, number> = {
  "01-title":    18_860_000,
  "02-anatomy":  30_090_000,
  "03-lmb":     133_920_000,
  "04-imrc":     68_640_000,
  "05-compare": 101_230_000,
  "06-maintain": 70_870_000,
  "07-tfl":      97_950_000,
  "08-outro":    35_660_000,
};

export const SCENES: SceneConfig[] = SCENES_RAW.map((s) => {
  const durUs = AUDIO_DURATIONS_US[s.id];
  return {
    ...s,
    durUs,
    durFrames: usToFrames(durUs),
    audioFile: `audio/scenes/${s.id}.mp3`,
  };
});

export const TOTAL_DURATION_FRAMES = SCENES.reduce((sum, s) => sum + s.durFrames, 0);
export const TOTAL_DURATION_S = SCENES.reduce((sum, s) => sum + s.durUs, 0) / 1_000_000;

export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: FPS,
};

// Brand colors
export const COLORS = {
  philipsBlue: "#005CAB",
  philipsLightBlue: "#0077CC",
  accent: "#00A3E0",
  warmOrange: "#F0A030",
  gold: "#D4AF37",
  platinum: "#E5E4E2",
  bgDark: "#0a0f18",
  bgMid: "#111827",
  textPrimary: "#FFFFFF",
  textSecondary: "#88AACC",
  textMuted: "#556688",
  danger: "#EF4444",
  warning: "#F59E0B",
  success: "#10B981",
};

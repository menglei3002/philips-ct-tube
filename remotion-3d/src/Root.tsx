import { Composition } from "remotion";
import { PhilipsCTTube3D } from "./PhilipsCTTube3D";
import { TOTAL_DURATION_FRAMES, VIDEO_CONFIG } from "./config";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PhilipsCTTube3D"
        component={PhilipsCTTube3D}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />
    </>
  );
};

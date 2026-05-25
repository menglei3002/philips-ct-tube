import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { crossfade } from "./components/CrossfadeTransition";
import { Audio, staticFile } from "remotion";
import { SCENES, COLORS, VIDEO_CONFIG } from "./config";
import { Scene01_Title } from "./scenes/Scene01_Title";
import { Scene02_Anatomy } from "./scenes/Scene02_Anatomy";
import { Scene03_LMB } from "./scenes/Scene03_LMB";
import { Scene04_iMRC } from "./scenes/Scene04_iMRC";
import { Scene05_Compare } from "./scenes/Scene05_Compare";
import { Scene06_Maintain } from "./scenes/Scene06_Maintain";
import { Scene07_TFL } from "./scenes/Scene07_TFL";
import { Scene08_Outro } from "./scenes/Scene08_Outro";

const SCENE_COMPONENTS = [
  Scene01_Title,
  Scene02_Anatomy,
  Scene03_LMB,
  Scene04_iMRC,
  Scene05_Compare,
  Scene06_Maintain,
  Scene07_TFL,
  Scene08_Outro,
];

const bgStyle: React.CSSProperties = {
  width: VIDEO_CONFIG.width,
  height: VIDEO_CONFIG.height,
  background: `radial-gradient(ellipse at center, ${COLORS.bgMid} 0%, ${COLORS.bgDark} 70%)`,
};

export const PhilipsCTTube3D: React.FC = () => {
  return (
    <TransitionSeries>
      {SCENES.map((scene, i) => {
        const SceneComp = SCENE_COMPONENTS[i];
        return (
          <>
            <TransitionSeries.Sequence durationInFrames={scene.durFrames}>
              <div style={bgStyle}>
                <SceneComp />
                <Audio src={staticFile(scene.audioFile)} />
              </div>
            </TransitionSeries.Sequence>
            {i < SCENES.length - 1 && (
              <TransitionSeries.Transition
                presentation={crossfade()}
                timing={linearTiming({ durationInFrames: 30 })}
              />
            )}
          </>
        );
      })}
    </TransitionSeries>
  );
};

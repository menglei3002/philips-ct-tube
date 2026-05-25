import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from "@remotion/transitions";
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

const CrossfadePresentation: React.FC<
  TransitionPresentationComponentProps<Record<string, never>>
> = ({ children, presentationDirection, presentationProgress }) => {
  const frame = useCurrentFrame();

  // presentationProgress goes from 0 to 1 over the transition
  const opacity = presentationDirection === "entering" ? presentationProgress : 1 - presentationProgress;

  return (
    <AbsoluteFill style={{ opacity }}>
      {children}
    </AbsoluteFill>
  );
};

export const crossfade = (): TransitionPresentation<Record<string, never>> => {
  return {
    component: CrossfadePresentation,
    props: {},
  };
};

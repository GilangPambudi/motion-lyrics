import React from "react";
import { AbsoluteFill } from "remotion";
import { progressBetween } from "./timing";

export type FlashCutProps = {
  frame: number;
  peakFrame: number;
  halfWidthFrames?: number;
  color?: string;
  maxOpacity?: number;
};

export const FlashCutOverlay: React.FC<FlashCutProps> = ({
  frame,
  peakFrame,
  halfWidthFrames = 5,
  color = "#F7F5EE",
  maxOpacity = 0.92,
}) => {
  const dist = Math.abs(frame - peakFrame);
  if (dist > halfWidthFrames) {
    return null;
  }
  const t = 1 - dist / halfWidthFrames;
  const opacity = t * t * maxOpacity;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

export type FadeToBlackProps = {
  frame: number;
  startFrame: number;
  endFrame: number;
};

export const FadeToBlackOverlay: React.FC<FadeToBlackProps> = ({
  frame,
  startFrame,
  endFrame,
}) => {
  if (frame < startFrame) {
    return null;
  }
  const opacity = progressBetween(frame, startFrame, endFrame);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

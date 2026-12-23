import { interpolate } from "remotion";

export const secToFrame = (sec: number, fps: number): number => {
  return Math.round(sec * fps);
};

export const clamp01 = (value: number): number => {
  if (value <= 0) {
    return 0;
  }
  if (value >= 1) {
    return 1;
  }
  return value;
};

export const progressBetween = (
  frame: number,
  startFrame: number,
  endFrame: number,
  easing?: (t: number) => number
): number => {
  if (endFrame <= startFrame) {
    return frame >= startFrame ? 1 : 0;
  }
  return interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });
};

export type TypedTextState = {
  settled: string;
  incomingChar: string;
  incomingOpacity: number;
  isTyping: boolean;
  isComplete: boolean;
  charCount: number;
};

export const typedTextState = (
  fullText: string,
  frame: number,
  startFrame: number,
  endFrame: number
): TypedTextState => {
  if (fullText.length === 0) {
    return {
      settled: "",
      incomingChar: "",
      incomingOpacity: 0,
      isTyping: false,
      isComplete: true,
      charCount: 0,
    };
  }
  if (frame < startFrame) {
    return {
      settled: "",
      incomingChar: "",
      incomingOpacity: 0,
      isTyping: false,
      isComplete: false,
      charCount: 0,
    };
  }
  if (frame >= endFrame || endFrame <= startFrame) {
    return {
      settled: fullText,
      incomingChar: "",
      incomingOpacity: 0,
      isTyping: false,
      isComplete: true,
      charCount: fullText.length,
    };
  }
  const progress = clamp01((frame - startFrame) / (endFrame - startFrame));
  const exactChars = progress * fullText.length;
  const fullCount = Math.floor(exactChars);
  const frac = exactChars - fullCount;
  const settled = fullText.slice(0, fullCount);
  const incomingChar = fullText.slice(fullCount, fullCount + 1);
  return {
    settled,
    incomingChar,
    incomingOpacity: clamp01(frac * 1.4),
    isTyping: true,
    isComplete: false,
    charCount: fullCount,
  };
};

export const caretOpacity = (
  frame: number,
  fps: number,
  solidWhenTyping = false
): number => {
  if (solidWhenTyping) {
    return 1;
  }
  const cycleFrames = Math.max(1, Math.round(fps * 0.55));
  return Math.floor(frame / cycleFrames) % 2 === 0 ? 1 : 0.12;
};

export const whipBlurAmount = (progress: number, maxPx: number): number => {
  if (progress <= 0 || progress >= 1) {
    return 0;
  }
  const bell = Math.sin(progress * Math.PI);
  const value = bell * bell * maxPx;
  return value < 0.08 ? 0 : value;
};

export const beatPulseScale = (
  frame: number,
  fps: number,
  beatsSec: number[],
  intensity = 0.025
): number => {
  let boost = 0;
  for (const beatSec of beatsSec) {
    const beatFrame = secToFrame(beatSec, fps);
    const delta = frame - beatFrame;
    if (delta >= 0 && delta <= 12) {
      const decay = Math.exp(-delta * 0.35);
      boost = Math.max(boost, decay * intensity);
    }
  }
  return 1 + boost;
};

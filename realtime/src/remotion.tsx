import React, { createContext, useContext } from "react";

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

const VIDEO_CONFIG = { fps: FPS, width: WIDTH, height: HEIGHT };
const FrameContext = createContext(0);

export const FrameProvider = FrameContext.Provider;
export const useCurrentFrame = () => useContext(FrameContext);
export const useVideoConfig = () => VIDEO_CONFIG;

export const AbsoluteFill: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  style,
  ...rest
}) => (
  <div
    {...rest}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      display: "flex",
      flexDirection: "column",
      ...style,
    }}
  />
);

export const staticFile = (path: string) =>
  /^(https?|blob|data):/.test(path) ? path : chrome.runtime.getURL(path);

export const Img: React.FC<React.ImgHTMLAttributes<HTMLImageElement>> = (props) => (
  <img alt="" {...props} />
);

const curve = (a: number, b: number, t: number) =>
  ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;

export const Easing = {
  bezier: (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const middle = (low + high) / 2;
      if (curve(x1, x2, middle) < x) low = middle;
      else high = middle;
    }
    return curve(y1, y2, (low + high) / 2);
  },
};

type InterpolateOptions = {
  easing?: (t: number) => number;
  extrapolateLeft?: "clamp" | "extend";
  extrapolateRight?: "clamp" | "extend";
};

export const interpolate = (
  value: number,
  [from, to]: number[],
  [low, high]: number[],
  { easing = (t) => t, extrapolateLeft, extrapolateRight }: InterpolateOptions = {}
) => {
  let share = (value - from) / (to - from);
  if (extrapolateLeft === "clamp") share = Math.max(0, share);
  if (extrapolateRight === "clamp") share = Math.min(1, share);
  return low + (high - low) * easing(share);
};

export const delayRender = () => 0;
export const continueRender = () => undefined;
export const cancelRender = (error: unknown) => console.error(error);
export const getRemotionEnvironment = () => ({
  isStudio: false,
  isRendering: false,
  isPlayer: true,
  isReadOnlyStudio: false,
  isClientSideRendering: false,
});
export const Freeze: React.FC<{ frame: number; children: React.ReactNode }> = ({
  frame,
  children,
}) => <FrameProvider value={frame}>{children}</FrameProvider>;

import React from "react";
import { AbsoluteFill } from "remotion";
import {
  GoogleSearchSceneConfig,
  IconStyle,
  NotesSceneConfig,
} from "../types";
import { useTheme } from "./theme";

export type NowPlayingInfo = {
  coverSrc?: string;
  title?: string;
  accentColor?: string;
};

export type DeviceWorldProps = {
  notes: NotesSceneConfig;
  google: GoogleSearchSceneConfig;
  iconStyle?: IconStyle;
  exitFrame: number;
  nowPlaying?: NowPlayingInfo;
};

export const GOOGLE_LETTERS: Array<[string, string]> = [
  ["G", "#4285F4"],
  ["o", "#EA4335"],
  ["o", "#FBBC05"],
  ["g", "#4285F4"],
  ["l", "#34A853"],
  ["e", "#EA4335"],
];

export const Stroke: React.FC<{ d: string; size?: number; color?: string }> = ({
  d,
  size = 56,
  color = "#FFFFFF",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path
      d={d}
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const Wallpaper: React.FC = () => {
  const { wallpaper, wallpaperGradient } = useTheme();
  const [base, upper, middle, lower] = wallpaper;
  if (wallpaperGradient) {
    return (
      <AbsoluteFill
        style={{
          background: `linear-gradient(160deg, ${base} 12%, ${upper} 36%, ${middle} 60%, ${lower} 88%)`,
        }}
      />
    );
  }
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1080 2340"
      preserveAspectRatio="none"
      style={{ position: "absolute", inset: 0 }}
    >
      <rect width="1080" height="2340" fill={base} />
      <path d="M0 520C300 260 700 900 1080 560V2340H0Z" fill={upper} />
      <path d="M0 1120C360 820 640 1480 1080 1090V2340H0Z" fill={middle} />
      <path d="M0 1700C320 1420 720 2020 1080 1640V2340H0Z" fill={lower} />
    </svg>
  );
};

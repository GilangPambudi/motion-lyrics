import type React from "react";
import { LiquidGlassConfig } from "./types";

export const OS27_COLORS = {
  blueLight: "#0088FF",
  blueDark: "#0091FF",
  greenLight: "#34C759",
  greenDark: "#30D158",
  yellowLight: "#FFCC00",
  yellowDark: "#FFD600",
  redLight: "#FF383C",
  redDark: "#FF4245",
  indigoNotification: "#6155F5",
  oledBlack: "#000000",
  darkCard: "#1C1C1E",
  darkElevated: "#2C2C2E",
  macContentDark: "#1E1E1E",
  macWindowDark: "#323232",
  macLabelDark: "rgba(255, 255, 255, 0.85)",
  labelPrimaryLight: "#000000",
  labelSecondaryLight: "rgba(60, 60, 67, 0.6)",
  labelPrimaryDark: "#FFFFFF",
  labelSecondaryDark: "rgba(235, 235, 245, 0.6)",
  separatorLight: "rgba(60, 60, 67, 0.29)",
  separatorDark: "rgba(84, 84, 88, 0.6)",
};

export type GlassVariant = "regular" | "milky" | "dense" | "clear" | "dock";

export type GlassMode = "light" | "dark";

export type ResolvedGlassTokens = LiquidGlassConfig & {
  edgeTop: string;
  edgeSide: string;
  edgeLow: string;
  edgeBottom: string;
  glow: string;
  shadow: string;
  rimShadow: string;
  bezelShare: number;
  maxBezel: number;
  pushShare: number;
  maxPush: number;
  thickness: number;
  frostPx: number;
};

const LIGHT_BASE: ResolvedGlassTokens = {
  blur: 14,
  tint: "rgba(255, 255, 255, 0.56)",
  refraction: 0.75,
  rimLight: 0.85,
  saturation: 185,
  luma: 1.05,
  chroma: 0.06,
  edgeTop: "rgba(255, 255, 255, 0.92)",
  edgeSide: "rgba(255, 255, 255, 0.34)",
  edgeLow: "rgba(0, 0, 0, 0.04)",
  edgeBottom: "rgba(0, 0, 0, 0.08)",
  glow: "rgba(255, 255, 255, 0.45)",
  shadow: "0 12px 30px -10px rgba(0, 0, 0, 0.22), 0 1px 3px 0 rgba(0, 0, 0, 0.08)",
  rimShadow:
    "inset 1.5px 1.5px 1px -1px rgba(255, 255, 255, 0.9), inset -1.5px -1.5px 1px -1px rgba(255, 255, 255, 0.5), inset 0 0 10px 0 rgba(255, 255, 255, 0.18)",
  bezelShare: 0.42,
  maxBezel: 24,
  pushShare: 0.72,
  maxPush: 26,
  thickness: 0.9,
  frostPx: 2.2,
};

const DARK_BASE: ResolvedGlassTokens = {
  blur: 16,
  tint: "rgba(28, 28, 32, 0.54)",
  refraction: 0.7,
  rimLight: 0.28,
  saturation: 140,
  luma: 0.78,
  chroma: 0.03,
  edgeTop: "rgba(255, 255, 255, 0.16)",
  edgeSide: "rgba(255, 255, 255, 0.04)",
  edgeLow: "rgba(255, 255, 255, 0.015)",
  edgeBottom: "rgba(255, 255, 255, 0.05)",
  glow: "rgba(255, 255, 255, 0.025)",
  shadow: "0 16px 36px -12px rgba(0, 0, 0, 0.7), 0 2px 8px -2px rgba(0, 0, 0, 0.45)",
  rimShadow:
    "inset 1px 1px 0.5px -0.5px rgba(255, 255, 255, 0.12), inset -1px -1px 0.5px -0.5px rgba(255, 255, 255, 0.04), inset 0 0 10px 0 rgba(255, 255, 255, 0.015)",
  bezelShare: 0.42,
  maxBezel: 24,
  pushShare: 0.7,
  maxPush: 24,
  thickness: 0.9,
  frostPx: 2.0,
};

export const resolveGlassTokens = (
  variant: GlassVariant,
  mode: GlassMode,
  overrides?: Partial<LiquidGlassConfig>
): ResolvedGlassTokens => {
  const base = mode === "dark" ? { ...DARK_BASE } : { ...LIGHT_BASE };

  if (variant === "milky") {
    base.tint =
      mode === "dark" ? "rgba(30, 30, 34, 0.68)" : "rgba(255, 255, 255, 0.72)";
    base.frostPx = mode === "dark" ? 3.2 : 3.5;
  } else if (variant === "dense") {
    base.tint =
      mode === "dark" ? "rgba(28, 28, 32, 0.78)" : "rgba(255, 255, 255, 0.80)";
    base.blur = 20;
    base.frostPx = 4.5;
  } else if (variant === "clear") {
    base.tint =
      mode === "dark" ? "rgba(18, 18, 22, 0.42)" : "rgba(255, 255, 255, 0.30)";
    base.blur = 4;
    base.frostPx = 0.9;
    base.saturation = 160;
    base.luma = mode === "dark" ? 0.92 : 1.02;
    base.bezelShare = 0.48;
    base.maxBezel = 34;
    base.pushShare = 0.78;
    base.maxPush = 36;
    base.thickness = 1.15;
    base.rimLight = mode === "dark" ? 0.42 : 0.92;
  } else if (variant === "dock") {
    base.tint =
      mode === "dark" ? "rgba(28, 28, 32, 0.36)" : "rgba(255, 255, 255, 0.28)";
    base.blur = 22;
    base.frostPx = 2.6;
    base.saturation = 185;
    base.luma = 1.04;
    base.bezelShare = 0.46;
    base.maxBezel = 32;
    base.pushShare = 0.78;
    base.maxPush = 34;
    base.rimLight = 0.88;
    base.edgeTop = "rgba(255, 255, 255, 0.78)";
    base.edgeSide = "rgba(255, 255, 255, 0.28)";
    base.edgeBottom = "rgba(255, 255, 255, 0.26)";
    base.shadow = "0 18px 46px rgba(14, 10, 8, 0.34)";
  }

  if (overrides) {
    if (overrides.blur !== undefined) {
      base.blur = overrides.blur;
    }
    if (overrides.tint !== undefined) {
      base.tint = overrides.tint;
    }
    if (overrides.refraction !== undefined) {
      base.refraction = overrides.refraction;
    }
    if (overrides.rimLight !== undefined) {
      base.rimLight = overrides.rimLight;
    }
    if (overrides.saturation !== undefined) {
      base.saturation = overrides.saturation;
    }
    if (overrides.luma !== undefined) {
      base.luma = overrides.luma;
    }
    if (overrides.chroma !== undefined) {
      base.chroma = overrides.chroma;
    }
  }

  return base;
};

export const LIQUID_GLASS_LIGHT: React.CSSProperties = {
  backgroundColor: LIGHT_BASE.tint,
  backdropFilter: `blur(${LIGHT_BASE.blur}px) saturate(${LIGHT_BASE.saturation}%) brightness(${LIGHT_BASE.luma})`,
  boxShadow: `${LIGHT_BASE.rimShadow}, ${LIGHT_BASE.shadow}`,
};

export const LIQUID_GLASS_DARK: React.CSSProperties = {
  backgroundColor: DARK_BASE.tint,
  backdropFilter: `blur(${DARK_BASE.blur}px) saturate(${DARK_BASE.saturation}%) brightness(${DARK_BASE.luma})`,
  boxShadow: `${DARK_BASE.rimShadow}, ${DARK_BASE.shadow}`,
};

export const LIQUID_GLASS_DOCK: React.CSSProperties = {
  backgroundColor: "rgba(255, 255, 255, 0.28)",
  backdropFilter: "blur(22px) saturate(185%) brightness(1.04)",
  boxShadow:
    "inset 0 1px 0.5px rgba(255, 255, 255, 0.72), inset 0 -1px 0.5px rgba(255, 255, 255, 0.22), 0 0 0 0.5px rgba(0, 0, 0, 0.14), 0 18px 46px rgba(14, 10, 8, 0.34)",
};

export const LIQUID_GLASS_SEARCH_PILL: React.CSSProperties = {
  backgroundColor: "rgba(255, 255, 255, 0.24)",
  backdropFilter: "blur(18px) saturate(180%) brightness(1.03)",
  boxShadow:
    "inset 0 1px 0.5px rgba(255, 255, 255, 0.62), 0 0 0 0.5px rgba(0, 0, 0, 0.14), 0 8px 20px rgba(14, 10, 8, 0.22)",
};

export const OS27_ICON_PATHS = {
  finder: "assets/icons/os27/finder.png",
  apps: "assets/icons/os27/apps.png",
  safari: "assets/icons/os27/safari.png",
  mail: "assets/icons/os27/mail.png",
  maps: "assets/icons/os27/maps.png",
  photos: "assets/icons/os27/photos.png",
  facetime: "assets/icons/os27/facetime.png",
  calendar: "assets/icons/os27/calendar.png",
  reminders: "assets/icons/os27/reminders.png",
  notes: "assets/icons/os27/notes.png",
  music: "assets/icons/os27/music.png",
  messages: "assets/icons/os27/messages.png",
  phone: "assets/icons/os27/phone.png",
  appStore: "assets/icons/os27/app-store.png",
  settings: "assets/icons/os27/settings.png",
} as const;

export type OS27IconName = keyof typeof OS27_ICON_PATHS;

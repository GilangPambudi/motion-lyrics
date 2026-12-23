import React from "react";
import { Img, staticFile } from "remotion";
import { OS27IconName, OS27_ICON_PATHS } from "./liquidGlass";
import { IconStyle } from "./types";

const NEUTRAL_STYLES: Record<
  OS27IconName,
  { bg: string; fg: string; glyph: "grid" | "compass" | "envelope" | "pin" | "flower" | "video" | "cal" | "list" | "note" | "wave" | "chat" | "call" | "bag" | "gear" | "smile" }
> = {
  finder: { bg: "linear-gradient(180deg, #4BA8FF 0%, #1676E8 100%)", fg: "#FFFFFF", glyph: "smile" },
  apps: { bg: "#F4F5F7", fg: "#2C2C2E", glyph: "grid" },
  safari: { bg: "linear-gradient(180deg, #329BFF 0%, #0D66D0 100%)", fg: "#FFFFFF", glyph: "compass" },
  mail: { bg: "linear-gradient(180deg, #3A9EFF 0%, #1974E8 100%)", fg: "#FFFFFF", glyph: "envelope" },
  maps: { bg: "linear-gradient(180deg, #52D17A 0%, #249D52 100%)", fg: "#FFFFFF", glyph: "pin" },
  photos: { bg: "#FFFFFF", fg: "#E5534B", glyph: "flower" },
  facetime: { bg: "linear-gradient(180deg, #43DF6E 0%, #1EB94A 100%)", fg: "#FFFFFF", glyph: "video" },
  calendar: { bg: "#FFFFFF", fg: "#1C1C1E", glyph: "cal" },
  reminders: { bg: "#FFFFFF", fg: "#0088FF", glyph: "list" },
  notes: { bg: "#FFFFFF", fg: "#E5A800", glyph: "note" },
  music: { bg: "linear-gradient(180deg, #FF4365 0%, #E61F45 100%)", fg: "#FFFFFF", glyph: "wave" },
  messages: { bg: "linear-gradient(180deg, #44DF70 0%, #1EC24F 100%)", fg: "#FFFFFF", glyph: "chat" },
  phone: { bg: "linear-gradient(180deg, #3FDD6C 0%, #1CB84A 100%)", fg: "#FFFFFF", glyph: "call" },
  appStore: { bg: "linear-gradient(180deg, #359CFF 0%, #146BD6 100%)", fg: "#FFFFFF", glyph: "bag" },
  settings: { bg: "linear-gradient(180deg, #989BA3 0%, #6A6E76 100%)", fg: "#FFFFFF", glyph: "gear" },
};

const renderNeutralGlyph = (
  glyph: (typeof NEUTRAL_STYLES)[OS27IconName]["glyph"],
  fg: string,
  size: number
): React.ReactNode => {
  const s = Math.round(size * 0.52);
  if (glyph === "smile") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <circle cx="9" cy="9.5" r="1.4" fill={fg} />
        <circle cx="15" cy="9.5" r="1.4" fill={fg} />
        <path d="M7.5 14.5C9.2 17 14.8 17 16.5 14.5" stroke={fg} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (glyph === "grid") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <rect x="4" y="4" width="6" height="6" rx="1.5" fill="#0088FF" />
        <rect x="14" y="4" width="6" height="6" rx="1.5" fill="#30D158" />
        <rect x="4" y="14" width="6" height="6" rx="1.5" fill="#FF9230" />
        <rect x="14" y="14" width="6" height="6" rx="1.5" fill="#FF375F" />
      </svg>
    );
  }
  if (glyph === "compass") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="8.5" stroke={fg} strokeWidth="1.8" />
        <path d="M15.5 8.5L13.5 13.5L8.5 15.5L10.5 10.5L15.5 8.5Z" fill={fg} />
      </svg>
    );
  }
  if (glyph === "envelope") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="6" width="18" height="12" rx="2.5" stroke={fg} strokeWidth="2" />
        <path d="M4.5 7.5L12 13L19.5 7.5" stroke={fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (glyph === "pin") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path d="M12 20C12 20 18 14.2 18 9.8C18 6.5 15.3 4 12 4C8.7 4 6 6.5 6 9.8C6 14.2 12 20 12 20Z" stroke={fg} strokeWidth="2" />
        <circle cx="12" cy="9.8" r="2.2" fill={fg} />
      </svg>
    );
  }
  if (glyph === "flower") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="7" r="3" fill="#FF9500" opacity="0.9" />
        <circle cx="17" cy="12" r="3" fill="#34C759" opacity="0.9" />
        <circle cx="12" cy="17" r="3" fill="#0088FF" opacity="0.9" />
        <circle cx="7" cy="12" r="3" fill="#FF383C" opacity="0.9" />
      </svg>
    );
  }
  if (glyph === "video") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <rect x="3.5" y="7" width="12" height="10" rx="2.5" fill={fg} />
        <path d="M16 10.5L20.5 7.5V16.5L16 13.5V10.5Z" fill={fg} />
      </svg>
    );
  }
  if (glyph === "cal") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="4" width="18" height="5" rx="1.5" fill="#FF383C" />
        <rect x="3" y="10" width="18" height="10" rx="1.5" stroke="#D1D1D6" strokeWidth="1.5" />
        <circle cx="9" cy="15" r="1.4" fill={fg} />
        <circle cx="15" cy="15" r="1.4" fill={fg} />
      </svg>
    );
  }
  if (glyph === "list") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <circle cx="6" cy="8" r="1.8" fill="#0088FF" />
        <line x1="10.5" y1="8" x2="19" y2="8" stroke="#8E8E93" strokeWidth="2" strokeLinecap="round" />
        <circle cx="6" cy="12.5" r="1.8" fill="#FF9230" />
        <line x1="10.5" y1="12.5" x2="19" y2="12.5" stroke="#8E8E93" strokeWidth="2" strokeLinecap="round" />
        <circle cx="6" cy="17" r="1.8" fill="#30D158" />
        <line x1="10.5" y1="17" x2="19" y2="17" stroke="#8E8E93" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (glyph === "note") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="5.5" rx="2" fill="#FFCC00" />
        <line x1="5.5" y1="13" x2="18.5" y2="13" stroke="#C7C7CC" strokeWidth="2" strokeLinecap="round" />
        <line x1="5.5" y1="17.5" x2="15" y2="17.5" stroke="#C7C7CC" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (glyph === "wave") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path d="M9 17V6.5L18 4.5V15" stroke={fg} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="6.8" cy="17.2" r="2.3" fill={fg} />
        <circle cx="15.8" cy="15.2" r="2.3" fill={fg} />
      </svg>
    );
  }
  if (glyph === "chat") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 4.5C6.9 4.5 3 7.8 3 11.8C3 13.8 4 15.6 5.6 16.9L4.5 20L8.2 18.4C9.4 18.8 10.7 19 12 19C17.1 19 21 15.7 21 11.8C21 7.8 17.1 4.5 12 4.5Z"
          fill={fg}
        />
      </svg>
    );
  }
  if (glyph === "call") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path
          d="M6.8 4.8L9.6 4.2C10.3 4.1 11 4.5 11.2 5.2L12.1 8.1C12.3 8.8 12 9.5 11.4 9.9L10.1 10.7C11 12.6 12.4 14 14.3 14.9L15.1 13.6C15.5 13 16.2 12.7 16.9 12.9L19.8 13.8C20.5 14 20.9 14.7 20.8 15.4L20.2 18.2C20 19.1 19.2 19.8 18.2 19.8C10.9 19.8 5.2 14.1 5.2 6.8C5.2 5.8 5.9 5 6.8 4.8Z"
          fill={fg}
        />
      </svg>
    );
  }
  if (glyph === "bag") {
    return (
      <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
        <path d="M5.5 9H18.5L17.5 19.5H6.5L5.5 9Z" stroke={fg} strokeWidth="2" strokeLinejoin="round" />
        <path d="M9 9V7C9 5.3 10.3 4 12 4C13.7 4 15 5.3 15 7V9" stroke={fg} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3.4" stroke={fg} strokeWidth="2" />
      <circle cx="12" cy="12" r="7.2" stroke={fg} strokeWidth="2.2" strokeDasharray="3.2 2.4" />
    </svg>
  );
};

export type AppIconTileProps = {
  name: OS27IconName;
  size: number;
  iconStyle?: IconStyle;
};

export const AppIconTile: React.FC<AppIconTileProps> = ({
  name,
  size,
  iconStyle = "os27",
}) => {
  if (iconStyle === "os27") {
    return (
      <Img
        src={staticFile(OS27_ICON_PATHS[name])}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          flexShrink: 0,
        }}
      />
    );
  }

  const spec = NEUTRAL_STYLES[name];
  const innerSize = Math.round(size * 0.84);
  const radius = Math.round(innerSize * 0.24);

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: innerSize,
          height: innerSize,
          borderRadius: radius,
          background: spec.bg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow:
            "inset 0 1px 0.5px rgba(255, 255, 255, 0.55), 0 0 0 0.5px rgba(0, 0, 0, 0.14), 0 6px 14px rgba(0, 0, 0, 0.22)",
        }}
      >
        {renderNeutralGlyph(spec.glyph, spec.fg, innerSize)}
      </div>
    </div>
  );
};

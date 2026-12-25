import React, { useId } from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { ONEUI_FONT_FAMILY } from "../fonts";
import { PHONE_HEIGHT, PHONE_WIDTH } from "./Phone";
import { NowPlayingInfo } from "./shared";

export const ONEUI_SCREEN_RADIUS = 98;
const BEZEL = 20;

export type OneUIPhoneProps = {
  time: string;
  batteryPercent: number;
  darkText?: boolean;
  nowPlaying?: NowPlayingInfo;
  children: React.ReactNode;
};

const OneUIWifiIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={44} height={32} viewBox="0 0 44 32" fill="none">
    <path
      d="M2.5 11.4C10.8 3.6 24.2 3.6 32.5 11.4"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M8.2 17.6C13.3 12.8 21.7 12.8 26.8 17.6"
      stroke={color}
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M13.8 22.8C15.9 20.9 19.1 20.9 21.2 22.8L17.5 27L13.8 22.8Z"
      fill={color}
    />
    <path d="M31.5 21L34.5 16L37.5 21H31.5Z" fill={color} />
    <path d="M36.5 23L39.5 28L42.5 23H36.5Z" fill={color} opacity="0.55" />
  </svg>
);

const OneUISignalIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={34} height={28} viewBox="0 0 34 28" fill="none">
    <rect x="1.5" y="18.5" width="5.2" height="7.5" rx="1.6" fill={color} />
    <rect x="9.9" y="13.5" width="5.2" height="12.5" rx="1.6" fill={color} />
    <rect x="18.3" y="8.2" width="5.2" height="17.8" rx="1.6" fill={color} />
    <rect x="26.7" y="3" width="5.2" height="23" rx="1.6" fill={color} />
  </svg>
);

const OneUIBatteryPill: React.FC<{
  percent: number;
  darkText: boolean;
}> = ({ percent, darkText }) => {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const pillClipId = `oneui-bat-pill-${safeId}`;
  const fillClipId = `oneui-bat-fill-${safeId}`;
  const clamped = Math.max(10, Math.min(100, percent));
  const fillWidth = (68 * clamped) / 100;
  const trackBg = darkText ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.34)";
  const fillBg = darkText ? "#161618" : "#FFFFFF";
  const textOnFill = darkText ? "#FFFFFF" : "#111113";
  const label = `${Math.round(percent)}`;

  return (
    <svg width={68} height={34} viewBox="0 0 68 34" fill="none">
      <defs>
        <clipPath id={pillClipId}>
          <rect x="0" y="0" width="68" height="34" rx="17" />
        </clipPath>
        <clipPath id={fillClipId}>
          <rect x="0" y="0" width={fillWidth} height="34" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="68" height="34" rx="17" fill={trackBg} />
      <g clipPath={`url(#${pillClipId})`}>
        <rect x="0" y="0" width={fillWidth} height="34" fill={fillBg} />
        <text
          x="34"
          y="17.5"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={ONEUI_FONT_FAMILY}
          fontSize="22"
          fontWeight="700"
          letterSpacing="-0.03em"
          fill={fillBg}
        >
          {label}
        </text>
        <text
          x="34"
          y="17.5"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={ONEUI_FONT_FAMILY}
          fontSize="22"
          fontWeight="700"
          letterSpacing="-0.03em"
          fill={textOnFill}
          clipPath={`url(#${fillClipId})`}
        >
          {label}
        </text>
      </g>
    </svg>
  );
};

const NowBarMusicPill: React.FC<{
  nowPlaying: NowPlayingInfo;
  frame: number;
  darkText: boolean;
}> = ({ nowPlaying, frame, darkText }) => (
  <div
    style={{
      height: 38,
      borderRadius: 19,
      padding: "4px 12px 4px 4px",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: 8,
      backgroundColor: darkText ? "rgba(22, 22, 28, 0.90)" : "#1A1B20",
      boxShadow: darkText
        ? "inset 0 0 0 1px rgba(0, 0, 0, 0.12)"
        : "inset 0 0 0 1px rgba(255, 255, 255, 0.14)",
    }}
  >
    <div
      style={{
        width: 30,
        height: 30,
        borderRadius: 15,
        overflow: "hidden",
        flexShrink: 0,
        backgroundColor: nowPlaying.accentColor ?? "#387AFF",
      }}
    >
      {nowPlaying.coverSrc ? (
        <Img
          src={staticFile(nowPlaying.coverSrc)}
          style={{ width: 30, height: 30, objectFit: "cover" }}
        />
      ) : null}
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 2.5,
        height: 18,
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            width: 3,
            borderRadius: 1.5,
            backgroundColor: "#FFFFFF",
            height: 6 + 10 * (0.5 + 0.5 * Math.sin(frame * 0.28 + i * 1.4)),
          }}
        />
      ))}
    </div>
  </div>
);

export const OneUIPhone: React.FC<OneUIPhoneProps> = ({
  time,
  batteryPercent,
  darkText = false,
  nowPlaying,
  children,
}) => {
  const frame = useCurrentFrame();
  const fg = darkText ? "#141416" : "#FFFFFF";

  return (
    <div
      style={{
        position: "absolute",
        left: -BEZEL,
        top: -BEZEL,
        width: PHONE_WIDTH + BEZEL * 2,
        height: PHONE_HEIGHT + BEZEL * 2,
        borderRadius: ONEUI_SCREEN_RADIUS + BEZEL,
        backgroundColor: "#050506",
        boxShadow:
          "0 0 0 2px #1B1C1F, 0 0 0 7px #4E5056, 0 0 0 8.5px #767982, 0 0 0 10px #25262A",
        fontFamily: ONEUI_FONT_FAMILY,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 6,
          left: (PHONE_WIDTH + BEZEL * 2 - 112) / 2,
          width: 112,
          height: 4,
          borderRadius: 2,
          backgroundColor: "#16171A",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -13,
          top: 470,
          width: 5,
          height: 220,
          borderRadius: "0 3px 3px 0",
          background: "linear-gradient(180deg, #5C5E64 0%, #383A3F 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -13,
          top: 760,
          width: 5,
          height: 118,
          borderRadius: "0 3px 3px 0",
          background: "linear-gradient(180deg, #5C5E64 0%, #383A3F 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: BEZEL,
          borderRadius: ONEUI_SCREEN_RADIUS,
          overflow: "hidden",
          backgroundColor: "#000000",
        }}
      >
        {children}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 116,
            padding: "0 52px",
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: fg,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span
              style={{
                fontSize: 36,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {time}
            </span>
            {nowPlaying ? (
              <NowBarMusicPill
                nowPlaying={nowPlaying}
                frame={frame}
                darkText={darkText}
              />
            ) : null}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <OneUIWifiIcon color={fg} />
            <OneUISignalIcon color={fg} />
            <OneUIBatteryPill percent={batteryPercent} darkText={darkText} />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 30,
            left: (PHONE_WIDTH - 56) / 2,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: "#000000",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 12,
              borderRadius: 16,
              background:
                "radial-gradient(circle at 38% 35%, #263147 0%, #0D1119 52%, #000000 100%)",
              boxShadow: "inset 0 0 0 1.5px rgba(140, 170, 230, 0.14)",
            }}
          >
            <div
              style={{
                position: "absolute",
                width: 5,
                height: 5,
                left: 10,
                top: 9,
                borderRadius: 3,
                backgroundColor: "rgba(255,255,255,0.22)",
              }}
            />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            bottom: 18,
            left: (PHONE_WIDTH - 316) / 2,
            width: 316,
            height: 9,
            borderRadius: 4.5,
            backgroundColor: darkText
              ? "rgba(0, 0, 0, 0.50)"
              : "rgba(255, 255, 255, 0.72)",
          }}
        />
      </div>
    </div>
  );
};

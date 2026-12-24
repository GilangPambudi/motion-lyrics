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
  <svg width={42} height={32} viewBox="0 0 42 32" fill="none">
    <path
      d="M4 11.4C13.6 2.8 28.4 2.8 38 11.4"
      stroke={color}
      strokeWidth="4.0"
      strokeLinecap="round"
    />
    <path
      d="M11 18.2C16.6 13 25.4 13 31 18.2"
      stroke={color}
      strokeWidth="4.0"
      strokeLinecap="round"
    />
    <path
      d="M16.8 23.6C19.2 21.4 22.8 21.4 25.2 23.6L21 28.6L16.8 23.6Z"
      fill={color}
    />
  </svg>
);

const OneUISignalIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={40} height={32} viewBox="0 0 40 32" fill="none">
    <rect x="2" y="20" width="6.2" height="9" rx="2.4" fill={color} />
    <rect x="11.6" y="14.5" width="6.2" height="14.5" rx="2.4" fill={color} />
    <rect x="21.2" y="9" width="6.2" height="20" rx="2.4" fill={color} />
    <rect x="30.8" y="3.5" width="6.2" height="25.5" rx="2.4" fill={color} />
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
  const fillWidth = (76 * clamped) / 100;
  const trackBg = darkText ? "rgba(0,0,0,0.22)" : "rgba(255,255,255,0.34)";
  const fillBg = darkText ? "#161618" : "#FFFFFF";
  const textOnFill = darkText ? "#FFFFFF" : "#111113";
  const label = `${Math.round(percent)}`;

  return (
    <svg width={76} height={38} viewBox="0 0 76 38" fill="none">
      <defs>
        <clipPath id={pillClipId}>
          <rect x="0" y="0" width="76" height="38" rx="19" />
        </clipPath>
        <clipPath id={fillClipId}>
          <rect x="0" y="0" width={fillWidth} height="38" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="76" height="38" rx="19" fill={trackBg} />
      <g clipPath={`url(#${pillClipId})`}>
        <rect x="0" y="0" width={fillWidth} height="38" fill={fillBg} />
        <text
          x="38"
          y="19.5"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={ONEUI_FONT_FAMILY}
          fontSize="27"
          fontWeight="800"
          letterSpacing="-0.04em"
          fill={fillBg}
        >
          {label}
        </text>
        <text
          x="38"
          y="19.5"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily={ONEUI_FONT_FAMILY}
          fontSize="27"
          fontWeight="800"
          letterSpacing="-0.04em"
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
}> = ({ nowPlaying, frame }) => (
  <div
    style={{
      height: 48,
      borderRadius: 24,
      padding: "5px 14px 5px 5px",
      boxSizing: "border-box",
      display: "flex",
      alignItems: "center",
      gap: 10,
      backgroundColor: "#111215",
      boxShadow: "inset 0 0 0 1.5px rgba(255, 255, 255, 0.14)",
    }}
  >
    <div
      style={{
        width: 38,
        height: 38,
        borderRadius: 19,
        overflow: "hidden",
        flexShrink: 0,
        backgroundColor: nowPlaying.accentColor ?? "#387AFF",
      }}
    >
      {nowPlaying.coverSrc ? (
        <Img
          src={staticFile(nowPlaying.coverSrc)}
          style={{ width: 38, height: 38, objectFit: "cover" }}
        />
      ) : null}
    </div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 3,
        height: 22,
      }}
    >
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          style={{
            width: 4,
            borderRadius: 2,
            backgroundColor: "#FFFFFF",
            height: 8 + 12 * (0.5 + 0.5 * Math.sin(frame * 0.28 + i * 1.4)),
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
            height: 108,
            padding: "0 58px",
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
                fontSize: 39,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                lineHeight: 1,
              }}
            >
              {time}
            </span>
            {nowPlaying ? (
              <NowBarMusicPill nowPlaying={nowPlaying} frame={frame} />
            ) : null}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <OneUIWifiIcon color={fg} />
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  letterSpacing: "-0.04em",
                  lineHeight: 1,
                }}
              >
                5G
              </span>
              <OneUISignalIcon color={fg} />
            </div>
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

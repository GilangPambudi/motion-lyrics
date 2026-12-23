import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AppIconTile } from "../AppIconTile";
import { POPPINS_FONT_FAMILY } from "../fonts";
import {
  GoogleSearchSceneConfig,
  IconStyle,
  NotesSceneConfig,
} from "../types";
import {
  estimateWidth,
  joinWords,
  path,
  PUSH,
  ramp,
  REFRAME,
  splitLines,
  SWING,
} from "./motion";
import { Phone, PHONE_HEIGHT, PHONE_WIDTH } from "./Phone";
import { Stage } from "./Stage";
import { useTheme } from "./theme";

const NOTE_LEFT = 60;
const NOTE_SIZE = 84;
const NOTE_LINE = 116;
const NOTE_TOP = 470;
const QUERY_LEFT = 158;
const QUERY_SIZE = 40;
const PILL_TOP = 920;
const PILL_HEIGHT = 124;
const APP_STEP = PHONE_WIDTH + 70;

const glassButton: React.CSSProperties = {
  position: "absolute",
  height: 122,
  borderRadius: 61,
  backgroundColor: "#1C1C1E",
  boxShadow: "inset 0 0 0 2px rgba(255, 255, 255, 0.1)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 44,
};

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
  const [base, upper, middle, lower] = wallpaper.map((color, i) =>
    wallpaperGradient && i < 3 ? `url(#wallpaper-${i})` : color
  );
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1080 2340"
      preserveAspectRatio="none"
      style={{ position: "absolute", inset: 0 }}
    >
      <defs>
        {wallpaper.slice(0, 3).map((color, i) => (
          <linearGradient
            key={i}
            id={`wallpaper-${i}`}
            x1="0"
            y1="0"
            x2="0.25"
            y2={i === 0 ? 0.35 : 0.55}
          >
            <stop offset="0" stopColor={color} />
            <stop offset="1" stopColor={wallpaper[i + 1]} />
          </linearGradient>
        ))}
      </defs>
      <rect width="1080" height="2340" fill={base} />
      <path d="M0 520C300 260 700 900 1080 560V2340H0Z" fill={upper} />
      <path d="M0 1120C360 820 640 1480 1080 1090V2340H0Z" fill={middle} />
      <path d="M0 1700C320 1420 720 2020 1080 1640V2340H0Z" fill={lower} />
    </svg>
  );
};

const NotesApp: React.FC<{ config: NotesSceneConfig; frame: number; fps: number }> = ({
  config,
  frame,
  fps,
}) => {
  const lines = splitLines(config.words);
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000" }}>
      <div style={{ ...glassButton, left: 44, top: 176, width: 122 }}>
        <Stroke d="M14.5 5L8 12L14.5 19" />
      </div>
      <div style={{ ...glassButton, right: 44, top: 176, width: 236 }}>
        <Stroke d="M12 15V4M8 7.5L12 3.5L16 7.5M7 11H5.5V20.5H18.5V11H17" />
        <Stroke d="M5 12H5.01M12 12H12.01M19 12H19.01" />
      </div>
      <div
        style={{
          position: "absolute",
          top: 366,
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 36,
          color: "#8E8E93",
        }}
      >
        {config.statusDate} at {config.statusTime}
      </div>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: NOTE_LEFT,
            top: NOTE_TOP + i * NOTE_LINE,
            fontSize: NOTE_SIZE,
            lineHeight: `${NOTE_LINE}px`,
            fontWeight: 700,
            letterSpacing: "-0.02em",
            whiteSpace: "pre",
            color: "#FFFFFF",
          }}
        >
          {line.map((word, j) => (
            <span
              key={j}
              style={{ opacity: ramp(frame, word.startSec * fps - 3, 13) }}
            >
              {word.text + (j < line.length - 1 ? " " : "")}
            </span>
          ))}
        </div>
      ))}
      <div style={{ ...glassButton, left: 44, bottom: 96, width: 380 }}>
        <Stroke d="M12 21A9 9 0 1 0 12 3A9 9 0 0 0 12 21M8 12.2L11 15L16 9.5" />
        <Stroke d="M19 11L11.5 18.5A4.5 4.5 0 0 1 5 12L12.5 4.5A3 3 0 0 1 17 9L9.8 16.2A1.5 1.5 0 0 1 7.6 14L14 7.6" />
        <Stroke d="M12 21A9 9 0 1 0 12 3A9 9 0 0 0 12 21M9 15L9.6 12.4L14.5 7.5L16.5 9.5L11.6 14.4Z" />
      </div>
      <div style={{ ...glassButton, right: 44, bottom: 96, width: 122 }}>
        <Stroke
          color="#FFD600"
          d="M19 12V19A1.5 1.5 0 0 1 17.5 20.5H5.5A1.5 1.5 0 0 1 4 19V7A1.5 1.5 0 0 1 5.5 5.5H12M10 14.5L10.6 11.8L18.5 4L20.5 6L12.7 13.9Z"
        />
      </div>
    </div>
  );
};

export const GOOGLE_LETTERS: Array<[string, string]> = [
  ["G", "#4285F4"],
  ["o", "#EA4335"],
  ["o", "#FBBC05"],
  ["g", "#4285F4"],
  ["l", "#34A853"],
  ["e", "#EA4335"],
];

const SafariApp: React.FC<{
  config: GoogleSearchSceneConfig;
  frame: number;
  fps: number;
}> = ({ config, frame, fps }) => {
  const start = config.typingStartSec * fps;
  const step =
    ((config.typingEndSec - config.typingStartSec) * fps) /
    config.queryText.length;
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#FFFFFF" }}>
      <div
        style={{
          position: "absolute",
          top: 190,
          left: 56,
          right: 56,
          display: "flex",
          alignItems: "center",
          gap: 44,
          fontSize: 34,
          fontWeight: 500,
          color: "#5F6368",
        }}
      >
        <Stroke color="#5F6368" size={62} d="M4 7H20M4 12H20M4 17H20" />
        <span style={{ color: "#1A73E8" }}>All</span>
        <span>Images</span>
        <div
          style={{
            marginLeft: "auto",
            width: 84,
            height: 84,
            borderRadius: 42,
            backgroundColor: "#E8EAED",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 640,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: POPPINS_FONT_FAMILY,
          fontWeight: 500,
          fontSize: 176,
          letterSpacing: "-0.05em",
        }}
      >
        {GOOGLE_LETTERS.map(([letter, color], i) => (
          <span key={i} style={{ color }}>
            {letter}
          </span>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: 56,
          top: PILL_TOP,
          width: 968,
          height: PILL_HEIGHT,
          borderRadius: PILL_HEIGHT / 2,
          backgroundColor: "#FFFFFF",
          border: "2px solid #DADCE0",
          boxSizing: "border-box",
        }}
      />
      <div style={{ position: "absolute", left: 92, top: PILL_TOP + 38 }}>
        <Stroke
          color="#5F6368"
          size={48}
          d="M10.5 17A6.5 6.5 0 1 0 10.5 4A6.5 6.5 0 0 0 10.5 17M15.5 15.5L20 20"
        />
      </div>
      <div style={{ position: "absolute", right: 90, top: PILL_TOP + 36 }}>
        <Stroke
          color="#4285F4"
          size={52}
          d="M12 14.5A3 3 0 0 0 15 11.5V6.5A3 3 0 0 0 9 6.5V11.5A3 3 0 0 0 12 14.5M6 11.5A6 6 0 0 0 18 11.5M12 17.5V21"
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: QUERY_LEFT,
          top: PILL_TOP,
          lineHeight: `${PILL_HEIGHT}px`,
          fontSize: QUERY_SIZE,
          color: "#1F1F1F",
          whiteSpace: "pre",
        }}
      >
        {Array.from(config.queryText).map((char, i) => (
          <span key={i} style={{ opacity: ramp(frame, start + i * step, 3) }}>
            {char}
          </span>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: 1096,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: 28,
          fontSize: 34,
          color: "#3C4043",
        }}
      >
        {["Google Search", "I'm Feeling Lucky"].map((label) => (
          <span
            key={label}
            style={{
              padding: "24px 38px",
              borderRadius: 16,
              backgroundColor: "#F8F9FA",
            }}
          >
            {label}
          </span>
        ))}
      </div>
      <div
        style={{
          ...glassButton,
          left: 44,
          right: 44,
          bottom: 92,
          height: 132,
          borderRadius: 66,
          backgroundColor: "#F2F2F7",
          boxShadow: "inset 0 0 0 2px rgba(0, 0, 0, 0.06)",
          justifyContent: "space-between",
          padding: "0 48px",
          fontSize: 46,
          color: "#000000",
        }}
      >
        <Stroke color="#000000" d="M14.5 5L8 12L14.5 19" />
        <span>{config.domain}</span>
        <Stroke color="#000000" d="M19 12A7 7 0 1 1 16.5 6.6M16.8 3.5V7H13.3" />
      </div>
    </div>
  );
};

const NotificationBanner: React.FC<{
  config: GoogleSearchSceneConfig;
  frame: number;
  start: number;
  iconStyle?: IconStyle;
}> = ({ config, frame, start, iconStyle }) => {
  const enter = ramp(frame, start, 13, SWING);
  return (
    <div
      style={{
        position: "absolute",
        left: 22,
        top: 158,
        width: 1036,
        height: 196,
        borderRadius: 72,
        transform: `translateY(${-390 * (1 - enter)}px)`,
        backgroundColor: "rgba(37, 37, 40, 0.86)",
        backdropFilter: "blur(48px) saturate(160%)",
        boxShadow: "inset 0 0 0 2px rgba(255, 255, 255, 0.14)",
        display: "flex",
        alignItems: "center",
        padding: "0 42px 0 38px",
        boxSizing: "border-box",
        gap: 32,
        color: "#FFFFFF",
      }}
    >
      <AppIconTile name="messages" size={112} iconStyle={iconStyle} />
      <div style={{ flex: 1, fontSize: 43, lineHeight: "56px" }}>
        <div style={{ fontWeight: 600 }}>{config.notification.sender}</div>
        <div>{config.notification.message}</div>
      </div>
      <span
        style={{
          alignSelf: "flex-start",
          marginTop: 44,
          fontSize: 36,
          color: "rgba(235, 235, 245, 0.6)",
        }}
      >
        {config.notification.timeLabel}
      </span>
    </div>
  );
};

export type PhoneWorldProps = {
  notes: NotesSceneConfig;
  google: GoogleSearchSceneConfig;
  iconStyle?: IconStyle;
  exitFrame: number;
};

export const PhoneWorld: React.FC<PhoneWorldProps> = ({
  notes,
  google,
  iconStyle,
  exitFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { wallpaper } = useTheme();

  const lines = splitLines(notes.words);
  const lineStart = (i: number) => lines[i][0].startSec * fps;
  const lineWidth = (i: number) =>
    estimateWidth(joinWords(lines[i]), NOTE_SIZE, "ui");
  const lineY = (i: number) => NOTE_TOP + (i + 0.5) * NOTE_LINE;
  const last = lines.length - 1;

  const swipe = (notes.transitionOutSec ?? notes.endSec - 0.45) * fps - 6;
  const typing = google.typingStartSec * fps;
  const typingEnd = google.typingEndSec * fps;
  const alert = google.notification.appearSec * fps;
  const queryWidth = estimateWidth(google.queryText, QUERY_SIZE, "ui") * 0.94;
  const pillY = PILL_TOP + PILL_HEIGHT / 2;
  const hold = Math.max(50, exitFrame - alert + 8);

  const aimX = path(frame, 540, [
    [1, 15, 330, PUSH],
    [16, 28, NOTE_LEFT + lineWidth(0) * 0.56],
    ...lines.slice(1, last).map((_, i): [number, number, number] => [
      lineStart(i + 1) - 5,
      26,
      NOTE_LEFT + lineWidth(i + 1) * 0.52,
    ]),
    [lineStart(last) - 8, 20, 360],
    [lineStart(last) + 8, 34, NOTE_LEFT + lineWidth(last) * 0.72],
    [swipe - 6, 26, 540],
    [typing, 24, 360, PUSH],
    [typing + 24, typingEnd - typing - 18, QUERY_LEFT + queryWidth * 0.86],
    [alert - 8, 24, 318, REFRAME],
    [alert + 4, hold, 298, PUSH],
  ]);
  const aimY = path(frame, PHONE_HEIGHT / 2, [
    [1, 15, lineY(0), PUSH],
    ...lines.slice(1).map((_, i): [number, number, number] => [
      lineStart(i + 1) - 5,
      24,
      lineY(i + 1),
    ]),
    [swipe - 6, 26, 1130],
    [typing, 26, pillY - 30, PUSH],
    [alert - 8, 24, 250, REFRAME],
  ]);
  const scale = path(frame, 0.8, [
    [1, 15, Math.min(1.62, 960 / lineWidth(0)), PUSH],
    [lineStart(1) - 5, 26, Math.min(1.62, 930 / lineWidth(1))],
    [lineStart(last) - 8, 24, 1.66],
    [swipe - 6, 26, 0.84],
    [typing, 24, 1.5, PUSH],
    [typing + 26, 40, 1.95],
    [alert - 8, 24, 1.9, REFRAME],
    [alert + 4, hold, 2.14, PUSH],
  ]);
  const rotateY = path(frame, 0, [
    [1, 15, 11, PUSH],
    [15, 28, -8],
    [lineStart(last) - 8, 32, 8],
    [swipe - 6, 20, -11],
    [swipe + 13, 28, 2],
    [typing, 24, 7, PUSH],
    [typing + 26, 32, -8],
    [alert - 8, 26, -3, REFRAME],
    [alert + 4, hold, 9, PUSH],
  ]);
  const rotateX = path(frame, 0, [
    [lineStart(1) - 5, 28, 6],
    [swipe - 6, 24, 0],
    [typing + 26, 30, 5],
    [alert - 8, 22, -2, REFRAME],
  ]);

  const exit = Math.pow(Math.max(0, (frame - exitFrame) / 7), 3) * 4000;

  const switched = ramp(frame, swipe, 36, SWING);
  const cardScale = path(frame, 1, [
    [swipe - 3, 13, 0.92],
    [swipe + 19, 16, 1],
  ]);
  const cardRadius = switched >= 1 || switched <= 0 ? 156 : 110;
  const card = (i: number): React.CSSProperties => ({
    position: "absolute",
    left: i * APP_STEP,
    top: 0,
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    borderRadius: cardRadius,
    overflow: "hidden",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: wallpaper[0] }}>
      <div
        style={{
          position: "absolute",
          left: -270,
          top: -480,
          width: 1620,
          height: 2880,
          transform: `translate(${(540 - aimX) * 0.35}px, ${(1170 - aimY) * 0.35 - exit}px) scale(${1 + (scale - 0.8) * 0.45})`,
        }}
      >
        <Wallpaper />
      </div>
      <Stage
        perspective={1150}
        screenY={960 - exit}
        aimX={aimX}
        aimY={aimY}
        scale={scale}
        rotateX={rotateX}
        rotateY={rotateY}
      >
        <Phone
          time={notes.statusTime}
          batteryPercent={notes.batteryPercent}
          darkText={switched > 0.5}
        >
          <Wallpaper />
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `scale(${cardScale}) translateX(${-APP_STEP * switched}px)`,
            }}
          >
            {switched < 1 ? (
              <div style={card(0)}>
                <NotesApp config={notes} frame={frame} fps={fps} />
              </div>
            ) : null}
            {switched > 0 ? (
              <div style={card(1)}>
                <SafariApp config={google} frame={frame} fps={fps} />
              </div>
            ) : null}
          </div>
          <NotificationBanner
            config={google}
            frame={frame}
            start={alert - 2}
            iconStyle={iconStyle}
          />
        </Phone>
      </Stage>
    </AbsoluteFill>
  );
};

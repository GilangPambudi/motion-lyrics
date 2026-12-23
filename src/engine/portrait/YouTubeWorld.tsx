import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HANDWRITING_FONT_FAMILY, UI_FONT_FAMILY } from "../fonts";
import { YouTubeSceneConfig } from "../types";
import {
  estimateWidth,
  FALL,
  GLIDE,
  path,
  ramp,
  SWING,
} from "./motion";
import { Phone, PHONE_WIDTH } from "./Phone";
import { Stage } from "./Stage";
import { useTheme } from "./theme";

const VIDEO_TOP = 332;
const VIDEO_HEIGHT = 608;
const PILL_LEFT = 132;
const PILL_WIDTH = 770;
const PILL_TOP = 176;
const PILL_HEIGHT = 112;
const QUERY_SIZE = 48;

export const parseClock = (value: string): number =>
  value
    .trim()
    .split(":")
    .reduce((total, part) => total * 60 + Number(part), 0);

export const formatClock = (seconds: number): string => {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

const splitRows = (text: string): string[] => {
  const words = text.split(" ");
  let best = 1;
  for (let i = 1; i < words.length; i++) {
    const gap = (n: number) =>
      Math.abs(words.slice(0, n).join(" ").length - words.slice(n).join(" ").length);
    if (gap(i) < gap(best)) {
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
};

export const SearchText: React.FC<{
  text: string;
  frame: number;
  start: number;
  end: number;
  size?: number;
  left?: number;
  height?: number;
  room?: number;
}> = ({
  text,
  frame,
  start,
  end,
  size = QUERY_SIZE,
  left = 44,
  height = PILL_HEIGHT,
  room = PILL_WIDTH - 300,
}) => {
  const step = (end - start) / text.length;
  const typed = Math.max(0, Math.min(text.length, (frame - start) / step));
  const whole = Math.floor(typed);
  const width =
    estimateWidth(text.slice(0, whole), size, "ui") +
    estimateWidth(text.slice(whole, whole + 1), size, "ui") * (typed - whole);
  const scroll = Math.max(0, width * 0.94 - room);
  let index = 0;
  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 0,
        lineHeight: `${height - 4}px`,
        fontSize: size,
        whiteSpace: "pre",
        color: "#FFFFFF",
        transform: `translateX(${-scroll}px)`,
      }}
    >
      {text.split(" ").map((word, w) => {
        const first = index;
        index += word.length + 1;
        return (
          <span
            key={w}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: ramp(frame, start + first * step - 6, 14),
            }}
          >
            {Array.from(word + " ").map((char, i) => (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  whiteSpace: "pre",
                  transform: `translateY(${0.23 * (1 - ramp(frame, start + (first + i) * step, 3))}em)`,
                }}
              >
                {char}
              </span>
            ))}
          </span>
        );
      })}
    </div>
  );
};

export type YouTubeWorldProps = {
  config: YouTubeSceneConfig;
  enterFrame: number;
  exitFrame: number;
};

export const YouTubeWorld: React.FC<YouTubeWorldProps> = ({
  config,
  enterFrame,
  exitFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();

  const typingStart = config.typingStartSec * fps;
  const typingEnd = config.typingEndSec * fps;
  const pull = config.zoomOutStartSec * fps - 6;
  const pillY = PILL_TOP + PILL_HEIGHT / 2;

  const slide = path(frame, 1700, [[enterFrame, 62, 0, GLIDE]]);
  const fall = 2350 * ramp(frame, exitFrame, 30, FALL);
  const queryEnd =
    PILL_LEFT + 44 + estimateWidth(config.searchQuery, QUERY_SIZE, "ui");
  const typedAim = Math.max(430, Math.min(600, queryEnd));
  const aimX = path(frame, 430, [
    [typingStart + 10, typingEnd - typingStart, typedAim, GLIDE],
    [pull, 44, 540, SWING],
  ]);
  const aimY = path(frame, pillY, [
    [pull, 46, VIDEO_TOP + VIDEO_HEIGHT / 2 + 90, SWING],
  ]);
  const scale = path(frame, 1.68, [
    [typingStart, typingEnd - typingStart, 1.78, GLIDE],
    [pull, 44, 1.12, SWING],
    [pull + 36, 72, 0.98, SWING],
  ]);
  const rotateY = path(frame, -15, [
    [enterFrame, 80, 0, GLIDE],
    [pull - 4, 40, -8, SWING],
    [pull + 37, 72, 12, SWING],
    [exitFrame, 30, 3, FALL],
  ]);
  const rotateX = path(frame, 8, [[enterFrame, 80, 0, GLIDE]]);

  const [clockStart, clockTotal] = (config.timestampDisplay ?? "2:14 / 3:18")
    .split("/")
    .map(parseClock);
  const clock = clockStart + Math.max(0, frame - pull) / fps;

  const rows = config.subtitles.flatMap((subtitle, i) => {
    const parts = splitRows(subtitle.text);
    const start = subtitle.startSec * fps;
    const end = Math.min(subtitle.endSec * fps, exitFrame) - 4;
    const step = (end - start) / subtitle.text.length;
    return parts.map((text, j) => ({
      text,
      start: start + (j === 0 ? 0 : (parts[0].length + 1) * step),
      step,
      line: i,
    }));
  });

  return (
    <Stage
      perspective={1050}
      screenX={540 + slide}
      screenY={path(frame, 1000, [[pull, 46, 900, SWING]]) + fall}
      aimX={aimX}
      aimY={aimY}
      scale={scale}
      rotateX={rotateX}
      rotateY={rotateY}
    >
      <Phone time="23:42" batteryPercent={64}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#0F0F0F",
            color: "#FFFFFF",
            fontFamily: UI_FONT_FAMILY,
          }}
        >
          <svg
            width="72"
            height="72"
            viewBox="0 0 24 24"
            fill="none"
            style={{ position: "absolute", left: 34, top: PILL_TOP + 20 }}
          >
            <path
              d="M14.5 5L8 12L14.5 19"
              stroke="#FFFFFF"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{
              position: "absolute",
              left: PILL_LEFT,
              top: PILL_TOP,
              width: PILL_WIDTH,
              height: PILL_HEIGHT,
              borderRadius: PILL_HEIGHT / 2,
              backgroundColor: "#272727",
              overflow: "hidden",
            }}
          >
            <SearchText
              text={config.searchQuery}
              frame={frame}
              start={typingStart}
              end={typingEnd}
            />
          </div>
          <div
            style={{
              position: "absolute",
              right: 44,
              top: PILL_TOP,
              width: PILL_HEIGHT,
              height: PILL_HEIGHT,
              borderRadius: PILL_HEIGHT / 2,
              backgroundColor: "#272727",
            }}
          >
            <svg width="112" height="112" viewBox="-6 -6 36 36" fill="none">
              <path
                d="M12 14.5A3 3 0 0 0 15 11.5V6.5A3 3 0 0 0 9 6.5V11.5A3 3 0 0 0 12 14.5M6 11.5A6 6 0 0 0 18 11.5M12 17.5V21"
                stroke="#FFFFFF"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 984 }}>
            <div style={{ fontSize: 52, fontWeight: 700, lineHeight: "66px" }}>
              {config.videoTitle}
            </div>
            <div style={{ marginTop: 14, fontSize: 35, color: "#AAAAAA" }}>
              {config.viewsLabel ?? "1.4M views"}
            </div>
            <div
              style={{
                marginTop: 40,
                display: "flex",
                alignItems: "center",
                gap: 26,
                fontSize: 42,
                fontWeight: 600,
              }}
            >
              <div
                style={{
                  width: 104,
                  height: 104,
                  borderRadius: 52,
                  backgroundColor: theme.avatar,
                  textAlign: "center",
                  lineHeight: "104px",
                  fontSize: 38,
                  overflow: "hidden",
                }}
              >
                {config.channelAvatarSrc ? (
                  <Img
                    src={staticFile(config.channelAvatarSrc)}
                    style={{ width: 104, height: 104, display: "block" }}
                  />
                ) : (
                  config.channelInitials
                )}
              </div>
              <span style={{ flex: 1 }}>
                {config.channelName ?? config.videoTitle.split(" - ")[0]}
              </span>
              <span
                style={{
                  padding: "24px 42px",
                  borderRadius: 50,
                  backgroundColor: "#F1F1F1",
                  color: "#0F0F0F",
                  fontSize: 38,
                }}
              >
                Subscribe
              </span>
            </div>
            <div style={{ marginTop: 40, display: "flex", gap: 20, fontSize: 36 }}>
              {["Like", "Share", "Save", "Remix"].map((label) => (
                <span
                  key={label}
                  style={{
                    padding: "24px 44px",
                    borderRadius: 48,
                    backgroundColor: "#272727",
                    fontWeight: 500,
                  }}
                >
                  {label}
                </span>
              ))}
            </div>
            <div
              style={{
                marginTop: 40,
                height: 196,
                borderRadius: 28,
                backgroundColor: "#272727",
                padding: "34px 36px",
                boxSizing: "border-box",
                fontSize: 38,
                fontWeight: 600,
              }}
            >
              Comments
              <div
                style={{
                  marginTop: 20,
                  fontSize: 35,
                  fontWeight: 400,
                  color: "#F1F1F1",
                }}
              >
                {config.comment ??
                  "This chorus hits differently on late-night drives."}
              </div>
            </div>
          </div>
        </div>
      </Phone>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: VIDEO_TOP,
          width: PHONE_WIDTH,
          height: VIDEO_HEIGHT,
          transform: "translateZ(2px)",
          background: theme.video,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 34,
            bottom: 26,
            fontFamily: UI_FONT_FAMILY,
            fontSize: 32,
            fontWeight: 500,
            color: "#FFFFFF",
            fontVariantNumeric: "tabular-nums",
            opacity: ramp(frame, pull, 1),
          }}
        >
          {formatClock(clock)} / {formatClock(clockTotal)}
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 8,
            backgroundColor: "rgba(255, 255, 255, 0.35)",
          }}
        >
          <div
            style={{
              width: `${(100 * clock) / clockTotal}%`,
              height: "100%",
              backgroundColor: "#FF0033",
            }}
          />
        </div>
      </div>
      {rows.map((row, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 0,
            top: VIDEO_TOP + 26 + (i + Math.max(0, 4 - rows.length) / 2) * 126,
            width: PHONE_WIDTH,
            textAlign: "center",
            fontFamily: HANDWRITING_FONT_FAMILY,
            fontSize: Math.min(118, 1640 / row.text.length),
            lineHeight: "126px",
            whiteSpace: "pre",
            color: "#FFFFFF",
            transform: `translateZ(${row.line === 0 ? 60 : 120}px)`,
          }}
        >
          {Array.from(row.text).map((char, j) => (
            <span
              key={j}
              style={{ opacity: ramp(frame, row.start + j * row.step, 3) }}
            >
              {char}
            </span>
          ))}
        </div>
      ))}
    </Stage>
  );
};

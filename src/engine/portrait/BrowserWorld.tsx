import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HANDWRITING_FONT_FAMILY, UI_FONT_FAMILY } from "../fonts";
import { estimateWidth, FALL, GLIDE, path, ramp, SWING } from "./motion";
import { Stroke } from "./PhoneWorld";
import { Stage } from "./Stage";
import { useTheme } from "./theme";
import { TrafficLights } from "./TrafficLights";
import {
  formatClock,
  parseClock,
  SearchText,
  YouTubeWorldProps,
} from "./YouTubeWorld";

const WINDOW = { width: 1760, height: 1320 };
const HEADER_Y = 118;
const PILL = { left: 226, width: 1040, height: 68 };
const QUERY_SIZE = 32;
const VIDEO = { left: 60, top: 180, width: 1640, height: 860 };

export const BrowserWorld: React.FC<YouTubeWorldProps> = ({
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

  const queryWidth = estimateWidth(config.searchQuery, QUERY_SIZE, "ui") * 0.94;
  const queryZoom = Math.min(2.6, 1500 / queryWidth);
  const queryLeft = PILL.left + 34;

  const slide = path(frame, 2500, [[enterFrame, 62, 0, GLIDE]]);
  const fall = 1500 * ramp(frame, exitFrame, 30, FALL);
  const aimX = path(frame, queryLeft + Math.min(300, queryWidth * 0.5), [
    [typingStart + 10, typingEnd - typingStart, queryLeft + queryWidth * 0.5, GLIDE],
    [pull, 44, WINDOW.width / 2, SWING],
  ]);
  const aimY = path(frame, HEADER_Y + 40, [
    [typingStart, typingEnd - typingStart, HEADER_Y + 22, GLIDE],
    [pull, 46, 560, SWING],
  ]);
  const scale = path(frame, queryZoom * 0.9, [
    [typingStart, typingEnd - typingStart, queryZoom, GLIDE],
    [pull, 44, 1.12, SWING],
    [pull + 36, 72, 0.97, SWING],
  ]);
  const rotateY = path(frame, -17, [
    [enterFrame, 80, 0, GLIDE],
    [pull - 4, 40, -9, SWING],
    [pull + 37, 72, 13, SWING],
    [exitFrame, 30, 3, FALL],
  ]);
  const rotateX = path(frame, 8, [[enterFrame, 80, 0, GLIDE]]);

  const [clockStart, clockTotal] = (config.timestampDisplay ?? "2:14 / 3:18")
    .split("/")
    .map(parseClock);
  const clock = clockStart + Math.max(0, frame - pull) / fps;

  return (
    <Stage
      perspective={1250}
      screenX={960 + slide}
      screenY={540 + fall}
      aimX={aimX}
      aimY={aimY}
      scale={scale}
      rotateX={rotateX}
      rotateY={rotateY}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          ...WINDOW,
          borderRadius: 30,
          overflow: "hidden",
          backgroundColor: "#0F0F0F",
          color: "#FFFFFF",
          fontFamily: UI_FONT_FAMILY,
        }}
      >
        <div
          style={{
            height: 60,
            padding: "0 26px",
            display: "flex",
            alignItems: "center",
            backgroundColor: "#2C2C2E",
          }}
        >
          <TrafficLights size={17} />
        </div>
        <div style={{ position: "absolute", left: 60, top: HEADER_Y - 21 }}>
          <Stroke size={42} d="M4 7H20M4 12H20M4 17H20" />
        </div>
        <svg
          width="66"
          height="46"
          viewBox="0 0 66 46"
          style={{ position: "absolute", left: 132, top: HEADER_Y - 23 }}
        >
          <rect width="66" height="46" rx="13" fill="#FF0033" />
          <path d="M26 13L45 23L26 33Z" fill="#FFFFFF" />
        </svg>
        <div
          style={{
            position: "absolute",
            left: PILL.left,
            top: HEADER_Y - PILL.height / 2,
            width: PILL.width,
            height: PILL.height,
            borderRadius: PILL.height / 2,
            boxShadow: "inset 0 0 0 2px #3A3A3D",
            overflow: "hidden",
          }}
        >
          <SearchText
            text={config.searchQuery}
            frame={frame}
            start={typingStart}
            end={typingEnd}
            size={QUERY_SIZE}
            left={34}
            height={PILL.height}
            room={PILL.width - 180}
          />
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              width: 104,
              height: PILL.height,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#272727",
            }}
          >
            <Stroke
              size={36}
              d="M10.5 17A6.5 6.5 0 1 0 10.5 4A6.5 6.5 0 0 0 10.5 17M15.5 15.5L20 20"
            />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            right: 60,
            top: HEADER_Y - 26,
            display: "flex",
            alignItems: "center",
            gap: 34,
          }}
        >
          <Stroke size={40} d="M12 5V19M5 12H19" />
          <Stroke
            size={40}
            d="M6 16.5V11A6 6 0 0 1 18 11V16.5L19.5 18H4.5ZM10 20.5H14"
          />
          <div
            style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: "#8E8E93" }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: VIDEO.left,
            right: VIDEO.left,
            top: VIDEO.top + VIDEO.height + 26,
          }}
        >
          <div style={{ fontSize: 40, fontWeight: 700, lineHeight: "50px" }}>
            {config.videoTitle}
          </div>
          <div
            style={{
              marginTop: 22,
              display: "flex",
              alignItems: "center",
              gap: 20,
              fontSize: 28,
              fontWeight: 600,
            }}
          >
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 36,
                backgroundColor: theme.avatar,
                textAlign: "center",
                lineHeight: "72px",
                overflow: "hidden",
              }}
            >
              {config.channelAvatarSrc ? (
                <Img
                  src={staticFile(config.channelAvatarSrc)}
                  style={{ width: 72, height: 72, display: "block" }}
                />
              ) : (
                config.channelInitials
              )}
            </div>
            <span>{config.channelName ?? config.videoTitle.split(" - ")[0]}</span>
            <span
              style={{
                marginLeft: 16,
                padding: "16px 30px",
                borderRadius: 34,
                backgroundColor: "#F1F1F1",
                color: "#0F0F0F",
                fontSize: 26,
              }}
            >
              Subscribe
            </span>
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          ...VIDEO,
          transform: "translateZ(2px)",
          background: theme.video,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 30,
            bottom: 24,
            fontFamily: UI_FONT_FAMILY,
            fontSize: 27,
            fontWeight: 500,
            color: "#FFFFFF",
            fontVariantNumeric: "tabular-nums",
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
      {config.subtitles.map((subtitle, i) => {
        const start = subtitle.startSec * fps;
        const end = Math.min(subtitle.endSec * fps, exitFrame) - 4;
        const step = (end - start) / subtitle.text.length;
        const top =
          VIDEO.top + VIDEO.height / 2 - 40 - config.subtitles.length * 115;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: VIDEO.left,
              top: top + i * 230,
              width: VIDEO.width,
              textAlign: "center",
              fontFamily: HANDWRITING_FONT_FAMILY,
              fontSize: Math.min(170, 2500 / subtitle.text.length),
              lineHeight: "230px",
              whiteSpace: "pre",
              color: "#FFFFFF",
              transform: `translateZ(${i === 0 ? 70 : 130}px)`,
            }}
          >
            {Array.from(subtitle.text).map((char, j) => (
              <span key={j} style={{ opacity: ramp(frame, start + j * step, 3) }}>
                {char}
              </span>
            ))}
          </div>
        );
      })}
    </Stage>
  );
};

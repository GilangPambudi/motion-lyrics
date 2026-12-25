import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  HANDWRITING_FONT_FAMILY,
  ONEUI_FONT_FAMILY,
  UI_FONT_FAMILY,
} from "../fonts";
import { PlatformStyle, YouTubeSceneConfig } from "../types";
import {
  estimateWidth,
  FALL,
  GLIDE,
  path,
  ramp,
  SWING,
} from "./motion";
import { OneUIPhone } from "./OneUIPhone";
import { Phone, PHONE_WIDTH } from "./Phone";
import { NowPlayingInfo } from "./shared";
import { Stage } from "./Stage";
import { useTheme } from "./theme";
import { YouTubeIcon } from "./YouTubeIcon";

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
  face?: "ui" | "oneui";
}> = ({
  text,
  frame,
  start,
  end,
  size = QUERY_SIZE,
  left = 44,
  height = PILL_HEIGHT,
  room = PILL_WIDTH - 300,
  face = "ui",
}) => {
  const step = (end - start) / text.length;
  const typed = Math.max(0, Math.min(text.length, (frame - start) / step));
  const whole = Math.floor(typed);
  const width =
    estimateWidth(text.slice(0, whole), size, face) +
    estimateWidth(text.slice(whole, whole + 1), size, face) * (typed - whole);
  const scroll = Math.max(0, width * 0.94 - room);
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
      {Array.from(text).map((char, i) => (
        <span key={i} style={{ opacity: frame >= start + i * step ? 1 : 0 }}>
          {char}
        </span>
      ))}
    </div>
  );
};

export type YouTubeWorldProps = {
  config: YouTubeSceneConfig;
  enterFrame: number;
  exitFrame: number;
  platform?: PlatformStyle;
  statusTime?: string;
  batteryPercent?: number;
  nowPlaying?: NowPlayingInfo;
};

export const YouTubeWorld: React.FC<YouTubeWorldProps> = ({
  config,
  enterFrame,
  exitFrame,
  platform,
  statusTime,
  batteryPercent,
  nowPlaying,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const oneui = platform === "oneui";
  const fontFamily = oneui ? ONEUI_FONT_FAMILY : UI_FONT_FAMILY;
  const widthFace = oneui ? "oneui" : "ui";

  const typingStart = config.typingStartSec * fps;
  const typingEnd = config.typingEndSec * fps;
  const pull = config.zoomOutStartSec * fps - 6;
  const pillY = PILL_TOP + PILL_HEIGHT / 2;

  const slide = path(frame, 1700, [[enterFrame, 62, 0, GLIDE]]);
  const fall = 2350 * ramp(frame, exitFrame, 30, FALL);
  const queryEnd =
    PILL_LEFT + 44 + estimateWidth(config.searchQuery, QUERY_SIZE, widthFace);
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
  const playedPct = Math.max(0, Math.min(100, (100 * clock) / clockTotal));
  const bufferedPct = Math.min(100, playedPct + 12);
  const controlsOpacity = ramp(frame, pull, 1);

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

  const oneuiScreen = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "#0F0F0F",
        color: "#FFFFFF",
        fontFamily,
      }}
    >
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        style={{ position: "absolute", left: 38, top: PILL_TOP + 24 }}
      >
        <path
          d="M19 12H5M12 19L5 12L12 5"
          stroke="#FFFFFF"
          strokeWidth="2.0"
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
          room={PILL_WIDTH - 132}
          face="oneui"
        />
        <svg
          width="44"
          height="44"
          viewBox="0 0 24 24"
          fill="none"
          style={{
            position: "absolute",
            right: 30,
            top: 34,
            opacity: frame > typingStart ? 1 : 0,
          }}
        >
          <path
            d="M18 6L6 18M6 6L18 18"
            stroke="#AAAAAA"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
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
        <svg width="112" height="112" viewBox="-12 -12 48 48" fill="none">
          <path
            d="M12 14C13.66 14 15 12.66 15 11V5C15 3.34 13.66 2 12 2C10.34 2 9 3.34 9 5V11C9 12.66 10.34 14 12 14ZM17.3 11C17.3 14 14.76 16.1 12 16.1C9.24 16.1 6.7 14 6.7 11H5C5 14.41 7.72 17.23 11 17.72V21H13V17.72C16.28 17.23 19 14.41 19 11H17.3Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
      <div style={{ position: "absolute", left: 40, right: 40, top: 974 }}>
        <div style={{ fontSize: 50, fontWeight: 700, lineHeight: "62px" }}>
          {config.videoTitle}
        </div>
        <div style={{ marginTop: 12, fontSize: 33, lineHeight: "42px" }}>
          <span style={{ color: "#AAAAAA" }}>
            {`${config.viewsLabel ?? "1.4M views"}  ·  ${config.publishedLabel ?? "2w ago"}  `}
          </span>
          <span style={{ color: "#F1F1F1", fontWeight: 500 }}>...more</span>
        </div>
        <div
          style={{
            marginTop: 32,
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 48,
              backgroundColor: theme.avatar,
              textAlign: "center",
              lineHeight: "96px",
              fontSize: 36,
              fontWeight: 600,
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {config.channelAvatarSrc ? (
              <Img
                src={staticFile(config.channelAvatarSrc)}
                style={{ width: 96, height: 96, display: "block" }}
              />
            ) : (
              config.channelInitials
            )}
          </div>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <span
              style={{
                fontSize: 39,
                fontWeight: 600,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {config.channelName ?? config.videoTitle.split(" - ")[0]}
            </span>
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              style={{ flexShrink: 0 }}
            >
              <path
                d="M12 3V14.55A4 4 0 1 0 14 18V7H19V3H12Z"
                fill="#AAAAAA"
              />
            </svg>
            <span
              style={{
                fontSize: 31,
                fontWeight: 400,
                color: "#AAAAAA",
                whiteSpace: "nowrap",
                flexShrink: 0,
              }}
            >
              {config.subscribersLabel ?? "4.2M"}
            </span>
          </div>
          <span
            style={{
              padding: "22px 38px",
              borderRadius: 48,
              backgroundColor: "#F1F1F1",
              color: "#0F0F0F",
              fontSize: 34,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            Subscribe
          </span>
        </div>
        <div
          style={{
            marginTop: 34,
            height: 90,
            width: 1040,
            display: "flex",
            gap: 18,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: 90,
              borderRadius: 45,
              backgroundColor: "#272727",
              display: "flex",
              alignItems: "center",
              padding: "0 30px",
              gap: 20,
              flexShrink: 0,
              fontSize: 33,
              fontWeight: 500,
            }}
          >
            <YouTubeIcon name="like" size={38} />
            <span>{config.likesLabel ?? "84K"}</span>
            <div
              style={{
                width: 2,
                height: 42,
                backgroundColor: "rgba(255,255,255,0.18)",
              }}
            />
            <YouTubeIcon name="dislike" size={38} />
          </div>
          <div
            style={{
              height: 90,
              borderRadius: 45,
              backgroundColor: "#272727",
              display: "flex",
              alignItems: "center",
              padding: "0 32px",
              gap: 14,
              flexShrink: 0,
              fontSize: 33,
              fontWeight: 500,
            }}
          >
            <YouTubeIcon name="share" size={36} />
            <span>Share</span>
          </div>
          <div
            style={{
              height: 90,
              borderRadius: 45,
              backgroundColor: "#272727",
              display: "flex",
              alignItems: "center",
              padding: "0 32px",
              gap: 14,
              flexShrink: 0,
              fontSize: 33,
              fontWeight: 500,
            }}
          >
            <YouTubeIcon name="sparkle" size={34} />
            <span>Remix</span>
          </div>
          <div
            style={{
              height: 90,
              borderRadius: 45,
              backgroundColor: "#272727",
              display: "flex",
              alignItems: "center",
              padding: "0 32px",
              gap: 14,
              flexShrink: 0,
              fontSize: 33,
              fontWeight: 500,
            }}
          >
            <YouTubeIcon name="download" size={36} />
            <span>Download</span>
          </div>
        </div>
        <div
          style={{
            marginTop: 34,
            height: 196,
            borderRadius: 28,
            backgroundColor: "#272727",
            padding: "28px 34px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontSize: 36, fontWeight: 600, color: "#FFFFFF" }}>
                Comments
              </span>
              <span style={{ fontSize: 33, fontWeight: 400, color: "#AAAAAA" }}>
                {config.commentsLabel ?? "4.8K"}
              </span>
            </div>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path
                d="M8 9L12 5L16 9M8 15L12 19L16 15"
                stroke="#AAAAAA"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div
            style={{
              marginTop: 22,
              display: "flex",
              alignItems: "center",
              gap: 22,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: "#3F3F3F",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 12A3.6 3.6 0 1 0 12 4.8A3.6 3.6 0 0 0 12 12ZM12 14.2C8.4 14.2 5.4 16 5.4 18.4V19.6H18.6V18.4C18.6 16 15.6 14.2 12 14.2Z"
                  fill="#B5B5B5"
                />
              </svg>
            </div>
            <div
              style={{
                fontSize: 32,
                fontWeight: 400,
                lineHeight: "42px",
                color: "#F1F1F1",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                flex: 1,
                minWidth: 0,
              }}
            >
              {config.comment ??
                "This chorus hits differently on late-night drives."}
            </div>
          </div>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1716,
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 440,
            background: theme.video,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(15,15,15,0.45)",
            }}
          />
          <div
            style={{
              position: "absolute",
              right: 24,
              bottom: 20,
              padding: "6px 14px",
              borderRadius: 10,
              backgroundColor: "rgba(0,0,0,0.78)",
              fontSize: 28,
              fontWeight: 600,
              color: "#FFFFFF",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            3:42
          </div>
        </div>
        <div
          style={{
            padding: "24px 40px 0",
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              backgroundColor: "#272727",
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 34,
                fontWeight: 600,
                color: "#D4D4D4",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {`Mix - ${config.videoTitle}`}
            </div>
            <div
              style={{
                marginTop: 6,
                fontSize: 27,
                color: "#888888",
              }}
            >
              YouTube Mix · Updated today
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const iosScreen = (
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
  );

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
      {oneui ? (
        <OneUIPhone
          time={statusTime ?? "23:42"}
          batteryPercent={batteryPercent ?? 64}
          nowPlaying={nowPlaying}
        >
          {oneuiScreen}
        </OneUIPhone>
      ) : (
        <Phone
          time={statusTime ?? "23:42"}
          batteryPercent={batteryPercent ?? 64}
        >
          {iosScreen}
        </Phone>
      )}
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
        {oneui ? (
          <>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 148,
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.62), transparent)",
                opacity: controlsOpacity,
              }}
            />
            <div
              style={{
                position: "absolute",
                top: 24,
                right: 30,
                display: "flex",
                alignItems: "center",
                gap: 34,
                color: "#FFFFFF",
                opacity: 0.9 * controlsOpacity,
              }}
            >
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path
                  d="M2 16.1A5 5 0 0 1 5.9 20M2 12.05A9 9 0 0 1 9.95 20M2 8V6A2 2 0 0 1 4 4H20A2 2 0 0 1 22 6V18A2 2 0 0 1 20 20H14M2 20H2.01"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <YouTubeIcon name="captions" size={36} />
              <YouTubeIcon name="settings" size={36} />
            </div>
            <div
              style={{
                position: "absolute",
                left: 28,
                bottom: 24,
                padding: "8px 18px",
                borderRadius: 24,
                backgroundColor: "rgba(0,0,0,0.38)",
                fontFamily,
                fontSize: 28,
                fontWeight: 500,
                fontVariantNumeric: "tabular-nums",
                opacity: controlsOpacity,
              }}
            >
              <span style={{ color: "#FFFFFF" }}>{formatClock(clock)}</span>
              <span style={{ color: "rgba(255,255,255,0.68)" }}>
                {` / ${formatClock(clockTotal)}`}
              </span>
            </div>
            <div
              style={{
                position: "absolute",
                right: 28,
                bottom: 24,
                color: "#FFFFFF",
                opacity: controlsOpacity,
              }}
            >
              <YouTubeIcon name="fullscreen" size={38} />
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                height: 8,
                backgroundColor: "rgba(255,255,255,0.25)",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${bufferedPct}%`,
                  backgroundColor: "rgba(255,255,255,0.45)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${playedPct}%`,
                  background:
                    "linear-gradient(90deg, #FF0033 0%, #FF0033 70%, #FF1966 88%, #FF2E93 100%)",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: `${playedPct}%`,
                  top: -7,
                  width: 22,
                  height: 22,
                  borderRadius: 11,
                  backgroundColor: "#FF1966",
                  transform: "translateX(-50%)",
                }}
              />
            </div>
          </>
        ) : (
          <>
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
                opacity: controlsOpacity,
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
          </>
        )}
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

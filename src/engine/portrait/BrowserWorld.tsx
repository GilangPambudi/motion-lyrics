import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  HANDWRITING_FONT_FAMILY,
  UI_FONT_FAMILY,
  WINDOWS_UI_FONT_FAMILY,
} from "../fonts";
import { PlatformStyle, YouTubeSceneConfig } from "../types";
import {
  estimateWidth,
  FALL,
  GLIDE,
  letterFrames,
  path,
  ramp,
  SWING,
} from "./motion";
import { Stroke } from "./shared";
import { Stage } from "./Stage";
import { useTheme } from "./theme";
import { TrafficLights } from "./TrafficLights";
import { WinCopilotIcon, WindowsCaptionButtons } from "./WindowsIcons";
import { YouTubeIcon, YouTubeIconName } from "./YouTubeIcon";
import {
  formatClock,
  parseClock,
  SearchText,
  YouTubeWorldProps,
} from "./YouTubeWorld";

const WINDOW = { width: 1760, height: 1320 };
const TAB_BAR_H = 54;
const TOOLBAR_H = 60;
const HEADER_Y = 102;
const PILL = { left: 380, width: 900, height: 60 };
const QUERY_SIZE = 26;
const PLAYER = { left: 0, top: 144, width: 1760, height: 780 };
const PICTURE_WIDTH = 1387;
const CONTROLS_HEIGHT = 88;
const SIDEBAR_LEFT = 1144;
const CHIP = "#272727";

const round = (size: number): React.CSSProperties => ({
  width: size,
  height: size,
  borderRadius: size / 2,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
});

const Header: React.FC<{
  query: string;
  frame: number;
  start: number;
  end: number;
  wordStarts?: number[];
  headerYOffset?: number;
  pillLeftOffset?: number;
}> = ({
  query,
  frame,
  start,
  end,
  wordStarts,
  headerYOffset = 0,
  pillLeftOffset = 0,
}) => {
  const headerY = HEADER_Y + headerYOffset;
  const pillLeft = PILL.left + pillLeftOffset;
  return (
    <>
      <div style={{ position: "absolute", left: 36, top: headerY - 18 }}>
        <YouTubeIcon name="menu" />
      </div>
      <svg
        width="44"
        height="31"
        viewBox="0 0 44 31"
        style={{ position: "absolute", left: 108, top: headerY - 15.5 }}
      >
        <rect width="44" height="31" rx="8.5" fill="#FF0033" />
        <path d="M17.5 9L29.5 15.5L17.5 22Z" fill="#FFFFFF" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 157,
          top: headerY - 20,
          fontSize: 34,
          lineHeight: "40px",
          fontWeight: 700,
          letterSpacing: "-0.05em",
          transform: "scaleX(0.76)",
          transformOrigin: "0 50%",
        }}
      >
        YouTube
      </div>
      <div
        style={{
          position: "absolute",
          left: pillLeft,
          top: headerY - PILL.height / 2,
          width: PILL.width,
          height: PILL.height,
          borderRadius: PILL.height / 2,
          backgroundColor: "#121212",
          overflow: "hidden",
        }}
      >
        <SearchText
          text={query}
          frame={frame}
          start={start}
          end={end}
          size={QUERY_SIZE}
          left={26}
          height={PILL.height}
          room={PILL.width - 150}
          wordStarts={wordStarts}
        />
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: 96,
            height: PILL.height,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#222222",
          }}
        >
          <YouTubeIcon name="search" />
        </div>
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: PILL.height / 2,
            boxShadow: "inset 0 0 0 1.5px #303030",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: pillLeft + PILL.width + 24,
          top: headerY - 30,
          ...round(60),
          backgroundColor: CHIP,
        }}
      >
        <YouTubeIcon name="mic" />
      </div>
      <div
        style={{
          position: "absolute",
          right: 30,
          top: headerY - 30,
          height: 60,
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            height: 60,
            padding: "0 24px 0 22px",
            borderRadius: 30,
            backgroundColor: CHIP,
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 21,
            fontWeight: 600,
          }}
        >
          <YouTubeIcon name="plus" size={30} />
          Create
        </div>
        <div style={{ margin: "0 38px 0 24px" }}>
          <YouTubeIcon name="bell" />
        </div>
        <div style={{ ...round(48), backgroundColor: "#8E8E93" }} />
      </div>
    </>
  );
};

const Avatar: React.FC<{ config: YouTubeSceneConfig; color: string }> = ({
  config,
  color,
}) => (
  <div style={{ ...round(60), backgroundColor: color, overflow: "hidden" }}>
    {config.channelAvatarSrc ? (
      <Img
        src={staticFile(config.channelAvatarSrc)}
        style={{ width: 60, height: 60 }}
      />
    ) : (
      config.channelInitials
    )}
  </div>
);

const Details: React.FC<{
  config: YouTubeSceneConfig;
  avatar: string;
  picture: string;
  topOffset?: number;
}> = ({ config, avatar, picture, topOffset = 0 }) => {
  const channel = config.channelName ?? config.videoTitle.split(" - ")[0];
  const top = PLAYER.top + PLAYER.height + topOffset;
  const actions: YouTubeIconName[] = ["share", "sparkle", "download", "more"];
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 24,
          top: top + 20,
          fontSize: 30,
          lineHeight: "40px",
          fontWeight: 700,
          letterSpacing: "-0.01em",
        }}
      >
        {config.videoTitle}
      </div>
      <div
        style={{
          position: "absolute",
          left: 24,
          top: top + 74,
          width: SIDEBAR_LEFT - 48,
          height: 60,
          display: "flex",
          alignItems: "center",
          whiteSpace: "nowrap",
        }}
      >
        <Avatar config={config} color={avatar} />
        <div style={{ marginLeft: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 24,
              lineHeight: "32px",
              fontWeight: 600,
            }}
          >
            {channel}
            <svg width="20" height="20" viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="11" fill="#AAAAAA" />
              <path
                d="M13 5.5V13.2A3 3 0 1 0 15 16V9H17.5V5.5Z"
                fill="#0F0F0F"
              />
            </svg>
          </div>
          {config.subscribersLabel ? (
            <div style={{ fontSize: 18, lineHeight: "26px", color: "#AAAAAA" }}>
              {config.subscribersLabel}
            </div>
          ) : null}
        </div>
        <div
          style={{
            marginLeft: 36,
            height: 60,
            padding: "0 24px",
            borderRadius: 30,
            backgroundColor: "#F1F1F1",
            color: "#0F0F0F",
            fontSize: 21,
            lineHeight: "60px",
            fontWeight: 600,
          }}
        >
          Subscribe
        </div>
        <div style={{ flex: 1 }} />
        <div
          style={{
            height: 60,
            padding: "0 24px",
            borderRadius: 30,
            backgroundColor: CHIP,
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontSize: 21,
            fontWeight: 500,
          }}
        >
          <YouTubeIcon name="like" size={33} />
          {config.likesLabel}
          <div
            style={{
              width: 1.5,
              height: 36,
              margin: "0 12px",
              backgroundColor: "#4D4D4D",
            }}
          />
          <YouTubeIcon name="dislike" size={33} />
        </div>
        {actions.map((name) => (
          <div
            key={name}
            style={{ marginLeft: 12, ...round(60), backgroundColor: CHIP }}
          >
            <YouTubeIcon name={name} size={33} />
          </div>
        ))}
      </div>
      {[config.viewsLabel, "Comments"].map((label, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 24 + i * 554,
            top: top + 156,
            width: 542,
            height: 200,
            padding: "18px 22px",
            boxSizing: "border-box",
            borderRadius: 18,
            backgroundColor: CHIP,
            fontSize: 21,
            fontWeight: 600,
          }}
        >
          {label}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: SIDEBAR_LEFT,
          top: top + 36,
          width: WINDOW.width - SIDEBAR_LEFT,
          overflow: "hidden",
          display: "flex",
          gap: 12,
          whiteSpace: "nowrap",
          fontSize: 21,
          lineHeight: "48px",
          fontWeight: 500,
        }}
      >
        {["All", `From ${channel}`, "Related", "For you"].map((label, i) => (
          <span
            key={label}
            style={{
              padding: "0 18px",
              borderRadius: 12,
              backgroundColor: i === 0 ? "#F1F1F1" : CHIP,
              color: i === 0 ? "#0F0F0F" : "#F1F1F1",
            }}
          >
            {label}
          </span>
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          left: SIDEBAR_LEFT + 18,
          top: top + 105,
          width: 264,
          height: 40,
          borderRadius: 14,
          backgroundColor: "#4D4D4D",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: SIDEBAR_LEFT,
          top: top + 114,
          width: 300,
          height: 169,
          borderRadius: 14,
          boxShadow: "0 0 0 2px #0F0F0F",
          background: picture,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: SIDEBAR_LEFT + 318,
          top: top + 114,
          width: 270,
          fontSize: 21,
          lineHeight: "30px",
          fontWeight: 600,
        }}
      >
        Mix - {config.videoTitle}
      </div>
    </>
  );
};

const controlBack = "rgba(0, 0, 0, 0.42)";

const Controls: React.FC<{ clock: number; total: number }> = ({
  clock,
  total,
}) => {
  const played = (100 * clock) / total;
  return (
    <>
      <div style={{ position: "absolute", right: 30, top: 21 }}>
        <YouTubeIcon name="info" />
      </div>
      <div
        style={{
          position: "absolute",
          left: 18,
          right: 18,
          bottom: CONTROLS_HEIGHT - 3,
          height: 6,
          borderRadius: 3,
          backgroundColor: "rgba(255, 255, 255, 0.2)",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: `${Math.min(100, played + 9)}%`,
            height: 6,
            borderRadius: 3,
            backgroundColor: "rgba(255, 255, 255, 0.4)",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: `${played}%`,
            height: 6,
            borderRadius: 3,
            backgroundColor: "#FF0033",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: `calc(${played}% - 9px)`,
            top: -6,
            ...round(18),
            backgroundColor: "#FF0033",
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 18,
          right: 18,
          bottom: 12,
          height: 60,
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div style={{ ...round(60), backgroundColor: controlBack }}>
          <YouTubeIcon name="pause" />
        </div>
        <div style={{ ...round(60), backgroundColor: controlBack }}>
          <YouTubeIcon name="volume" />
        </div>
        <div
          style={{
            height: 60,
            padding: "0 24px",
            borderRadius: 30,
            backgroundColor: controlBack,
            fontSize: 21,
            lineHeight: "60px",
            fontWeight: 500,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatClock(clock)} / {formatClock(total)}
        </div>
        <div style={{ flex: 1 }} />
        <div
          style={{
            height: 60,
            padding: "0 24px 0 18px",
            borderRadius: 30,
            backgroundColor: controlBack,
            display: "flex",
            alignItems: "center",
            gap: 36,
          }}
        >
          <div
            style={{
              width: 45,
              height: 27,
              borderRadius: 14,
              backgroundColor: "rgba(255, 255, 255, 0.24)",
            }}
          >
            <div
              style={{ ...round(27), backgroundColor: "#FFFFFF", color: "#0F0F0F" }}
            >
              <YouTubeIcon name="pause" size={16} />
            </div>
          </div>
          <YouTubeIcon name="captions" />
          <div style={{ position: "relative" }}>
            <YouTubeIcon name="settings" />
            <div
              style={{
                position: "absolute",
                left: 24,
                top: 1,
                padding: "0 3px",
                backgroundColor: "#FF0033",
                fontSize: 11,
                lineHeight: "14px",
                fontWeight: 700,
              }}
            >
              HD
            </div>
          </div>
          <YouTubeIcon name="theater" />
          <YouTubeIcon name="fullscreen" />
        </div>
      </div>
    </>
  );
};

export type BrowserWorldProps = YouTubeWorldProps & {
  platform?: PlatformStyle;
};

export const BrowserWorld: React.FC<BrowserWorldProps> = ({
  config,
  enterFrame,
  exitFrame,
  platform,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = useTheme();
  const win = platform === "windows";

  const typingStart = config.typingStartSec * fps;
  const typingEnd = config.typingEndSec * fps;
  const pull = config.zoomOutStartSec * fps - 6;
  const wordStarts = config.wordStartsSec?.map((second) => second * fps);

  const CHROME_H = win ? TAB_BAR_H + TOOLBAR_H : 60;
  const CHROME_EXTRA = CHROME_H - 60;
  const FRAME_INSET = win ? 6 : 0;
  const windowHeight = WINDOW.height + CHROME_EXTRA + FRAME_INSET;
  const player = {
    left: FRAME_INSET,
    top: PLAYER.top + CHROME_EXTRA,
    width: WINDOW.width - FRAME_INSET * 2,
    height: PLAYER.height,
  };
  const headerY = HEADER_Y + CHROME_EXTRA;

  const queryWidth =
    estimateWidth(config.searchQuery, QUERY_SIZE, win ? "windows" : "ui") * 0.94;
  const queryZoom = Math.min(2.6, 1500 / queryWidth);
  const queryLeft = PILL.left + 26;

  const slide = path(frame, 2500, [[enterFrame, 62, 0, GLIDE]]);
  const fall = 1500 * ramp(frame, exitFrame, 30, FALL);
  const aimX = path(frame, queryLeft + Math.min(300, queryWidth * 0.5), [
    [typingStart + 10, typingEnd - typingStart, queryLeft + queryWidth * 0.5, GLIDE],
    [pull, 44, WINDOW.width / 2, SWING],
  ]);
  const aimY = path(frame, headerY + 40, [
    [typingStart, typingEnd - typingStart, headerY + 22, GLIDE],
    [pull, 46, 590 + (win ? 28 : 0), SWING],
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
  const rowTop =
    player.top +
    (PLAYER.height - CONTROLS_HEIGHT - config.subtitles.length * 230) / 2;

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
          width: WINDOW.width,
          height: windowHeight,
          borderRadius: win ? 10 : 30,
          boxShadow: win
            ? "0 0 0 1px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.10)"
            : undefined,
          overflow: "hidden",
          backgroundColor: win ? "#2B2B2B" : "#0F0F0F",
          color: "#FFFFFF",
          fontFamily: win ? WINDOWS_UI_FONT_FAMILY : UI_FONT_FAMILY,
        }}
      >
        {win ? (
          <>
            <div
              style={{
                height: TAB_BAR_H,
                backgroundColor: "#202020",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  paddingLeft: 14,
                  gap: 10,
                  display: "flex",
                  alignItems: "center",
                  height: "100%",
                }}
              >
                <div
                  style={{
                    ...round(28),
                    backgroundColor: "#3A3A3E",
                    boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.12)",
                  }}
                >
                  <Stroke
                    d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5.5 19.5c.8-3 3.4-5 6.5-5s5.7 2 6.5 5"
                    size={16}
                    color="#D4D4D8"
                  />
                </div>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 6,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Stroke
                    d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.35-4.35"
                    size={15}
                    color="#C8C8CC"
                  />
                </div>
                <div
                  style={{
                    width: 280,
                    height: 42,
                    marginTop: 12,
                    boxSizing: "border-box",
                    borderRadius: "10px 10px 0 0",
                    backgroundColor: "#2B2B2B",
                    position: "relative",
                    padding: "0 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    flexShrink: 0,
                  }}
                >
                  <svg
                    width={8}
                    height={8}
                    viewBox="0 0 8 8"
                    style={{
                      position: "absolute",
                      left: -8,
                      bottom: 0,
                      display: "block",
                    }}
                  >
                    <path d="M8 0A8 8 0 0 1 0 8H8Z" fill="#2B2B2B" />
                  </svg>
                  <svg
                    width={8}
                    height={8}
                    viewBox="0 0 8 8"
                    style={{
                      position: "absolute",
                      right: -8,
                      bottom: 0,
                      display: "block",
                    }}
                  >
                    <path d="M0 0A8 8 0 0 0 8 8H0Z" fill="#2B2B2B" />
                  </svg>
                  <svg
                    width="22"
                    height="16"
                    viewBox="0 0 44 31"
                    style={{ flexShrink: 0, display: "block" }}
                  >
                    <rect width="44" height="31" rx="8.5" fill="#FF0033" />
                    <path d="M17.5 9L29.5 15.5L17.5 22Z" fill="#FFFFFF" />
                  </svg>
                  <span
                    style={{
                      fontSize: 17,
                      fontWeight: 500,
                      color: "#FFFFFF",
                      flex: 1,
                      whiteSpace: "nowrap",
                    }}
                  >
                    YouTube
                  </span>
                  <Stroke
                    d="M6 6L18 18M18 6L6 18"
                    size={13}
                    color="#B5B5B5"
                  />
                </div>
                <div
                  style={{
                    marginLeft: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Stroke
                    d="M12 5V19M5 12H19"
                    size={18}
                    color="#CCCCCC"
                  />
                </div>
              </div>
              <WindowsCaptionButtons
                color="#FFFFFF"
                height={54}
                buttonWidth={56}
                glyphSize={12}
              />
            </div>
            <div
              style={{
                height: TOOLBAR_H,
                backgroundColor: "#2B2B2B",
                padding: "0 20px",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                gap: 18,
              }}
            >
              <div style={{ display: "flex", flexShrink: 0 }}>
                <Stroke
                  d="M19 12H5M11 6L5 12L11 18"
                  size={20}
                  color="#E5E5E5"
                />
              </div>
              <div style={{ display: "flex", flexShrink: 0 }}>
                <Stroke
                  d="M5 12H19M13 6L19 12L13 18"
                  size={20}
                  color="#6E6E73"
                />
              </div>
              <div style={{ display: "flex", flexShrink: 0 }}>
                <Stroke
                  d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5M20 4v4.5h-4.5"
                  size={19}
                  color="#E5E5E5"
                />
              </div>
              <div
                style={{
                  flex: 1,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "#1F1F1F",
                  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
                  padding: "0 18px",
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div style={{ display: "flex", flexShrink: 0 }}>
                  <Stroke
                    d="M7 11V7a5 5 0 0 1 10 0v4M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z"
                    size={16}
                    color="#A1A1AA"
                  />
                </div>
                <span
                  style={{
                    fontSize: 18,
                    lineHeight: "22px",
                    whiteSpace: "nowrap",
                  }}
                >
                  <span style={{ color: "#F3F3F3" }}>youtube.com</span>
                  <span style={{ color: "#9A9A9A" }}>
                    {config.videoPath ?? "/watch"}
                  </span>
                </span>
                <div style={{ flex: 1 }} />
                <div style={{ display: "flex", flexShrink: 0 }}>
                  <Stroke
                    d="M12 3.5l2.62 5.3 5.85.85-4.23 4.13 1 5.82L12 16.85 6.76 19.6l1-5.82L3.53 9.65l5.85-.85L12 3.5Z"
                    size={18}
                    color="#A8A8AD"
                  />
                </div>
              </div>
              <div style={{ display: "flex", flexShrink: 0 }}>
                <Stroke
                  d="M10 5.5a2 2 0 1 1 4 0V7h3a2 2 0 0 1 2 2v3h-1.5a2 2 0 1 0 0 4H19v3a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-3h1.5a2 2 0 1 0 0-4H5V9a2 2 0 0 1 2-2h3V5.5Z"
                  size={20}
                  color="#D4D4D8"
                />
              </div>
              <span
                style={{
                  fontSize: 21,
                  lineHeight: "21px",
                  letterSpacing: "0.06em",
                  color: "#E5E5E5",
                  flexShrink: 0,
                }}
              >
                •••
              </span>
              <WinCopilotIcon size={26} />
            </div>
            <div
              style={{
                position: "absolute",
                left: FRAME_INSET,
                right: FRAME_INSET,
                top: CHROME_H,
                bottom: FRAME_INSET,
                borderRadius: 10,
                overflow: "hidden",
                backgroundColor: "#0F0F0F",
                boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.08)",
              }}
            >
              <Header
                query={config.searchQuery}
                frame={frame}
                start={typingStart}
                end={typingEnd}
                wordStarts={wordStarts}
                headerYOffset={-60}
                pillLeftOffset={-FRAME_INSET}
              />
              <Details
                config={config}
                avatar={theme.avatar}
                picture={theme.video}
                topOffset={-60}
              />
            </div>
          </>
        ) : (
          <>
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
            <Header
              query={config.searchQuery}
              frame={frame}
              start={typingStart}
              end={typingEnd}
              wordStarts={wordStarts}
            />
            <Details
              config={config}
              avatar={theme.avatar}
              picture={theme.video}
            />
          </>
        )}
      </div>
      <div
        style={{
          position: "absolute",
          ...player,
          transform: "translateZ(2px)",
          backgroundColor: "#181818",
          color: "#FFFFFF",
          fontFamily: UI_FONT_FAMILY,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: (player.width - PICTURE_WIDTH) / 2,
            top: 0,
            width: PICTURE_WIDTH,
            height: player.height,
            background: theme.video,
          }}
        />
        <Controls clock={clock} total={clockTotal} />
      </div>
      {config.subtitles.map((subtitle, i) => {
        const start = subtitle.startSec * fps;
        const end = Math.min(subtitle.endSec * fps, exitFrame) - 4;
        const letters = letterFrames(
          subtitle.text,
          start,
          end,
          subtitle.wordStartsSec?.map((second) => second * fps)
        );
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: player.left,
              top: rowTop + i * 230,
              width: player.width,
              textAlign: "center",
              fontFamily: HANDWRITING_FONT_FAMILY,
              fontSize: Math.min(170, 2300 / subtitle.text.length),
              lineHeight: "230px",
              whiteSpace: "pre",
              color: "#FFFFFF",
              transform: `translateZ(${i === 0 ? 70 : 130}px)`,
            }}
          >
            {Array.from(subtitle.text).map((char, j) => (
              <span key={j} style={{ opacity: ramp(frame, letters[j], 3) }}>
                {char}
              </span>
            ))}
          </div>
        );
      })}
    </Stage>
  );
};

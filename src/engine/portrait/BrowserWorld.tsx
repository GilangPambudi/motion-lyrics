import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { HANDWRITING_FONT_FAMILY, UI_FONT_FAMILY } from "../fonts";
import { YouTubeSceneConfig } from "../types";
import { estimateWidth, FALL, GLIDE, path, ramp, SWING } from "./motion";
import { Stage } from "./Stage";
import { useTheme } from "./theme";
import { TrafficLights } from "./TrafficLights";
import { YouTubeIcon, YouTubeIconName } from "./YouTubeIcon";
import {
  formatClock,
  parseClock,
  SearchText,
  YouTubeWorldProps,
} from "./YouTubeWorld";

const WINDOW = { width: 1760, height: 1320 };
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
}> = ({ query, frame, start, end }) => (
  <>
    <div style={{ position: "absolute", left: 36, top: HEADER_Y - 18 }}>
      <YouTubeIcon name="menu" />
    </div>
    <svg
      width="44"
      height="31"
      viewBox="0 0 44 31"
      style={{ position: "absolute", left: 108, top: HEADER_Y - 15.5 }}
    >
      <rect width="44" height="31" rx="8.5" fill="#FF0033" />
      <path d="M17.5 9L29.5 15.5L17.5 22Z" fill="#FFFFFF" />
    </svg>
    <div
      style={{
        position: "absolute",
        left: 157,
        top: HEADER_Y - 20,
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
        left: PILL.left,
        top: HEADER_Y - PILL.height / 2,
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
        left: PILL.left + PILL.width + 24,
        top: HEADER_Y - 30,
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
        top: HEADER_Y - 30,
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
}> = ({ config, avatar, picture }) => {
  const channel = config.channelName ?? config.videoTitle.split(" - ")[0];
  const top = PLAYER.top + PLAYER.height;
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
  const queryLeft = PILL.left + 26;

  const slide = path(frame, 2500, [[enterFrame, 62, 0, GLIDE]]);
  const fall = 1500 * ramp(frame, exitFrame, 30, FALL);
  const aimX = path(frame, queryLeft + Math.min(300, queryWidth * 0.5), [
    [typingStart + 10, typingEnd - typingStart, queryLeft + queryWidth * 0.5, GLIDE],
    [pull, 44, WINDOW.width / 2, SWING],
  ]);
  const aimY = path(frame, HEADER_Y + 40, [
    [typingStart, typingEnd - typingStart, HEADER_Y + 22, GLIDE],
    [pull, 46, 590, SWING],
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
    PLAYER.top +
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
        <Header
          query={config.searchQuery}
          frame={frame}
          start={typingStart}
          end={typingEnd}
        />
        <Details config={config} avatar={theme.avatar} picture={theme.video} />
      </div>
      <div
        style={{
          position: "absolute",
          ...PLAYER,
          transform: "translateZ(2px)",
          backgroundColor: "#181818",
          color: "#FFFFFF",
          fontFamily: UI_FONT_FAMILY,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: (PLAYER.width - PICTURE_WIDTH) / 2,
            top: 0,
            width: PICTURE_WIDTH,
            height: PLAYER.height,
            background: theme.video,
          }}
        />
        <Controls clock={clock} total={clockTotal} />
      </div>
      {config.subtitles.map((subtitle, i) => {
        const start = subtitle.startSec * fps;
        const end = Math.min(subtitle.endSec * fps, exitFrame) - 4;
        const step = (end - start) / subtitle.text.length;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: PLAYER.left,
              top: rowTop + i * 230,
              width: PLAYER.width,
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

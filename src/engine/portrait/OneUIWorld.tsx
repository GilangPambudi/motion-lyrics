import React, { useId } from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ONEUI_FONT_FAMILY, POPPINS_FONT_FAMILY } from "../fonts";
import { GoogleSearchSceneConfig, NotesSceneConfig } from "../types";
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
import { ONEUI_SCREEN_RADIUS, OneUIPhone } from "./OneUIPhone";
import { PHONE_HEIGHT, PHONE_WIDTH } from "./Phone";
import { DeviceWorldProps, GOOGLE_LETTERS, Stroke, Wallpaper } from "./shared";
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
const EDGE_LIGHTING_DURATION = 54;
const EDGE_RIGHT_PATH =
  "M 540 2 H 982 A 96 96 0 0 1 1078 98 V 2242 A 96 96 0 0 1 982 2338 H 540";
const EDGE_LEFT_PATH =
  "M 540 2 H 98 A 96 96 0 0 0 2 98 V 2242 A 96 96 0 0 0 98 2338 H 540";

const VerticalDots: React.FC<{ size?: number; color?: string }> = ({
  size = 42,
  color = "#F5F5F7",
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="5.5" r="1.8" fill={color} />
    <circle cx="12" cy="12" r="1.8" fill={color} />
    <circle cx="12" cy="18.5" r="1.8" fill={color} />
  </svg>
);

const GalaxyAISparkles: React.FC<{ size?: number }> = ({ size = 44 }) => {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `oneui-galaxy-ai-${safeId}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <defs>
        <linearGradient id={gradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2B7FFF" />
          <stop offset="52%" stopColor="#6E5BFF" />
          <stop offset="100%" stopColor="#9B6BFF" />
        </linearGradient>
      </defs>
      <path
        d="M10.2 3.2C10.5 7.2 12.1 8.8 16.1 9.1C12.1 9.4 10.5 11 10.2 15C9.9 11 8.3 9.4 4.3 9.1C8.3 8.8 9.9 7.2 10.2 3.2Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M17.2 12.6C17.4 14.9 18.4 15.9 20.7 16.1C18.4 16.3 17.4 17.3 17.2 19.6C17 17.3 16 16.3 13.7 16.1C16 15.9 17 14.9 17.2 12.6Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
};

const ONEUI_SQUIRCLE_PATH =
  "M48 0C16 0 0 16 0 48C0 80 16 96 48 96C80 96 96 80 96 48C96 16 80 0 48 0Z";

const OneUIWhatsAppSquircle: React.FC<{ size?: number }> = ({ size = 96 }) => {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const gradId = `oneui-wa-sq-${safeId}`;
  const clipId = `oneui-wa-clip-${safeId}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      style={{
        flexShrink: 0,
        filter: "drop-shadow(0 3px 6px rgba(0,0,0,0.34))",
      }}
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35E172" />
          <stop offset="100%" stopColor="#16B954" />
        </linearGradient>
        <clipPath id={clipId}>
          <path d={ONEUI_SQUIRCLE_PATH} />
        </clipPath>
      </defs>
      <path d={ONEUI_SQUIRCLE_PATH} fill={`url(#${gradId})`} />
      <g clipPath={`url(#${clipId})`}>
        <path d="M0 0 H96 V38 Q48 16 0 38 Z" fill="rgba(255,255,255,0.10)" />
        <image
          href={staticFile("assets/icons/oneui/whatsapp.svg")}
          x="10"
          y="10"
          width="76"
          height="76"
        />
      </g>
      <path
        d={ONEUI_SQUIRCLE_PATH}
        stroke="rgba(255,255,255,0.16)"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
};

const floatingControlShadow =
  "0 8px 18px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.14), inset 0 0 0 1.5px rgba(255,255,255,0.08)";

const SamsungNotesApp: React.FC<{
  config: NotesSceneConfig;
  frame: number;
  fps: number;
}> = ({ config, frame, fps }) => {
  const lines = splitLines(config.words);
  let activeLine = 0;
  let activeWord = -1;
  lines.forEach((line, li) => {
    line.forEach((w, wi) => {
      if (w.startSec * fps - 3 <= frame) {
        activeLine = li;
        activeWord = wi;
      }
    });
  });
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#000000" }}>
      <div
        style={{
          position: "absolute",
          top: 126,
          left: 0,
          right: 0,
          height: 108,
          padding: "0 40px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: 88,
            height: 88,
            borderRadius: 44,
            backgroundColor: "#1E1E24",
            boxShadow: floatingControlShadow,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Stroke d="M15 5L8 12L15 19" size={44} color="#F5F5F7" />
        </div>
        <span
          style={{
            marginLeft: 24,
            fontSize: 44,
            fontWeight: 600,
            color: "#F5F5F7",
            lineHeight: 1,
          }}
        >
          Lyrics
        </span>
        <div
          style={{
            marginLeft: "auto",
            height: 88,
            borderRadius: 44,
            padding: "0 28px",
            display: "flex",
            alignItems: "center",
            gap: 30,
            backgroundColor: "#1E1E24",
            boxShadow: floatingControlShadow,
            boxSizing: "border-box",
          }}
        >
          <Stroke
            size={42}
            color="#F5F5F7"
            d="M3.5 6.5A2.5 2.5 0 0 1 6 4H11.5A2.5 2.5 0 0 1 12 4.05A2.5 2.5 0 0 1 12.5 4H18A2.5 2.5 0 0 1 20.5 6.5V18A1.5 1.5 0 0 1 19 19.5H13.2L12 20.7L10.8 19.5H5A1.5 1.5 0 0 1 3.5 18V6.5ZM12 5.2V19.6"
          />
          <Stroke
            size={42}
            color="#F5F5F7"
            d="M12 5V19M5 12H19"
          />
          <VerticalDots size={42} color="#F5F5F7" />
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 266,
          left: 60,
          right: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              height: 50,
              padding: "0 20px",
              borderRadius: 25,
              backgroundColor: "#16161A",
              boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.08)",
              display: "flex",
              alignItems: "center",
              gap: 10,
              boxSizing: "border-box",
            }}
          >
            <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
              <path
                d="M3.5 7.5A2 2 0 0 1 5.5 5.5H9.5L11.5 8H18.5A2 2 0 0 1 20.5 10V17A2 2 0 0 1 18.5 19H5.5A2 2 0 0 1 3.5 17V7.5Z"
                fill="rgba(255,255,255,0.22)"
                stroke="#C6C6CE"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
            <span
              style={{
                fontSize: 28,
                fontWeight: 500,
                color: "#C6C6CE",
                lineHeight: 1,
              }}
            >
              Notes
            </span>
          </div>
          <span style={{ fontSize: 32, color: "#8A8A92", lineHeight: 1 }}>
            {config.statusDate}, {config.statusTime}
          </span>
        </div>
        <span
          style={{
            fontSize: 28,
            fontWeight: 500,
            color: "#6C6C74",
            fontVariantNumeric: "tabular-nums",
            lineHeight: 1,
          }}
        >
          1/1
        </span>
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
              {word.text}
              {i === activeLine && j === activeWord ? (
                <span
                  style={{
                    display: "inline-block",
                    width: 5,
                    height: NOTE_SIZE - 8,
                    marginLeft: 3,
                    marginRight: -8,
                    verticalAlign: "-6px",
                    borderRadius: 2.5,
                    backgroundColor: "#387AFF",
                  }}
                />
              ) : null}
              {j < line.length - 1 ? " " : ""}
            </span>
          ))}
        </div>
      ))}
      <div
        style={{
          position: "absolute",
          left: 40,
          right: 40,
          bottom: 66,
          height: 122,
          borderRadius: 61,
          backgroundColor: "#1C1C21",
          boxShadow:
            "0 10px 20px rgba(0,0,0,0.48), inset 0 1.5px 0 rgba(255,255,255,0.14), inset 0 0 0 1.5px rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 28px",
          boxSizing: "border-box",
        }}
      >
        <GalaxyAISparkles size={44} />
        <Stroke
          size={44}
          color="#F2F2F5"
          d="M5 7.5L6.8 9.3L9.8 6.3M13 8H19M5 16.5L6.8 18.3L9.8 15.3M13 17H19"
        />
        <div
          style={{
            position: "relative",
            width: 78,
            height: 78,
            borderRadius: 39,
            backgroundColor: "rgba(56,122,255,0.20)",
            boxShadow: "inset 0 0 0 1.5px rgba(56,122,255,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Stroke
            size={44}
            color="#387AFF"
            d="M16.8 4.2L19.8 7.2L8.4 18.6L4.5 19.5L5.4 15.6L16.8 4.2ZM14.5 6.5L17.5 9.5"
          />
          <div
            style={{
              position: "absolute",
              right: 11,
              bottom: 11,
              width: 11,
              height: 11,
              borderRadius: 5.5,
              backgroundColor: "#387AFF",
              boxShadow: "0 0 0 2px #1C1C21",
            }}
          />
        </div>
        <Stroke
          size={44}
          color="#F2F2F5"
          d="M14.5 4.5L19.5 9.5L11.2 17.8L6.2 12.8L14.5 4.5ZM6.2 12.8L4.5 19.5L11.2 17.8M4 20.5H13.5"
        />
        <Stroke
          size={44}
          color="#F2F2F5"
          d="M16.2 4.8L20.2 8.8L10.8 18.2H6.4L3.8 15.6L16.2 4.8ZM9.6 11.4L13.6 15.4M10.8 18.2H20"
        />
        <div
          style={{
            width: 44,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
          }}
        >
          <span
            style={{
              fontSize: 42,
              fontWeight: 600,
              color: "#F2F2F5",
              lineHeight: 0.9,
            }}
          >
            T
          </span>
          <div
            style={{
              width: 24,
              height: 3,
              borderRadius: 1.5,
              backgroundColor: "#F2F2F5",
            }}
          />
        </div>
        <div
          style={{
            width: 1.5,
            height: 44,
            backgroundColor: "rgba(255,255,255,0.14)",
          }}
        />
        <Stroke
          size={42}
          color="#F2F2F5"
          d="M9 5L4.5 9.5L9 14M5 9.5H14.5C17.5 9.5 19.5 11.5 19.5 14.5C19.5 17.5 17.5 19.5 14.5 19.5H11"
        />
        <Stroke
          size={42}
          color="#66666E"
          d="M15 5L19.5 9.5L15 14M19 9.5H9.5C6.5 9.5 4.5 11.5 4.5 14.5C4.5 17.5 6.5 19.5 9.5 19.5H13"
        />
      </div>
    </div>
  );
};

const internetPillStyle: React.CSSProperties = {
  height: 124,
  borderRadius: 62,
  backgroundColor: "#F2F4F8",
  boxShadow:
    "0 8px 18px rgba(0, 0, 0, 0.10), inset 0 1.5px 0 rgba(255, 255, 255, 0.92), inset 0 0 0 1.5px rgba(0, 0, 0, 0.07)",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "0 34px",
  boxSizing: "border-box",
};

const SamsungInternetApp: React.FC<{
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
          top: 156,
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
        <span
          style={{
            position: "relative",
            color: "#1A73E8",
            fontWeight: 600,
          }}
        >
          All
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: -10,
              height: 4,
              borderRadius: 2,
              backgroundColor: "#1A73E8",
            }}
          />
        </span>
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
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
          background:
            "linear-gradient(to top, rgba(255,255,255,0.92), transparent)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 84,
          left: 36,
          right: 36,
          height: 124,
          display: "flex",
          gap: 18,
        }}
      >
        <div style={{ ...internetPillStyle, width: 632, gap: 20 }}>
          <Stroke
            size={44}
            color="#1D1D21"
            d="M4.5 11L12 4.5L19.5 11V19.5A1 1 0 0 1 18.5 20.5H14.5V14.5H9.5V20.5H5.5A1 1 0 0 1 4.5 19.5V11Z"
          />
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <Stroke
              size={28}
              color="#5F6368"
              d="M7 11V8A5 5 0 0 1 17 8V11M6.5 11H17.5A1.5 1.5 0 0 1 19 12.5V18.5A1.5 1.5 0 0 1 17.5 20H6.5A1.5 1.5 0 0 1 5 18.5V12.5A1.5 1.5 0 0 1 6.5 11Z"
            />
            <span
              style={{
                fontSize: 38,
                fontWeight: 500,
                color: "#121214",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {config.domain}
            </span>
          </div>
          <Stroke
            size={40}
            color="#1D1D21"
            d="M19.5 12A7.5 7.5 0 1 1 17.3 6.7L19.5 4.5V10H14"
          />
        </div>
        <div style={{ ...internetPillStyle, width: 358 }}>
          <GalaxyAISparkles size={44} />
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 11,
              border: "3.5px solid #1D1D21",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 25,
              fontWeight: 700,
              color: "#1D1D21",
              lineHeight: 1,
            }}
          >
            3
          </div>
          <Stroke size={44} color="#1D1D21" d="M4 6.5H20M4 12H20M4 17.5H20" />
        </div>
      </div>
    </div>
  );
};

const EdgeLighting: React.FC<{ frame: number; start: number }> = ({
  frame,
  start,
}) => {
  const local = frame - start;
  if (local < 0 || local > EDGE_LIGHTING_DURATION) {
    return null;
  }
  const progress = local / EDGE_LIGHTING_DURATION;
  const envelope = ramp(local, 0, 8, SWING) * (1 - ramp(local, 36, 18, SWING));
  const dashOffset = 360 - progress * 1360;
  const layers: Array<[number, number, string]> = [
    [46, 0.11, "#25D366"],
    [24, 0.24, "#25D366"],
    [11, 0.55, "#4CF085"],
    [4.5, 0.95, "#C8FFE0"],
  ];

  return (
    <svg
      width={PHONE_WIDTH}
      height={PHONE_HEIGHT}
      viewBox={`0 0 ${PHONE_WIDTH} ${PHONE_HEIGHT}`}
      fill="none"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
      }}
    >
      {layers.map(([strokeWidth, baseOpacity, color]) => (
        <React.Fragment key={strokeWidth}>
          <path
            d={EDGE_RIGHT_PATH}
            pathLength={1000}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray="360 1200"
            strokeDashoffset={dashOffset}
            strokeOpacity={baseOpacity * envelope}
          />
          <path
            d={EDGE_LEFT_PATH}
            pathLength={1000}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray="360 1200"
            strokeDashoffset={dashOffset}
            strokeOpacity={baseOpacity * envelope}
          />
        </React.Fragment>
      ))}
    </svg>
  );
};

const OneUINotificationBanner: React.FC<{
  config: GoogleSearchSceneConfig;
  frame: number;
  start: number;
}> = ({ config, frame, start }) => {
  const enter = ramp(frame, start, 13, SWING);
  return (
    <div
      style={{
        position: "absolute",
        left: 32,
        top: 122,
        width: 1016,
        height: 188,
        borderRadius: 54,
        transform: `translateY(${-340 * (1 - enter)}px)`,
        background: "linear-gradient(90deg, #1A2421 0%, #1E2025 55%)",
        boxShadow:
          "0 10px 20px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.14), inset 0 0 0 1.5px rgba(255,255,255,0.08)",
        display: "flex",
        alignItems: "center",
        padding: "0 36px",
        boxSizing: "border-box",
        gap: 26,
        color: "#FFFFFF",
      }}
    >
      <OneUIWhatsAppSquircle size={96} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 41,
            fontWeight: 700,
            lineHeight: "52px",
            color: "#FFFFFF",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {config.notification.sender}
        </div>
        <div
          style={{
            fontSize: 39,
            lineHeight: "48px",
            color: "#E2E5EC",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {config.notification.message}
        </div>
      </div>
      <div
        style={{
          alignSelf: "flex-start",
          marginTop: 34,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 12,
        }}
      >
        <span
          style={{
            fontSize: 32,
            color: "rgba(255,255,255,0.62)",
            whiteSpace: "nowrap",
            lineHeight: 1,
          }}
        >
          {config.notification.timeLabel}
        </span>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: "rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Stroke d="M6 9L12 15L18 9" size={26} color="rgba(255,255,255,0.72)" />
        </div>
      </div>
    </div>
  );
};

export const OneUIWorld: React.FC<DeviceWorldProps> = ({
  notes,
  google,
  exitFrame,
  nowPlaying,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { wallpaper } = useTheme();

  const lines = splitLines(notes.words);
  const lineStart = (i: number) => lines[i][0].startSec * fps;
  const lineWidth = (i: number) =>
    estimateWidth(joinWords(lines[i]), NOTE_SIZE, "oneui");
  const lineY = (i: number) => NOTE_TOP + (i + 0.5) * NOTE_LINE;
  const last = lines.length - 1;

  const swipe = (notes.transitionOutSec ?? notes.endSec - 0.45) * fps - 6;
  const typing = google.typingStartSec * fps;
  const typingEnd = google.typingEndSec * fps;
  const alert = google.notification.appearSec * fps;
  const queryWidth = estimateWidth(google.queryText, QUERY_SIZE, "oneui") * 0.94;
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
    [alert - 8, 24, 220, REFRAME],
  ]);
  const scale = path(frame, 0.8, [
    [1, 15, Math.min(1.62, 960 / lineWidth(0)), PUSH],
    [lineStart(1) - 5, 26, Math.min(1.62, 930 / lineWidth(1))],
    [lineStart(last) - 8, 24, Math.min(1.66, 930 / lineWidth(last))],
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
    [swipe - 3, 13, 0.86],
    [swipe + 19, 16, 1],
  ]);
  const zoomOut = Math.max(0, Math.min(1, (1 - cardScale) / 0.14));
  const cardRadius = Math.round(ONEUI_SCREEN_RADIUS - 30 * zoomOut);
  const card = (i: number): React.CSSProperties => ({
    position: "absolute",
    left: i * APP_STEP,
    top: 0,
    width: PHONE_WIDTH,
    height: PHONE_HEIGHT,
    borderRadius: cardRadius,
    overflow: "hidden",
    transform: `scale(${1 - Math.abs(i - switched) * 0.04})`,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: wallpaper[0],
        fontFamily: ONEUI_FONT_FAMILY,
      }}
    >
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
        <OneUIPhone
          time={notes.statusTime}
          batteryPercent={notes.batteryPercent}
          darkText={switched > 0.5}
          nowPlaying={nowPlaying}
        >
          <Img
            src={staticFile("assets/wallpapers/s26/default.jpg")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          {zoomOut > 0 ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundColor: `rgba(0, 0, 0, ${0.36 * zoomOut})`,
              }}
            />
          ) : null}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `scale(${cardScale}) translateX(${-APP_STEP * switched}px)`,
            }}
          >
            {switched < 1 ? (
              <div style={card(0)}>
                <SamsungNotesApp config={notes} frame={frame} fps={fps} />
              </div>
            ) : null}
            {switched > 0 ? (
              <div style={card(1)}>
                <SamsungInternetApp config={google} frame={frame} fps={fps} />
              </div>
            ) : null}
          </div>
          <EdgeLighting frame={frame} start={alert - 2} />
          <OneUINotificationBanner
            config={google}
            frame={frame}
            start={alert - 2}
          />
        </OneUIPhone>
      </Stage>
    </AbsoluteFill>
  );
};

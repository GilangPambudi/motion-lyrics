import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import {
  POPPINS_FONT_FAMILY,
  WINDOWS_MONO_FONT_FAMILY,
  WINDOWS_UI_FONT_FAMILY,
} from "../fonts";
import { GoogleSearchSceneConfig, NotesSceneConfig } from "../types";
import {
  estimateWidth,
  joinWords,
  Move,
  path,
  PUSH,
  ramp,
  REFRAME,
  splitLines,
  SWING,
} from "./motion";
import { DeviceWorldProps, GOOGLE_LETTERS, Stroke, Wallpaper } from "./shared";
import { Stage } from "./Stage";
import { useTheme } from "./theme";
import {
  WhatsAppLogoIcon,
  WinBatteryIcon,
  WinCopilotIcon,
  WindowsCaptionButtons,
  WindowsTaskbarIcon,
  WinGoogleGIcon,
  WinIconName,
  WinNotificationBellIcon,
  WinSearchGlyph,
  WinVolumeIcon,
  WinWeatherIcon,
  WinWifiIcon,
} from "./WindowsIcons";

const WIDTH = 1920;
const HEIGHT = 1080;
const LENS = 1250;
const SPIN = Easing.bezier(0.7, 0.3, 0, 1);
const OPEN = Easing.bezier(0.15, 0.55, 0.2, 1);

const NOTES = { left: 56, top: 86, width: 1200, height: 820 };
const NOTE_LEFT = NOTES.left + 48;
const NOTE_TOP = NOTES.top + 132;

const EDGE = { left: 634, top: 96, width: 1230, height: 820 };
const PILL = { left: 220, top: 378, width: 790, height: 68 };
const QUERY_LEFT = PILL.left + 66;
const QUERY_SIZE = 27;

const VIEWPORT_X = 6;
const VIEWPORT_Y = 92;

const TOAST = { left: 1449, top: 867, width: 455, height: 138 };

const WINDOW_SHADOW =
  "0 0 0 1px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.10)";
const TOAST_SHADOW =
  "0 10px 20px rgba(0, 0, 0, 0.42), inset 0 0 0 1px rgba(255, 255, 255, 0.10)";

const PINNED_APPS: WinIconName[] = [
  "explorer",
  "edge",
  "notepad",
  "whatsapp",
  "music",
  "settings",
];

const MONTHS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

const formatNumericDate = (raw: string): string => {
  const trimmed = raw.trim();
  if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
    return trimmed;
  }
  const monthDay = trimmed.match(/([A-Za-z]{3,})\s+(\d{1,2})(?:,?\s+(\d{4}))?/);
  if (monthDay) {
    const month = MONTHS[monthDay[1].slice(0, 3).toLowerCase()];
    if (month) {
      const day = monthDay[2].padStart(2, "0");
      const year = monthDay[3] ?? "2026";
      return `${day}/${month}/${year}`;
    }
  }
  const dayMonth = trimmed.match(/(\d{1,2})\s+([A-Za-z]{3,})(?:,?\s+(\d{4}))?/);
  if (dayMonth) {
    const month = MONTHS[dayMonth[2].slice(0, 3).toLowerCase()];
    if (month) {
      const day = dayMonth[1].padStart(2, "0");
      const year = dayMonth[3] ?? "2026";
      return `${day}/${month}/${year}`;
    }
  }
  return "24/12/2026";
};

const NotepadSpiralIcon: React.FC = () => (
  <svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <rect x={4} y={4.5} width={16} height={17} rx={2.5} fill="#2B9BF0" />
    <path
      d="M4 7C4 5.62 5.12 4.5 6.5 4.5H17.5C18.88 4.5 20 5.62 20 7V8.2H4V7Z"
      fill="#0078D4"
    />
    <rect x={7} y={2.2} width={1.8} height={4.2} rx={0.9} fill="#CBEAFF" />
    <rect x={11.1} y={2.2} width={1.8} height={4.2} rx={0.9} fill="#CBEAFF" />
    <rect x={15.2} y={2.2} width={1.8} height={4.2} rx={0.9} fill="#CBEAFF" />
    <path
      d="M7.5 11.6H16.5M7.5 14.8H16.5M7.5 18H13.5"
      stroke="#FFFFFF"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
  </svg>
);

const TabConcaveFlares: React.FC<{ color: string }> = ({ color }) => (
  <>
    <svg
      width={8}
      height={8}
      viewBox="0 0 8 8"
      style={{ position: "absolute", left: -8, bottom: 0, display: "block" }}
    >
      <path d="M8 0 V8 H0 A8 8 0 0 0 8 0 Z" fill={color} />
    </svg>
    <svg
      width={8}
      height={8}
      viewBox="0 0 8 8"
      style={{ position: "absolute", right: -8, bottom: 0, display: "block" }}
    >
      <path d="M0 0 V8 H8 A8 8 0 0 1 0 0 Z" fill={color} />
    </svg>
  </>
);

const VerticalDivider: React.FC<{ height: number; color: string }> = ({
  height,
  color,
}) => (
  <div
    style={{
      width: 1,
      height,
      backgroundColor: color,
      flexShrink: 0,
    }}
  />
);

const Desktop: React.FC<{
  notes: NotesSceneConfig;
  edgeActive: boolean;
  hasToast: boolean;
}> = ({ notes, edgeActive, hasToast }) => (
  <>
    <div
      style={{
        position: "absolute",
        left: -900,
        top: -700,
        width: 3720,
        height: 2480,
      }}
    >
      <Wallpaper />
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 1020,
        width: WIDTH,
        height: 60,
        backgroundColor: "rgba(28, 28, 32, 0.90)",
        boxShadow: "inset 0 1px 0 rgba(117, 117, 117, 0.40)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 14,
          top: 5,
          height: 50,
          padding: "0 10px",
          borderRadius: 5,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <WinWeatherIcon size={28} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: 14,
              fontWeight: 500,
              lineHeight: "17px",
              color: "#FFFFFF",
            }}
          >
            27°C
          </span>
          <span
            style={{
              fontSize: 13,
              lineHeight: "16px",
              color: "rgba(255, 255, 255, 0.77)",
            }}
          >
            Mostly cloudy
          </span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
        <WindowsTaskbarIcon name="start" />
        <div
          style={{
            width: 272,
            height: 40,
            borderRadius: 20,
            margin: "0 6px",
            backgroundColor: "rgba(255, 255, 255, 0.12)",
            boxShadow:
              "inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.08)",
            padding: "0 16px",
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <WinSearchGlyph size={19} />
          <span style={{ fontSize: 16, color: "rgba(255, 255, 255, 0.82)" }}>
            Search
          </span>
        </div>
        {PINNED_APPS.map((name) => (
          <WindowsTaskbarIcon
            key={name}
            name={name}
            state={
              name === "edge"
                ? edgeActive
                  ? "active"
                  : "closed"
                : name === "notepad"
                  ? edgeActive
                    ? "running"
                    : "active"
                  : "closed"
            }
          />
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          right: 12,
          top: 0,
          height: 60,
          display: "flex",
          alignItems: "center",
          gap: 4,
          color: "#FFFFFF",
        }}
      >
        <div
          style={{
            width: 34,
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Stroke
            size={14}
            color="rgba(255, 255, 255, 0.85)"
            d="M6 15L12 9L18 15"
          />
        </div>
        <div
          style={{
            height: 48,
            padding: "0 10px",
            gap: 10,
            display: "flex",
            alignItems: "center",
          }}
        >
          <WinWifiIcon size={20} />
          <WinVolumeIcon size={20} />
          <WinBatteryIcon percent={notes.batteryPercent} width={25} height={14} />
        </div>
        <div
          style={{
            height: 48,
            padding: "0 10px",
            gap: 10,
            display: "flex",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              fontVariantNumeric: "tabular-nums",
              color: "#FFFFFF",
            }}
          >
            <span style={{ fontSize: 15, fontWeight: 400, lineHeight: "19px" }}>
              {notes.statusTime}
            </span>
            <span style={{ fontSize: 15, fontWeight: 400, lineHeight: "19px" }}>
              {formatNumericDate(notes.statusDate)}
            </span>
          </div>
          <WinNotificationBellIcon size={20} unreadCount={hasToast ? 1 : 0} />
        </div>
      </div>
    </div>
  </>
);

const NotepadWindow: React.FC<{
  lines: ReturnType<typeof splitLines>;
  noteSize: number;
  noteLine: number;
  frame: number;
  fps: number;
}> = ({ lines, noteSize, noteLine, frame, fps }) => {
  let ln = 1;
  let col = 1;
  let revealedChars = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let lineChars = 0;
    let lineHasRevealed = false;
    for (let j = 0; j < line.length; j++) {
      const word = line[j];
      if (word.startSec * fps - 3 <= frame) {
        const prefixSpace = lineHasRevealed ? 1 : 0;
        lineChars += prefixSpace + word.text.length;
        revealedChars += prefixSpace + word.text.length;
        lineHasRevealed = true;
        ln = i + 1;
        col = lineChars + 1;
      }
    }
    if (lineHasRevealed && i < lines.length - 1) {
      const nextLineRevealed = lines[i + 1].some(
        (word) => word.startSec * fps - 3 <= frame
      );
      if (nextLineRevealed) {
        revealedChars += 1;
      }
    }
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: "#272727",
        boxShadow: WINDOW_SHADOW,
      }}
    >
      <div
        style={{
          height: 44,
          backgroundColor: "#1C1C1C",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: "100%",
            paddingLeft: 14,
            gap: 14,
          }}
        >
          <NotepadSpiralIcon />
          <div
            style={{
              position: "relative",
              width: 236,
              height: 36,
              marginTop: 8,
              backgroundColor: "#2C2C2C",
              borderRadius: "8px 8px 0 0",
              boxShadow:
                "inset 0 1px 0 rgba(255,255,255,0.08), inset 1px 0 0 rgba(255,255,255,0.05), inset -1px 0 0 rgba(255,255,255,0.05)",
              padding: "0 14px",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <TabConcaveFlares color="#2C2C2C" />
            <span
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: "#FFFFFF",
                flex: 1,
              }}
            >
              lyrics.txt
            </span>
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: "#D4D4D4",
                flexShrink: 0,
              }}
            />
            <Stroke size={10} color="#A6A6A6" d="M6 6L18 18M18 6L6 18" />
          </div>
          <div style={{ marginTop: 6, marginLeft: 8, display: "flex" }}>
            <Stroke size={16} color="#C8C8C8" d="M12 5V19M5 12H19" />
          </div>
        </div>
        <WindowsCaptionButtons height={44} />
      </div>

      <div
        style={{
          height: 38,
          backgroundColor: "#2C2C2C",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "0 18px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 18,
        }}
      >
        <span style={{ fontSize: 14, color: "#F0F0F0" }}>File</span>
        <span style={{ fontSize: 14, color: "#F0F0F0" }}>Edit</span>
        <span style={{ fontSize: 14, color: "#F0F0F0" }}>View</span>
        <VerticalDivider height={16} color="rgba(255,255,255,0.12)" />
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "rgba(255,255,255,0.55)",
          }}
        >
          H1
        </span>
        <Stroke
          size={15}
          color="rgba(255,255,255,0.55)"
          d="M9 6H20M9 12H20M9 18H20M4 6H4.01M4 12H4.01M4 18H4.01"
        />
        <span
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "rgba(255,255,255,0.55)",
          }}
        >
          B
        </span>
        <span
          style={{
            fontSize: 14,
            fontStyle: "italic",
            fontWeight: 500,
            color: "rgba(255,255,255,0.55)",
          }}
        >
          I
        </span>
        <Stroke
          size={15}
          color="rgba(255,255,255,0.55)"
          d="M10 13A5 5 0 0 0 17.07 13L20.07 10A5 5 0 0 0 13 2.93L11.29 4.64M14 11A5 5 0 0 0 6.93 11L3.93 14A5 5 0 0 0 11 21.07L12.71 19.36"
        />
        <span style={{ flex: 1 }} />
        <WinCopilotIcon size={16} />
        <Stroke
          size={16}
          color="#CCCCCC"
          d="M12 15A3 3 0 1 0 12 9A3 3 0 0 0 12 15ZM19.4 15A1.7 1.7 0 0 0 19.7 16.8L19.8 16.9A2 2 0 1 1 17 19.7L16.9 19.6A1.7 1.7 0 0 0 15.1 19.3A1.7 1.7 0 0 0 14 20.8V21A2 2 0 1 1 10 21V20.9A1.7 1.7 0 0 0 8.9 19.4A1.7 1.7 0 0 0 7.1 19.7L7 19.8A2 2 0 1 1 4.2 17L4.3 16.9A1.7 1.7 0 0 0 4.6 15.1A1.7 1.7 0 0 0 3.1 14H3A2 2 0 1 1 3 10H3.1A1.7 1.7 0 0 0 4.6 8.9A1.7 1.7 0 0 0 4.3 7.1L4.2 7A2 2 0 1 1 7 4.2L7.1 4.3A1.7 1.7 0 0 0 8.9 4.6H9A1.7 1.7 0 0 0 10 3.1V3A2 2 0 1 1 14 3V3.1A1.7 1.7 0 0 0 15.1 4.6A1.7 1.7 0 0 0 16.9 4.3L17 4.2A2 2 0 1 1 19.8 7L19.7 7.1A1.7 1.7 0 0 0 19.4 8.9V9A1.7 1.7 0 0 0 20.9 10H21A2 2 0 1 1 21 14H20.9A1.7 1.7 0 0 0 19.4 15Z"
        />
      </div>

      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: NOTE_LEFT - NOTES.left,
            top: NOTE_TOP - NOTES.top + i * noteLine,
            fontFamily: WINDOWS_MONO_FONT_FAMILY,
            fontSize: noteSize,
            lineHeight: `${noteLine}px`,
            fontWeight: 700,
            letterSpacing: 0,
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

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 32,
          backgroundColor: "#242424",
          borderTop: "1px solid rgba(255,255,255,0.07)",
          padding: "0 16px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          fontSize: 12,
          color: "#ADADAD",
          fontVariantNumeric: "tabular-nums",
          gap: 14,
        }}
      >
        <span>
          Ln {ln}, Col {col}
        </span>
        <VerticalDivider height={14} color="rgba(255,255,255,0.10)" />
        <span>{revealedChars} characters</span>
        <span style={{ flex: 1 }} />
        <span>100%</span>
        <VerticalDivider height={14} color="rgba(255,255,255,0.10)" />
        <span>Windows (CRLF)</span>
        <VerticalDivider height={14} color="rgba(255,255,255,0.10)" />
        <span>UTF-8</span>
      </div>
    </div>
  );
};

const EdgeWindow: React.FC<{
  config: GoogleSearchSceneConfig;
  frame: number;
  fps: number;
}> = ({ config, frame, fps }) => {
  const start = config.typingStartSec * fps;
  const step =
    ((config.typingEndSec - config.typingStartSec) * fps) /
    config.queryText.length;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: "#2B2B2B",
        boxShadow: WINDOW_SHADOW,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 44,
          backgroundColor: "#202020",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: "100%",
            paddingLeft: 12,
            gap: 10,
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: "#3A3A3E",
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none">
              <circle
                cx={12}
                cy={8.5}
                r={3.5}
                stroke="#E4E4E7"
                strokeWidth={1.8}
              />
              <path
                d="M5.5 19.5C6.2 15.8 8.8 14 12 14C15.2 14 17.8 15.8 18.5 19.5"
                stroke="#E4E4E7"
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            </svg>
          </div>
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            style={{ display: "block", flexShrink: 0 }}
          >
            <rect
              x={3.5}
              y={5}
              width={17}
              height={14}
              rx={2.5}
              stroke="#C8C8C8"
              strokeWidth={1.7}
            />
            <path
              d="M9 5V19"
              stroke="#C8C8C8"
              strokeWidth={1.6}
            />
          </svg>
          <div
            style={{
              position: "relative",
              width: 220,
              height: 36,
              marginTop: 8,
              marginLeft: 4,
              backgroundColor: "#2B2B2B",
              borderRadius: "8px 8px 0 0",
              padding: "0 12px",
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <TabConcaveFlares color="#2B2B2B" />
            <WinGoogleGIcon size={15} />
            <span style={{ fontSize: 13, color: "#FFFFFF", flex: 1 }}>
              Google
            </span>
            <Stroke size={11} color="#B5B5B5" d="M6 6L18 18M18 6L6 18" />
          </div>
          <div style={{ marginTop: 6, marginLeft: 4, display: "flex" }}>
            <Stroke size={16} color="#C8C8C8" d="M12 5V19M5 12H19" />
          </div>
        </div>
        <WindowsCaptionButtons height={44} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 44,
          height: 48,
          backgroundColor: "#2B2B2B",
          padding: "0 14px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <Stroke size={18} color="#E5E5E5" d="M19 12H5M11 6L5 12L11 18" />
        <Stroke size={18} color="#6E6E73" d="M5 12H19M13 6L19 12L13 18" />
        <Stroke
          size={18}
          color="#E5E5E5"
          d="M20 12A8 8 0 1 1 17.6 6.3M20 4V9H15"
        />
        <div
          style={{
            flex: 1,
            height: 34,
            borderRadius: 17,
            backgroundColor: "#1F1F1F",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
            padding: "0 14px",
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            gap: 10,
            fontSize: 15,
            color: "#F2F2F7",
          }}
        >
          <Stroke
            size={14}
            color="#A1A1AA"
            d="M7 11V8A5 5 0 0 1 17 8V11M5.5 11H18.5A1 1 0 0 1 19.5 12V20A1 1 0 0 1 18.5 21H5.5A1 1 0 0 1 4.5 20V12A1 1 0 0 1 5.5 11Z"
          />
          <span>{config.domain}</span>
          <span style={{ flex: 1 }} />
          <Stroke
            size={16}
            color="#C8C8C8"
            d="M12 3.5L14.63 8.83L20.5 9.69L16.25 13.83L17.25 19.68L12 16.92L6.75 19.68L7.75 13.83L3.5 9.69L9.37 8.83L12 3.5Z"
          />
        </div>
        <Stroke
          size={17}
          color="#E5E5E5"
          d="M10.5 4.5A2 2 0 1 1 14.5 4.5H18.5V8.5A2 2 0 1 0 18.5 12.5V16.5H14.5A2 2 0 1 0 10.5 16.5H6.5V12.5A2 2 0 1 1 6.5 8.5V4.5H10.5Z"
        />
        <Stroke
          size={17}
          color="#E5E5E5"
          d="M5 12H5.01M12 12H12.01M19 12H19.01"
        />
        <WinCopilotIcon size={22} />
      </div>

      <div
        style={{
          position: "absolute",
          left: VIEWPORT_X,
          right: VIEWPORT_X,
          top: VIEWPORT_Y,
          bottom: 6,
          borderRadius: 8,
          overflow: "hidden",
          backgroundColor: "#FFFFFF",
          boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.14)",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 32 - VIEWPORT_X,
            top: 118 - VIEWPORT_Y,
            display: "flex",
            alignItems: "center",
            gap: 26,
            fontSize: 18,
            color: "#3C4043",
          }}
        >
          <span>Gmail</span>
          <span>Images</span>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: "#E8EAED",
            }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            top: 194 - VIEWPORT_Y,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: POPPINS_FONT_FAMILY,
            fontWeight: 500,
            fontSize: 118,
            lineHeight: "160px",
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
            left: PILL.left - VIEWPORT_X,
            top: PILL.top - VIEWPORT_Y,
            width: PILL.width,
            height: PILL.height,
            borderRadius: PILL.height / 2,
            border: "1.5px solid #DADCE0",
            boxSizing: "border-box",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: PILL.left - VIEWPORT_X + 22,
            top: PILL.top - VIEWPORT_Y + 19,
          }}
        >
          <Stroke
            color="#5F6368"
            size={30}
            d="M10.5 17A6.5 6.5 0 1 0 10.5 4A6.5 6.5 0 0 0 10.5 17M15.5 15.5L20 20"
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: PILL.left - VIEWPORT_X + PILL.width - 58,
            top: PILL.top - VIEWPORT_Y + 18,
          }}
        >
          <Stroke
            color="#4285F4"
            size={32}
            d="M12 14.5A3 3 0 0 0 15 11.5V6.5A3 3 0 0 0 9 6.5V11.5A3 3 0 0 0 12 14.5M6 11.5A6 6 0 0 0 18 11.5M12 17.5V21"
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: QUERY_LEFT - VIEWPORT_X,
            top: PILL.top - VIEWPORT_Y,
            lineHeight: `${PILL.height}px`,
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
            top: PILL.top - VIEWPORT_Y + 106,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 18,
            fontSize: 20,
            color: "#3C4043",
          }}
        >
          {["Google Search", "I'm Feeling Lucky"].map((label) => (
            <span
              key={label}
              style={{
                padding: "14px 24px",
                borderRadius: 10,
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
            height: 54,
            padding: "0 36px",
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            gap: 34,
            fontSize: 18,
            color: "#5F6368",
            backgroundColor: "#F2F2F2",
          }}
        >
          <span>About</span>
          <span>Advertising</span>
          <span>Business</span>
          <span style={{ flex: 1 }}>How Search works</span>
          <span>Privacy</span>
          <span>Terms</span>
          <span>Settings</span>
        </div>
      </div>
    </div>
  );
};

const Toast: React.FC<{
  config: GoogleSearchSceneConfig;
  frame: number;
  start: number;
  avatarColor: string;
}> = ({ config, frame, start, avatarColor }) => (
  <div
    style={{
      position: "absolute",
      ...TOAST,
      borderRadius: 10,
      transform: `translateX(${560 * (1 - ramp(frame, start, 15, SWING))}px)`,
      backgroundColor: "#242428",
      boxShadow: TOAST_SHADOW,
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      padding: "14px 18px 16px 18px",
      boxSizing: "border-box",
      color: "#FFFFFF",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <WhatsAppLogoIcon size={18} />
        <span style={{ fontSize: 13, color: "#E4E4E7" }}>WhatsApp</span>
      </div>
      <span style={{ flex: 1 }} />
      <Stroke
        size={14}
        color="rgba(255,255,255,0.77)"
        d="M5 12H5.01M12 12H12.01M19 12H19.01"
      />
      <Stroke
        size={12}
        color="rgba(255,255,255,0.77)"
        d="M6 6L18 18M18 6L6 18"
      />
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: avatarColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <svg width={32} height={32} viewBox="0 0 24 24" fill="none">
          <circle cx={12} cy={8.5} r={4} fill="#FFFFFF" />
          <path
            d="M4.5 20.5C5.2 15.8 8.2 13.5 12 13.5C15.8 13.5 18.8 15.8 19.5 20.5Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        <div
          style={{
            fontSize: 18,
            fontWeight: 600,
            lineHeight: "23px",
            color: "#FFFFFF",
          }}
        >
          {config.notification.sender}
        </div>
        <div
          style={{
            fontSize: 17,
            lineHeight: "22px",
            color: "rgba(255,255,255,0.82)",
          }}
        >
          {config.notification.message}
        </div>
      </div>
    </div>
  </div>
);

const windowStyle = (
  box: typeof NOTES,
  transform: string
): React.CSSProperties => ({
  position: "absolute",
  ...box,
  transform,
});

export type WindowsDesktopWorldProps = DeviceWorldProps;

export const WindowsDesktopWorld: React.FC<WindowsDesktopWorldProps> = ({
  notes,
  google,
  exitFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { wallpaper, avatar } = useTheme();

  const lines = splitLines(notes.words);
  const maxChars = Math.max(1, ...lines.map((l) => joinWords(l).length));
  const noteSize = Math.min(72, Math.floor((NOTES.width - 96) / (maxChars * 0.6)));
  const noteLine = Math.round(noteSize * 1.32);

  const lineStart = (i: number) => lines[i][0].startSec * fps;
  const lineWidth = (i: number) =>
    estimateWidth(joinWords(lines[i]), noteSize, "mono");
  const lineY = (i: number) => NOTE_TOP + (i + 0.5) * noteLine;
  const lineZoom = (i: number) => Math.min(2.2, 1330 / lineWidth(i));
  const lineX = (i: number, share: number) => NOTE_LEFT + lineWidth(i) * share;

  const typing = google.typingStartSec * fps;
  const typingEnd = google.typingEndSec * fps;
  const spin = typing - 23;
  const alert = google.notification.appearSec * fps;
  const hold = Math.max(50, exitFrame - alert + 8);
  const queryX = EDGE.left + QUERY_LEFT;
  const queryWidth = estimateWidth(google.queryText, QUERY_SIZE, "windows") * 0.94;
  const queryZoom = Math.min(2.5, 1500 / queryWidth);
  const pillY = EDGE.top + PILL.top + PILL.height / 2;
  const cornerX = (zoom: number) => WIDTH + 12 - WIDTH / 2 / zoom;
  const cornerY = (zoom: number) => HEIGHT + 8 - HEIGHT / 2 / zoom;

  const aimX = path(frame, WIDTH / 2, [
    [1, 15, lineX(0, 0.42), PUSH],
    [16, 28, lineX(0, 0.56)],
    ...lines.slice(1).map((_, i): Move => [
      lineStart(i + 1) - 5,
      28,
      lineX(i + 1, 0.52),
    ]),
    [spin, 26, WIDTH / 2],
    [typing + 2, 22, queryX + queryWidth * 0.3, PUSH],
    [typing + 24, typingEnd - typing - 18, queryX + queryWidth * 0.56],
    [alert - 8, 24, cornerX(2.25), REFRAME],
    [alert + 4, hold, cornerX(2.55), PUSH],
  ]);
  const aimY = path(frame, HEIGHT / 2, [
    [1, 15, lineY(0) + 20, PUSH],
    ...lines.slice(1).map((_, i): Move => [
      lineStart(i + 1) - 5,
      26,
      lineY(i + 1) - 10,
    ]),
    [spin, 26, HEIGHT / 2],
    [typing + 2, 24, pillY - 40, PUSH],
    [typing + 26, 40, pillY],
    [alert - 8, 24, cornerY(2.25), REFRAME],
    [alert + 4, hold, cornerY(2.55), PUSH],
  ]);
  const scale = path(frame, 1, [
    [1, 15, lineZoom(0), PUSH],
    ...lines.slice(1).map((_, i): Move => [
      lineStart(i + 1) - 5,
      28,
      lineZoom(i + 1),
    ]),
    [spin, 26, 1],
    [typing + 2, 24, queryZoom * 0.82, PUSH],
    [typing + 26, 44, queryZoom],
    [alert - 8, 24, 2.25, REFRAME],
    [alert + 4, hold, 2.55, PUSH],
  ]);
  const rotateY = path(frame, 0, [
    [1, 15, 11, PUSH],
    [15, 28, -8],
    ...lines.slice(1).map((_, i): Move => [
      lineStart(i + 1) - 5,
      32,
      i % 2 === 0 ? 7 : -7,
    ]),
    [spin, 26, 0],
    [typing + 2, 22, 7, PUSH],
    [typing + 26, 34, -7],
    [alert - 8, 26, -5, REFRAME],
    [alert + 4, hold, 8, PUSH],
  ]);
  const rotateX = path(frame, 0, [
    ...(lines.length > 1 ? ([[lineStart(1) - 5, 28, 6]] as Move[]) : []),
    [spin, 26, 0],
    [typing + 26, 30, 5],
    [alert - 8, 22, 2, REFRAME],
  ]);

  const exit = Math.pow(Math.max(0, (frame - exitFrame) / 7), 3) * 2600;
  const turned = -360 * ramp(frame, spin, 47, SPIN);
  const opened = ramp(frame, typing - 13, 24, OPEN);
  const edgeActive = opened > 0.1;

  const camera = {
    perspective: LENS,
    screenY: HEIGHT / 2 - exit,
    aimX,
    aimY,
    scale,
    rotateX,
    rotateY,
  };
  const parallax = 0.45 + 0.55 * ramp(frame, alert - 8, 24, REFRAME);

  return (
    <AbsoluteFill
      style={{ backgroundColor: wallpaper[0], fontFamily: WINDOWS_UI_FONT_FAMILY }}
    >
      <Stage
        perspective={LENS}
        screenY={HEIGHT / 2 - exit}
        aimX={WIDTH / 2 + (aimX - WIDTH / 2) * parallax}
        aimY={HEIGHT / 2 + (aimY - HEIGHT / 2) * parallax}
        scale={1 + (scale - 1) * parallax}
        rotateX={rotateX * parallax}
        rotateY={rotateY * parallax}
      >
        <Desktop
          notes={notes}
          edgeActive={edgeActive}
          hasToast={frame >= alert - 1}
        />
      </Stage>
      <Stage {...camera}>
        <div style={windowStyle(NOTES, `rotateY(${turned}deg)`)}>
          <NotepadWindow
            lines={lines}
            noteSize={noteSize}
            noteLine={noteLine}
            frame={frame}
            fps={fps}
          />
        </div>
      </Stage>
      {opened > 0 ? (
        <Stage {...camera}>
          <div
            style={windowStyle(
              EDGE,
              `translateY(${520 * (1 - opened)}px) rotateY(${88 * (1 - opened)}deg)`
            )}
          >
            <EdgeWindow config={google} frame={frame} fps={fps} />
          </div>
          {frame >= alert - 3 ? (
            <Toast
              config={google}
              frame={frame}
              start={alert - 3}
              avatarColor={avatar}
            />
          ) : null}
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

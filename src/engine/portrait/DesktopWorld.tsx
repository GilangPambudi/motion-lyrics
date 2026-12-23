import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame, useVideoConfig } from "remotion";
import { AppIconTile } from "../AppIconTile";
import { POPPINS_FONT_FAMILY, UI_FONT_FAMILY } from "../fonts";
import { OS27IconName } from "../liquidGlass";
import {
  MacOSControlCenterIcon,
  OS27BatteryIcon,
  OS27WifiIcon,
} from "../StatusBarIcons";
import {
  GoogleSearchSceneConfig,
  IconStyle,
  NotesSceneConfig,
} from "../types";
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
import { GOOGLE_LETTERS, Stroke, Wallpaper } from "./PhoneWorld";
import { Stage } from "./Stage";
import { useTheme } from "./theme";
import { TrafficLights } from "./TrafficLights";

const WIDTH = 1920;
const HEIGHT = 1080;
const LENS = 1250;
const SPIN = Easing.bezier(0.7, 0.3, 0, 1);
const OPEN = Easing.bezier(0.15, 0.55, 0.2, 1);

const NOTES = { left: 44, top: 120, width: 1200, height: 790 };
const NOTE_LEFT = NOTES.left + 48;
const NOTE_TOP = NOTES.top + 128;
const NOTE_SIZE = 76;
const NOTE_LINE = 98;

const SAFARI = { left: 640, top: 170, width: 1230, height: 770 };
const PILL = { left: 220, top: 356, width: 790, height: 68 };
const QUERY_LEFT = PILL.left + 66;
const QUERY_SIZE = 27;

const BANNER = { left: 1400, top: 52, width: 492, height: 104 };

const DOCK: OS27IconName[] = [
  "finder",
  "apps",
  "safari",
  "messages",
  "mail",
  "maps",
  "photos",
  "facetime",
  "calendar",
  "reminders",
  "notes",
  "music",
  "appStore",
  "settings",
];

const MENUS = ["File", "Edit", "Format", "View", "Window", "Help"];

const Desktop: React.FC<{ notes: NotesSceneConfig; iconStyle?: IconStyle }> = ({
  notes,
  iconStyle,
}) => (
  <>
    <div
      style={{ position: "absolute", left: -900, top: -700, width: 3720, height: 2480 }}
    >
      <Wallpaper />
    </div>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: WIDTH,
        height: 40,
        padding: "0 24px",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        gap: 24,
        fontSize: 18,
        fontWeight: 500,
        color: "#FFFFFF",
      }}
    >
      <span style={{ fontWeight: 700 }}>Notes</span>
      {MENUS.map((label) => (
        <span key={label}>{label}</span>
      ))}
      <span style={{ flex: 1 }} />
      <OS27BatteryIcon percent={notes.batteryPercent} width={34} height={17} />
      <OS27WifiIcon width={23} height={17} />
      <MacOSControlCenterIcon width={21} height={19} />
      <span style={{ fontVariantNumeric: "tabular-nums" }}>
        {notes.statusDate} {notes.statusTime}
      </span>
    </div>
    <div
      style={{
        position: "absolute",
        left: (WIDTH - (DOCK.length * 78 + 28)) / 2,
        top: 966,
        width: DOCK.length * 78 + 28,
        height: 96,
        padding: "0 14px",
        boxSizing: "border-box",
        borderRadius: 30,
        display: "flex",
        alignItems: "center",
        gap: 8,
        backgroundColor: "rgba(255, 255, 255, 0.2)",
        boxShadow: "inset 0 0 0 1.5px rgba(255, 255, 255, 0.22)",
      }}
    >
      {DOCK.map((name) => (
        <AppIconTile key={name} name={name} size={70} iconStyle={iconStyle} />
      ))}
    </div>
  </>
);

const toolPill: React.CSSProperties = {
  height: 46,
  borderRadius: 23,
  padding: "0 16px",
  display: "flex",
  alignItems: "center",
  gap: 22,
  backgroundColor: "#2C2C2E",
};

const NotesWindow: React.FC<{
  config: NotesSceneConfig;
  frame: number;
  fps: number;
}> = ({ config, frame, fps }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      borderRadius: 26,
      overflow: "hidden",
      backgroundColor: "#1C1C1E",
      boxShadow: "inset 0 0 0 1.5px rgba(255, 255, 255, 0.12)",
    }}
  >
    <div
      style={{
        position: "absolute",
        left: 26,
        right: 26,
        top: 18,
        display: "flex",
        alignItems: "center",
        gap: 18,
      }}
    >
      <TrafficLights size={16} />
      <div style={{ ...toolPill, marginLeft: 14 }}>
        <Stroke size={26} d="M4 5.5H20V18.5H4ZM9.5 5.5V18.5" />
        <Stroke size={26} d="M14.5 5L8 12L14.5 19" />
        <Stroke
          size={26}
          d="M19 12V19A1.5 1.5 0 0 1 17.5 20.5H5.5A1.5 1.5 0 0 1 4 19V7A1.5 1.5 0 0 1 5.5 5.5H12M10 14.5L10.6 11.8L18.5 4L20.5 6L12.7 13.9Z"
        />
      </div>
      <div style={{ ...toolPill, margin: "0 auto" }}>
        <span style={{ fontSize: 23, fontWeight: 500, color: "#8E8E93" }}>Aa</span>
        <Stroke size={26} d="M5 7H5.01M10 7H20M5 12H5.01M10 12H20M5 17H5.01M10 17H20" />
        <Stroke size={26} d="M4 5.5H20V18.5H4ZM4 12H20M12 5.5V18.5" />
        <Stroke
          size={26}
          d="M19 11L11.5 18.5A4.5 4.5 0 0 1 5 12L12.5 4.5A3 3 0 0 1 17 9L9.8 16.2A1.5 1.5 0 0 1 7.6 14L14 7.6"
        />
      </div>
      <div style={toolPill}>
        <Stroke size={26} d="M12 15V4M8 7.5L12 3.5L16 7.5M7 11H5.5V20.5H18.5V11H17" />
        <Stroke size={26} d="M10.5 17A6.5 6.5 0 1 0 10.5 4A6.5 6.5 0 0 0 10.5 17M15.5 15.5L20 20" />
      </div>
    </div>
    {splitLines(config.words).map((line, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: NOTE_LEFT - NOTES.left,
          top: NOTE_TOP - NOTES.top + i * NOTE_LINE,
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
  </div>
);

const SafariWindow: React.FC<{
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
        borderRadius: 26,
        overflow: "hidden",
        backgroundColor: "#FFFFFF",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          height: 72,
          padding: "0 26px",
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 22,
          backgroundColor: "#2C2C2E",
        }}
      >
        <TrafficLights size={16} />
        <Stroke size={27} d="M4 5.5H20V18.5H4ZM9.5 5.5V18.5" />
        <Stroke size={27} d="M14.5 5L8 12L14.5 19" />
        <Stroke size={27} color="#6E6E73" d="M9.5 5L16 12L9.5 19" />
        <div
          style={{
            flex: 1,
            margin: "0 70px",
            height: 44,
            borderRadius: 22,
            backgroundColor: "#1C1C1E",
            textAlign: "center",
            fontSize: 21,
            lineHeight: "43px",
            color: "#F2F2F7",
          }}
        >
          {config.domain}
        </div>
        <Stroke size={27} d="M12 15V4M8 7.5L12 3.5L16 7.5M7 11H5.5V20.5H18.5V11H17" />
        <Stroke size={27} d="M12 5V19M5 12H19" />
        <Stroke size={27} d="M8.5 8.5H20V20H8.5ZM15.5 5H5V15.5" />
      </div>
      <div
        style={{
          position: "absolute",
          right: 32,
          top: 98,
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
          style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: "#E8EAED" }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: 172,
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
          ...PILL,
          borderRadius: PILL.height / 2,
          border: "1.5px solid #DADCE0",
          boxSizing: "border-box",
        }}
      />
      <div style={{ position: "absolute", left: PILL.left + 22, top: PILL.top + 19 }}>
        <Stroke
          color="#5F6368"
          size={30}
          d="M10.5 17A6.5 6.5 0 1 0 10.5 4A6.5 6.5 0 0 0 10.5 17M15.5 15.5L20 20"
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: PILL.left + PILL.width - 58,
          top: PILL.top + 18,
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
          left: QUERY_LEFT,
          top: PILL.top,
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
          top: PILL.top + 106,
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
          height: 60,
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
  );
};

const Banner: React.FC<{
  config: GoogleSearchSceneConfig;
  frame: number;
  start: number;
  iconStyle?: IconStyle;
}> = ({ config, frame, start, iconStyle }) => (
  <div
    style={{
      position: "absolute",
      ...BANNER,
      borderRadius: 30,
      transform: `translateX(${640 * (1 - ramp(frame, start, 15, SWING))}px)`,
      backgroundColor: "#3A3A3D",
      boxShadow: "inset 0 0 0 1.5px rgba(255, 255, 255, 0.14)",
      display: "flex",
      alignItems: "center",
      gap: 18,
      padding: "0 22px 0 20px",
      boxSizing: "border-box",
      color: "#FFFFFF",
    }}
  >
    <AppIconTile name="messages" size={62} iconStyle={iconStyle} />
    <div style={{ flex: 1, fontSize: 24, lineHeight: "32px" }}>
      <div style={{ fontWeight: 600 }}>{config.notification.sender}</div>
      <div>{config.notification.message}</div>
    </div>
    <span
      style={{
        alignSelf: "flex-start",
        marginTop: 22,
        fontSize: 19,
        color: "rgba(235, 235, 245, 0.6)",
      }}
    >
      {config.notification.timeLabel}
    </span>
  </div>
);

const windowStyle = (box: typeof NOTES, transform: string): React.CSSProperties => ({
  position: "absolute",
  ...box,
  transform,
});

export type DesktopWorldProps = {
  notes: NotesSceneConfig;
  google: GoogleSearchSceneConfig;
  iconStyle?: IconStyle;
  exitFrame: number;
};

export const DesktopWorld: React.FC<DesktopWorldProps> = ({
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
  const lineZoom = (i: number) => Math.min(2.2, 1330 / lineWidth(i));
  const lineX = (i: number, share: number) => NOTE_LEFT + lineWidth(i) * share;

  const typing = google.typingStartSec * fps;
  const typingEnd = google.typingEndSec * fps;
  const spin = typing - 23;
  const alert = google.notification.appearSec * fps;
  const hold = Math.max(50, exitFrame - alert + 8);
  const queryX = SAFARI.left + QUERY_LEFT;
  const queryWidth = estimateWidth(google.queryText, QUERY_SIZE, "ui") * 0.94;
  const queryZoom = Math.min(2.5, 1500 / queryWidth);
  const pillY = SAFARI.top + PILL.top + PILL.height / 2;
  const bannerX = BANNER.left + BANNER.width / 2;
  const bannerY = BANNER.top + BANNER.height / 2;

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
    [alert - 8, 24, bannerX - 60, REFRAME],
    [alert + 4, hold, bannerX - 90, PUSH],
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
    [alert - 8, 24, bannerY + 34, REFRAME],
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
    [alert - 8, 24, 2.3, REFRAME],
    [alert + 4, hold, 2.65, PUSH],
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
    [alert + 4, hold, 9, PUSH],
  ]);
  const rotateX = path(frame, 0, [
    [lineStart(1) - 5, 28, 6],
    [spin, 26, 0],
    [typing + 26, 30, 5],
    [alert - 8, 22, -2, REFRAME],
  ]);

  const exit = Math.pow(Math.max(0, (frame - exitFrame) / 7), 3) * 2600;
  const turned = -360 * ramp(frame, spin, 47, SPIN);
  const opened = ramp(frame, typing - 13, 24, OPEN);

  const camera = {
    perspective: LENS,
    screenY: HEIGHT / 2 - exit,
    aimX,
    aimY,
    scale,
    rotateX,
    rotateY,
  };
  const parallax = 0.45;

  return (
    <AbsoluteFill
      style={{ backgroundColor: wallpaper[0], fontFamily: UI_FONT_FAMILY }}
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
        <Desktop notes={notes} iconStyle={iconStyle} />
      </Stage>
      <Stage {...camera}>
        <div style={windowStyle(NOTES, `rotateY(${turned}deg)`)}>
          <NotesWindow config={notes} frame={frame} fps={fps} />
        </div>
      </Stage>
      {opened > 0 ? (
        <Stage {...camera}>
          <div
            style={windowStyle(
              SAFARI,
              `translateY(${520 * (1 - opened)}px) rotateY(${88 * (1 - opened)}deg)`
            )}
          >
            <SafariWindow config={google} frame={frame} fps={fps} />
          </div>
          {frame >= alert - 3 ? (
            <Banner
              config={google}
              frame={frame}
              start={alert - 3}
              iconStyle={iconStyle}
            />
          ) : null}
        </Stage>
      ) : null}
    </AbsoluteFill>
  );
};

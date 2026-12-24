import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  ONEUI_FONT_FAMILY,
  UI_FONT_FAMILY,
  WINDOWS_UI_FONT_FAMILY,
} from "../fonts";
import { MusicPlayerSceneConfig, PlatformStyle } from "../types";
import {
  DOLLY,
  estimateWidth,
  joinWords,
  Move,
  path,
  ramp,
  SPIN_OUT,
  splitLines,
  SWING,
  TRUCK,
} from "./motion";
import { Stage } from "./Stage";
import { useTheme } from "./theme";

const LEFT = 80;
const FONT_SIZE = 82;
const LINE_STEP = 142;
const FIRST_LINE = 300;
const PERSPECTIVE = 1300;
const WORD_RISE = 9;

export type MusicWorldProps = {
  config: MusicPlayerSceneConfig;
  shiftX: number;
  backdrop: number;
  platform?: PlatformStyle;
};

export const MusicWorld: React.FC<MusicWorldProps> = ({
  config,
  shiftX,
  backdrop,
  platform,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const theme = useTheme();
  const wide = width > height;
  const fontFamily =
    platform === "windows"
      ? WINDOWS_UI_FONT_FAMILY
      : platform === "oneui"
        ? ONEUI_FONT_FAMILY
        : UI_FONT_FAMILY;
  const widthFace =
    platform === "windows" ? "windows" : platform === "oneui" ? "oneui" : "ui";
  const coverRadius = platform === "windows" ? 12 : platform === "oneui" ? 28 : 20;
  const coverShadow =
    platform === "windows" || platform === "oneui"
      ? "0 10px 20px rgba(0, 0, 0, 0.35)"
      : undefined;

  const start = config.startSec * fps;
  const cut = config.endSec * fps;
  const active = splitLines(config.activeWords);
  const activeY = (i: number) => FIRST_LINE + LINE_STEP * (i + 1);
  const lineWidth = (i: number) =>
    estimateWidth(joinWords(active[i]), FONT_SIZE, widthFace);
  const rows = [
    { text: config.pastLine.split(", ").pop() ?? "", y: FIRST_LINE },
    ...config.upcomingLines.map((text, i) => ({
      text,
      y: FIRST_LINE + LINE_STEP * (active.length + 1 + i),
    })),
  ];

  const lineMoves = active.flatMap((line, i): Move[] => {
    const begin = line[0].startSec * fps;
    const next = active[i + 1]?.[0].startSec;
    const end = next === undefined ? cut : next * fps;
    const travel: Move = [
      begin + (i === 0 ? 8 : 4),
      Math.max(12, end - begin - (i === 0 ? 10 : 2)),
      LEFT + lineWidth(i) * (wide ? 0.6 : 0.7),
      TRUCK,
    ];
    return i === 0
      ? [travel]
      : [[begin - 9, 16, LEFT + (wide ? 320 : 210), SWING], travel];
  });

  const aimX = path(frame, wide ? 620 : 470, [
    [start + 2, 18, wide ? 430 : 330, DOLLY],
    ...lineMoves,
  ]);
  const aimY = path(frame, 480, [
    [start + 2, 20, activeY(0), DOLLY],
    ...active.slice(1).map((line, i): Move => [
      line[0].startSec * fps - 9,
      18,
      activeY(i + 1),
      SWING,
    ]),
  ]);
  const z = path(frame, 0, [[start + 2, 20, 470, DOLLY]]);
  const roll = 88 * ramp(frame, cut - 15, 15, SPIN_OUT);

  const lineStyle: React.CSSProperties = {
    position: "absolute",
    left: LEFT,
    fontSize: FONT_SIZE,
    lineHeight: `${LINE_STEP}px`,
    marginTop: -LINE_STEP / 2,
    fontWeight: 700,
    letterSpacing: "-0.02em",
    whiteSpace: "pre",
  };

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: backdrop,
          background: theme.musicBackdrop,
        }}
      />
      <AbsoluteFill style={{ transform: `rotate(${roll}deg)`, overflow: "visible" }}>
        <Stage
          perspective={PERSPECTIVE}
          screenX={width / 2 + shiftX}
          screenY={wide ? 560 : 1010}
          aimX={aimX}
          aimY={aimY}
          z={z}
        >
          <div
            style={{
              position: "absolute",
              left: LEFT,
              top: 0,
              width: 1000,
              display: "flex",
              alignItems: "center",
              gap: 34,
              fontFamily,
              color: "#FFFFFF",
            }}
          >
            {config.albumCoverSrc ? (
              <Img
                src={staticFile(config.albumCoverSrc)}
                style={{
                  width: 176,
                  height: 176,
                  borderRadius: coverRadius,
                  objectFit: "cover",
                  boxShadow: coverShadow,
                }}
              />
            ) : (
              <div
                style={{
                  width: 176,
                  height: 176,
                  borderRadius: coverRadius,
                  backgroundColor: config.albumAccentColor ?? "#CC3424",
                  boxShadow: coverShadow,
                  display: "flex",
                  alignItems: "flex-end",
                  padding: 18,
                  boxSizing: "border-box",
                  fontWeight: 700,
                  fontSize: 30,
                  lineHeight: "32px",
                }}
              >
                {config.albumLabelMain}
              </div>
            )}
            <div style={{ fontSize: 46, lineHeight: "60px" }}>
              <div style={{ fontWeight: 700 }}>{config.title}</div>
              <div style={{ color: theme.artistText }}>
                {config.artist}
              </div>
            </div>
          </div>
          {rows.map((row, i) => (
            <div
              key={row.text}
              style={{
                ...lineStyle,
                top: row.y,
                fontFamily,
                color: theme.mutedLyric,
                transform: `translateZ(${i === 0 ? 60 : 150 + i * 45}px)`,
                transformOrigin: "0 50%",
              }}
            >
              {row.text}
            </div>
          ))}
          {active.map((line, i) => (
            <div
              key={i}
              style={{
                ...lineStyle,
                top: activeY(i),
                fontFamily,
                color: "#FFFFFF",
                transform: `translateZ(${100 + i * 30}px)`,
              }}
            >
              {line.map((word, j) => {
                const begin = word.startSec * fps - 7;
                return (
                  <span
                    key={j}
                    style={{
                      display: "inline-block",
                      whiteSpace: "pre",
                      opacity: ramp(frame, begin, WORD_RISE),
                      transform: `translateY(${1.1 * (1 - ramp(frame, begin + 2, WORD_RISE))}em)`,
                    }}
                  >
                    {word.text + (j < line.length - 1 ? " " : "")}
                  </span>
                );
              })}
            </div>
          ))}
        </Stage>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

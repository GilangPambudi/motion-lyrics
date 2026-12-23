import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY_FONT_FAMILY } from "../fonts";
import { NotebookPaperSceneConfig, TimedWord } from "../types";
import {
  estimateWidth,
  joinWords,
  path,
  PRISM,
  ramp,
  SPIN_IN,
  splitLines,
  ZOOM_A,
  ZOOM_B,
} from "./motion";

const LINE_HEIGHT = 0.86;
const FINAL_ROLL = 78;

type Fit = { width: number; maxSize: number };

const TALL: Fit = { width: 860, maxSize: 430 };
const WIDE: Fit = { width: 1400, maxSize: 330 };

type Face = {
  width: number;
  lines: TimedWord[][];
  sizes: number[];
  height: number;
  start: number;
};

const buildFace = (words: TimedWord[], fps: number, fit: Fit): Face => {
  const lines = splitLines(words);
  const sizes = lines.map((line) =>
    Math.min(
      fit.maxSize,
      fit.width / estimateWidth(joinWords(line), 1, "display")
    )
  );
  return {
    width: fit.width,
    lines,
    sizes,
    height: sizes.reduce((sum, size) => sum + size * LINE_HEIGHT, 0),
    start: words[0].startSec * fps,
  };
};

const FaceText: React.FC<{ face: Face; frame: number; fps: number }> = ({
  face,
  frame,
  fps,
}) => {
  const words = face.lines.flat();
  return (
    <>
      {face.lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontSize: face.sizes[i],
            height: face.sizes[i] * LINE_HEIGHT,
            lineHeight: `${face.sizes[i] * LINE_HEIGHT * 1.08}px`,
            whiteSpace: "pre",
            textAlign: "center",
          }}
        >
          {line.map((word, j) => {
            const next = words[words.indexOf(word) + 1];
            const gap = next ? (next.startSec - word.startSec) * fps : 9;
            return (
              <span
                key={j}
                style={{
                  opacity: ramp(
                    frame,
                    word.startSec * fps - 3,
                    Math.min(13, Math.max(6, gap + 1))
                  ),
                }}
              >
                {word.text + (j < line.length - 1 ? " " : "")}
              </span>
            );
          })}
        </div>
      ))}
    </>
  );
};

const Prism: React.FC<{
  from: Face;
  to?: Face;
  direction: 1 | -1;
  color: string;
  frame: number;
  fps: number;
}> = ({ from, to, direction, color, frame, fps }) => {
  const roll = to
    ? FINAL_ROLL * ramp(frame, to.start - 9, direction === 1 ? 32 : 36, PRISM)
    : 0;
  const share = roll / FINAL_ROLL;
  const edge =
    direction *
    (from.height / 2 - (share * (from.height + (to?.height ?? 0))) / 2);
  const base: React.CSSProperties = {
    position: "absolute",
    left: -from.width,
    width: from.width * 2,
    color,
    fontFamily: DISPLAY_FONT_FAMILY,
  };
  const turn = (degrees: number) =>
    `perspective(760px) translateY(${edge}px) rotateX(${direction * degrees}deg)`;
  return (
    <>
      <div
        style={{
          ...base,
          top: direction === 1 ? -from.height : 0,
          transformOrigin: direction === 1 ? "50% 100%" : "50% 0%",
          transform: turn(roll),
        }}
      >
        <FaceText face={from} frame={frame} fps={fps} />
      </div>
      {to ? (
        <div
          style={{
            ...base,
            top: direction === 1 ? 0 : -to.height,
            transformOrigin: direction === 1 ? "50% 0%" : "50% 100%",
            transform: turn(roll - 90),
          }}
        >
          <FaceText face={to} frame={frame} fps={fps} />
        </div>
      ) : null}
    </>
  );
};

export type PaperWorldProps = {
  config: NotebookPaperSceneConfig;
};

export const PaperWorld: React.FC<PaperWorldProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const wide = width > height;
  const fit = wide ? WIDE : TALL;
  const rise = wide ? 300 : 430;
  const drop = wide ? 110 : 190;
  const sweep = wide ? 2300 : 1300;

  const cut = config.startSec * fps;
  const exit = (config.transitionOutSec ?? config.endSec - 0.35) * fps;
  const color = config.accentColor ?? "#B31B1E";
  const phrases = config.phrases.map((phrase) => phrase.words ?? []);
  const opening = phrases.slice(0, 2).map((words) => buildFace(words, fps, fit));
  const closing = splitLines(phrases.slice(2).flat()).map((line) =>
    buildFace(line.map((word) => ({ ...word, lineBreakBefore: false })), fps, fit)
  );

  const pull = closing[0].start - 16;
  const angle =
    path(frame, -144, [[cut, 74, -0.6, SPIN_IN]]) +
    0.19 * Math.max(0, frame - cut - 58);
  const spacing = path(frame, 208, [
    [cut, 54, 141, ZOOM_A],
    [pull, 43, 73, ZOOM_B],
  ]);
  const pulled = ramp(frame, pull, 43, ZOOM_B);
  const depth = 141 / spacing;
  const openingScale = 0.72 / (depth - 0.28);
  const closingScale = Math.min(6, 0.72 / Math.max(0.1, depth - 1.21));

  const push = Math.pow(Math.max(0, (frame - exit + 5) / 21), 3);
  const fade = 1 - Math.pow(ramp(frame, exit, 15), 2.9);
  const offset = -0.1 - 1.07 * pulled;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <AbsoluteFill
        style={{ backgroundColor: "#F6F5E8", opacity: fade, overflow: "hidden" }}
      >
        <div
          style={{
            position: "absolute",
            left: width / 2,
            top: height / 2,
            transform: `rotate(${angle}deg)`,
          }}
        >
          {Array.from({ length: 41 }, (_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: -1400,
                width: 2800,
                top: (i - 20 + offset + 1) * spacing,
                height: Math.max(3, spacing * 0.055),
                backgroundColor: "#E1DFD3",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              transform: `translate(${120 * pulled - 260 * push}px, ${-rise * pulled}px) scale(${openingScale})`,
            }}
          >
            <Prism
              from={opening[0]}
              to={opening[1]}
              direction={1}
              color={color}
              frame={frame}
              fps={fps}
            />
          </div>
          {frame >= closing[0].start - 4 ? (
            <div
              style={{
                position: "absolute",
                transform: `translate(${-20 * closingScale - sweep * push}px, ${drop * closingScale}px) scale(${closingScale})`,
              }}
            >
              <Prism
                from={closing[0]}
                to={closing[1]}
                direction={-1}
                color={color}
                frame={frame}
                fps={fps}
              />
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

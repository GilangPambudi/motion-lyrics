import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY_FONT_FAMILY } from "../fonts";
import { KineticFinaleSceneConfig, TimedWord } from "../types";
import {
  estimateWidth,
  joinWords,
  LONG_PAN,
  path,
  PUSH,
  ramp,
  ROLL,
  SWING,
} from "./motion";

const FONT_SIZE = 350;
const HALF_LINE = 142;

const wordCenter = (words: TimedWord[], index: number): number =>
  estimateWidth(
    `${joinWords(words.slice(0, index))}${index > 0 ? " " : ""}`,
    FONT_SIZE,
    "display"
  ) +
  estimateWidth(words[index].text, FONT_SIZE, "display") / 2;

const Line: React.FC<{ words: TimedWord[]; frame: number; fps: number }> = ({
  words,
  frame,
  fps,
}) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: -FONT_SIZE / 2,
      height: FONT_SIZE,
      lineHeight: `${FONT_SIZE * 1.08}px`,
      fontFamily: DISPLAY_FONT_FAMILY,
      fontSize: FONT_SIZE,
      whiteSpace: "pre",
      color: "#EBEBEB",
    }}
  >
    {words.map((word, i) => {
      const next = words[i + 1];
      const gap = next ? (next.startSec - word.startSec) * fps : 16;
      return (
        <span
          key={i}
          style={{
            opacity: ramp(
              frame,
              word.startSec * fps - 3,
              Math.min(16, Math.max(7, gap + 2))
            ),
          }}
        >
          {word.text + (next ? " " : "")}
        </span>
      );
    })}
  </div>
);

export type FinaleWorldProps = {
  config: KineticFinaleSceneConfig;
};

export const FinaleWorld: React.FC<FinaleWorldProps> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opener = config.openerWords ?? [];
  const top = [...opener, ...config.flipLineWords];
  const bottom = config.closingGroups.flatMap((group) => group.words);
  const start = top[0].startSec * fps;
  const flipLine = config.flipLineWords[0].startSec * fps;
  const flip = config.flipStartSec * fps;
  const bottomStart = bottom[0].startSec * fps;
  const bottomEnd = bottom[bottom.length - 1].startSec * fps;

  const openerCenter =
    estimateWidth(joinWords(opener.length ? opener : [top[0]]), FONT_SIZE, "display") / 2;
  const topAim = path(frame, openerCenter, [
    [
      flipLine - 6,
      flip - flipLine + 24,
      (wordCenter(top, top.length - 1) + wordCenter(top, top.length - 2)) / 2,
      SWING,
    ],
  ]);
  const bottomAim = path(frame, wordCenter(bottom, 0) + 120, [
    [
      bottomStart + 3,
      bottomEnd - bottomStart + 26,
      wordCenter(bottom, bottom.length - 1) * 0.7 +
        wordCenter(bottom, bottom.length - 2) * 0.3,
      LONG_PAN,
    ],
  ]);
  const scale = path(frame, 0.52, [[start + 2, 28, 1, PUSH]]);
  const yaw = path(frame, -8, [
    [start + 4, 28, 12.5, SWING],
    [flip - 13, 40, -10, SWING],
  ]);
  const roll = 180 * ramp(frame, flip, 30, ROLL);
  const dim = 1 - 0.75 * ramp(frame, flip + 11, 11);

  return (
    <AbsoluteFill style={{ perspective: 760, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 940,
          transformStyle: "preserve-3d",
          transform: `rotateY(${yaw}deg) rotateZ(${roll}deg) scale(${scale})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            opacity: dim,
            transform: `translate(${-topAim}px, ${HALF_LINE}px)`,
          }}
        >
          <Line words={top} frame={frame} fps={fps} />
        </div>
        {frame >= bottomStart - 4 ? (
          <div
            style={{
              position: "absolute",
              transform: `rotate(180deg) translate(${-bottomAim}px, ${HALF_LINE}px)`,
            }}
          >
            <Line words={bottom} frame={frame} fps={fps} />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

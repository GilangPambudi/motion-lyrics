import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { DISPLAY_FONT_FAMILY } from "../fonts";
import { KineticFinaleSceneConfig, TimedWord } from "../types";
import {
  estimateWidth,
  joinWords,
  LONG_PAN,
  Move,
  path,
  PUSH,
  ramp,
  ROLL,
  SWING,
} from "./motion";
import { useTheme } from "./theme";

const FONT_SIZE = 350;
const HALF_LINE = 142;

const wordCenter = (words: TimedWord[], index: number): number =>
  estimateWidth(
    `${joinWords(words.slice(0, index))}${index > 0 ? " " : ""}`,
    FONT_SIZE,
    "display"
  ) +
  estimateWidth(words[index].text, FONT_SIZE, "display") / 2;

const beat = (
  seconds: number,
  pulse: KineticFinaleSceneConfig["closingPulse"]
): number => {
  if (!pulse || seconds < pulse.startSec) {
    return 0;
  }
  const phase = ((seconds - pulse.startSec) / pulse.intervalSec) % 1;
  return ramp(phase, 0, 0.15) * Math.pow(1 - phase, 2);
};

const Line: React.FC<{
  words: TimedWord[];
  frame: number;
  fps: number;
  color: string;
}> = ({ words, frame, fps, color }) => (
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
      color,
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
  const { fps, width, height } = useVideoConfig();
  const wide = width > height;
  const { sway, finaleText } = useTheme();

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
  const lastWordWeight = 0.5 + 0.4 * sway;
  const topAim = path(
    frame,
    openerCenter,
    config.flipLinePans?.map(({ startSec, durationSec, word }): Move => [
      startSec * fps,
      durationSec * fps,
      wordCenter(top, word),
      SWING,
    ]) ?? [
      [
        flipLine - 6,
        flip - flipLine + 24,
        wordCenter(top, top.length - 1) * lastWordWeight +
          wordCenter(top, Math.max(0, top.length - 2)) * (1 - lastWordWeight),
        SWING,
      ],
    ]
  );
  const closingWeight = wide ? 0.5 : 0.7;
  const bottomAim = path(frame, wordCenter(bottom, 0) + 120, [
    [
      bottomStart + 3,
      bottomEnd - bottomStart + 26,
      wordCenter(bottom, bottom.length - 1) * closingWeight +
        wordCenter(bottom, Math.max(0, bottom.length - 2)) *
          (1 - closingWeight),
      LONG_PAN,
    ],
    ...(config.closingPans ?? []).map(
      ({ startSec, durationSec, word }): Move => [
        startSec * fps,
        durationSec * fps,
        wordCenter(bottom, word),
        SWING,
      ]
    ),
  ]);
  const settled = bottomEnd + 8;
  const closing = Math.max(1, config.visualFadeOutEndSec * fps - settled);
  const scale =
    path(frame, 0.52, [
      [start + 2, 28, 1, PUSH],
      [settled, closing, 1 - 0.3 * sway, SWING],
    ]) *
    (1 + 0.06 * beat(frame / fps, config.closingPulse));
  const yaw = path(frame, -8, [
    [start + 4, 28, 12.5, SWING],
    [flip - 13, 40, -10, SWING],
    [settled + 10, closing, -10 + 20 * sway, SWING],
  ]);
  const roll = 180 * ramp(frame, flip, 30, ROLL);
  const dim = 1 - 0.75 * ramp(frame, flip + 11, 11);

  return (
    <AbsoluteFill
      style={{ perspective: wide ? 1200 : 760, overflow: "hidden" }}
    >
      <div
        style={{
          position: "absolute",
          left: width / 2,
          top: wide ? height / 2 : 940,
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
          <Line words={top} frame={frame} fps={fps} color={finaleText} />
        </div>
        {frame >= bottomStart - 4 ? (
          <div
            style={{
              position: "absolute",
              transform: `rotate(180deg) translate(${-bottomAim}px, ${HALF_LINE}px)`,
            }}
          >
            <Line words={bottom} frame={frame} fps={fps} color={finaleText} />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

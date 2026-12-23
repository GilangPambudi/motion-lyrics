import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { UI_FONT_FAMILY } from "../fonts";
import { IMessageSceneConfig } from "../types";
import {
  estimateWidth,
  LIST_RISE,
  Move,
  path,
  PULL_BACK,
  PUSH,
  ramp,
  SWING,
  WHIP_LAND,
} from "./motion";
import { Stage } from "./Stage";

const RIGHT_EDGE = 1034;
const FONT_SIZE = 78;
const BUBBLE_HEIGHT = 142;
const SLOT = 162;
const PADDING = 46;

export type MessagesWorldProps = {
  config: IMessageSceneConfig;
  enterFrame: number;
  exitFrame: number;
  shiftX: number;
};

export const MessagesWorld: React.FC<MessagesWorldProps> = ({
  config,
  enterFrame,
  exitFrame,
  shiftX,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: frameWidth, height: frameHeight } = useVideoConfig();
  const wide = frameWidth > frameHeight;
  const inputLeft = wide ? -520 : 40;

  const bubbles = config.bubbles.map((bubble, i) => {
    const width =
      estimateWidth(bubble.text, FONT_SIZE, "ui") * 0.94 + PADDING * 2;
    const zoom = Math.min(1.62, (wide ? 1300 : 950) / width);
    const lookLeft = wide
      ? Math.max(0, Math.min(190, (1500 / zoom - width) / 2))
      : 0;
    return {
      ...bubble,
      birth: bubble.appearSec * fps,
      width,
      center: RIGHT_EDGE - width / 2 - lookLeft,
      zoom,
      lead: i === 0 ? 0 : width > 900 ? 10 : 2,
    };
  });
  const first = bubbles[0];
  const rest = bubbles.slice(1);
  const lastBubble = bubbles[bubbles.length - 1];
  const finalPush = exitFrame - 26;

  const listY = path(
    frame,
    0,
    rest.map((bubble, i): Move => [
      bubble.birth - bubble.lead,
      28 + bubble.lead,
      -SLOT * (i + 1),
      bubble.lead > 2 ? PULL_BACK : LIST_RISE,
    ])
  );
  const scale = path(frame, 1.12, [
    [enterFrame + 12, 28, first.zoom, SWING],
    ...rest.map((bubble): Move => [
      bubble.birth - bubble.lead,
      28 + bubble.lead,
      bubble.zoom,
      bubble.lead > 2 ? PULL_BACK : LIST_RISE,
    ]),
    [finalPush, 20, lastBubble.zoom * (wide ? 1.12 : 1.55), PUSH],
  ]);
  const aimX = path(frame, first.center - 90, [
    [enterFrame + 12, 28, first.center, SWING],
    ...rest.map((bubble): Move => [
      bubble.birth - bubble.lead,
      30 + bubble.lead,
      bubble.center,
      bubble.lead > 2 ? PULL_BACK : LIST_RISE,
    ]),
    [finalPush, 22, wide ? lastBubble.center + 30 : RIGHT_EDGE - 250, PUSH],
  ]);
  const rotateY = path(frame, -8, [
    [enterFrame + 12, 28, -12, SWING],
    ...rest.map((bubble, i): Move => [
      bubble.birth - bubble.lead,
      30 + bubble.lead,
      i % 2 === 0 ? 14 : -13,
      bubble.lead > 2 ? PULL_BACK : LIST_RISE,
    ]),
    [finalPush, 22, -16, PUSH],
  ]);
  const rotateZ = path(frame, 9, [
    [enterFrame, 9, -3],
    [enterFrame + 7, 16, 0],
  ]);
  const entry = 2700 * (1 - ramp(frame, enterFrame, 28, WHIP_LAND));

  return (
    <Stage
      perspective={1300}
      screenX={frameWidth / 2 + shiftX}
      screenY={(wide ? 560 : 1010) + entry}
      aimX={aimX}
      aimY={-20}
      scale={scale}
      rotateY={rotateY}
      rotateZ={rotateZ}
    >
      <div
        style={{
          position: "absolute",
          left: -2600,
          top: -1500,
          width: 6000,
          height: 6000,
          backgroundColor: "#000000",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: inputLeft - 40,
          top: listY - 250,
          width: 1120 - inputLeft,
          textAlign: "center",
          fontFamily: UI_FONT_FAMILY,
          fontSize: 34,
          fontWeight: 500,
          color: "#8E8E93",
        }}
      >
        {config.timestampLabel}
      </div>
      {bubbles.map((bubble, i) => {
        if (frame < bubble.birth - 4 && i > 0) {
          return null;
        }
        const letters = Array.from(bubble.text);
        const step = Math.min(
          1.2,
          ((bubble.revealDurationSec ?? 0.6) * fps) / letters.length
        );
        const words = bubble.text.split(" ");
        const letterStarts = words.flatMap((word, w) => {
          const offset = words.slice(0, w).join(" ").length + (w > 0 ? 1 : 0);
          return Array.from(word + " ").map((_, c) => {
            const wordStart = bubble.wordStartsSec?.[w];
            return wordStart === undefined
              ? bubble.birth + (offset + c) * step
              : wordStart * fps + c * 1.2;
          });
        });
        const late = i === 0 ? 0 : 76 * (1 - ramp(frame, bubble.birth - 1, 11, SWING));
        const opacity = i === 0 ? 1 : ramp(frame, bubble.birth - 2, 7);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              right: -RIGHT_EDGE,
              top: listY + SLOT * i - BUBBLE_HEIGHT / 2 + late,
              height: BUBBLE_HEIGHT,
              padding: `0 ${PADDING}px`,
              borderRadius: BUBBLE_HEIGHT / 2,
              backgroundColor: "#0A84FF",
              opacity,
              fontFamily: UI_FONT_FAMILY,
              fontSize: FONT_SIZE,
              lineHeight: `${BUBBLE_HEIGHT - 4}px`,
              letterSpacing: "-0.02em",
              whiteSpace: "pre",
              color: "#FFFFFF",
            }}
          >
            <svg
              width="62"
              height="54"
              viewBox="0 0 62 54"
              style={{ position: "absolute", right: -16, bottom: -1 }}
            >
              <path
                d="M46 0C46 26 50 43 62 52C44 56 27 51 14 40L0 34V0Z"
                fill="#0A84FF"
              />
            </svg>
            {letters.map((char, j) => (
              <span
                key={j}
                style={{
                  position: "relative",
                  opacity: ramp(frame, letterStarts[j] - 1, 3),
                }}
              >
                {char}
              </span>
            ))}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: -2600,
          top: 104,
          width: 6000,
          height: 4000,
          backgroundColor: "#000000",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: inputLeft,
          top: 128,
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: "#1C1C1E",
        }}
      >
        <svg width="120" height="120" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 8V16M8 12H16"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          left: inputLeft + 144,
          top: 128,
          width: 896 - inputLeft,
          height: 120,
          borderRadius: 60,
          backgroundColor: "#1C1C1E",
          boxSizing: "border-box",
          padding: "0 46px",
          fontFamily: UI_FONT_FAMILY,
          fontSize: 50,
          lineHeight: "118px",
          color: "#8E8E93",
        }}
      >
        {config.inputPlaceholder}
      </div>
    </Stage>
  );
};

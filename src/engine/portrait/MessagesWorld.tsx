import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ONEUI_FONT_FAMILY,
  UI_FONT_FAMILY,
  WINDOWS_UI_FONT_FAMILY,
} from "../fonts";
import { IMessageSceneConfig, PlatformStyle } from "../types";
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

const DOODLE = { width: 1520, height: 2792, left: -480, top: -1396 };

const Doodle: React.FC<{ offsetX: number; offsetY: number }> = ({
  offsetX,
  offsetY,
}) => (
  <>
    {[-1, 0, 1].flatMap((column) =>
      [0, 1].map((row) => (
        <Img
          key={`${column}:${row}`}
          src={staticFile("assets/icons/whatsapp/doodle-lines.png")}
          style={{
            position: "absolute",
            left: DOODLE.left + column * DOODLE.width - offsetX,
            top: DOODLE.top + row * DOODLE.height - offsetY,
            width: DOODLE.width,
            height: DOODLE.height,
            transform: `scale(${column === 0 ? 1 : -1}, ${row === 0 ? 1 : -1})`,
          }}
        />
      ))
    )}
  </>
);

export type MessagesWorldProps = {
  config: IMessageSceneConfig;
  enterFrame: number;
  exitFrame: number;
  shiftX: number;
  platform?: PlatformStyle;
};

export const MessagesWorld: React.FC<MessagesWorldProps> = ({
  config,
  enterFrame,
  exitFrame,
  shiftX,
  platform,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: frameWidth, height: frameHeight } = useVideoConfig();
  const wide = frameWidth > frameHeight;
  const inputLeft = wide ? -520 : 40;
  const isWin = platform === "windows";
  const isOneUI = platform === "oneui";
  const whatsapp = isWin || isOneUI;
  const fontFamily = isWin
    ? WINDOWS_UI_FONT_FAMILY
    : isOneUI
      ? ONEUI_FONT_FAMILY
      : UI_FONT_FAMILY;
  const widthFace = isWin ? "windows" : isOneUI ? "oneui" : "ui";
  const canvasColor = isWin ? "#161717" : isOneUI ? "#0A1014" : "#000000";
  const waLeft = isWin && wide ? -120 : inputLeft;
  const waWidth = isWin && wide ? 1154 : 1034 - inputLeft;
  const waTime =
    config.timestampLabel.match(/\d{1,2}[:.]\d{2}/)?.[0].replace(".", ":") ??
    "21:48";
  const waDateLabel = config.timestampLabel.replace(
    /\s+\d{1,2}[:.]\d{2}$/,
    ""
  );

  const waSlot = whatsapp ? 154 : SLOT;
  const bubbles = config.bubbles.map((bubble, i) => {
    const width =
      estimateWidth(bubble.text, FONT_SIZE, widthFace) * 0.94 +
      PADDING * 2 +
      (whatsapp ? 174 : 0);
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
      -waSlot * (i + 1),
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
          top: whatsapp ? -1396 : -1500,
          width: 6000,
          height: 6000,
          backgroundColor: canvasColor,
          overflow: "hidden",
        }}
      >
        {whatsapp ? <Doodle offsetX={-2600} offsetY={-1396} /> : null}
      </div>
      {whatsapp ? (
        <div
          style={{
            position: "absolute",
            left: isWin && wide ? waLeft : inputLeft - 40,
            top: listY - 196,
            width: isWin && wide ? waWidth : 1120 - inputLeft,
            textAlign: "center",
            fontFamily,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "12px 34px",
              borderRadius: 20,
              backgroundColor: isWin ? "#1D1F1F" : "#12181C",
              color: isWin ? "rgba(255,255,255,0.6)" : "#8D9599",
              fontSize: 38,
              fontWeight: 500,
              boxShadow: "0 3px 6px rgba(0,0,0,0.28)",
            }}
          >
            {waDateLabel}
          </div>
        </div>
      ) : (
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
      )}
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
        const late =
          i === 0 ? 0 : 76 * (1 - ramp(frame, bubble.birth - 1, 11, SWING));
        const opacity = i === 0 ? 1 : ramp(frame, bubble.birth - 2, 7);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              right: -RIGHT_EDGE,
              top: listY + waSlot * i - BUBBLE_HEIGHT / 2 + late,
              height: BUBBLE_HEIGHT,
              padding: whatsapp ? "0 218px 0 44px" : `0 ${PADDING}px`,
              borderRadius: whatsapp
                ? i === 0
                  ? "38px 0px 38px 38px"
                  : 38
                : BUBBLE_HEIGHT / 2,
              backgroundColor: whatsapp ? "#144D37" : "#0A84FF",
              ...(whatsapp
                ? { boxShadow: "0 5px 3px rgba(11,20,26,0.22)" }
                : undefined),
              opacity,
              fontFamily: whatsapp ? fontFamily : UI_FONT_FAMILY,
              fontSize: FONT_SIZE,
              lineHeight: `${BUBBLE_HEIGHT - 4}px`,
              letterSpacing: whatsapp ? 0 : "-0.02em",
              whiteSpace: "pre",
              color: whatsapp ? "#E9EDEF" : "#FFFFFF",
            }}
          >
            {whatsapp ? (
              i === 0 ? (
                <svg
                  width="44"
                  height="71"
                  viewBox="0 0 8 13"
                  style={{ position: "absolute", right: -42, top: 0 }}
                >
                  <path
                    opacity="0.13"
                    fill="#0B141A"
                    d="M5.188,1H0v11.193l6.467-8.625 C7.526,2.156,6.958,1,5.188,1z"
                  />
                  <path
                    fill="#144D37"
                    d="M5.188,0H0v11.193l6.467-8.625C7.526,1.156,6.958,0,5.188,0z"
                  />
                </svg>
              ) : null
            ) : (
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
            )}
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
            {whatsapp && (
              <div
                style={{
                  position: "absolute",
                  right: 26,
                  bottom: 18,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  opacity: ramp(frame, bubble.birth, 6),
                }}
              >
                <span
                  style={{
                    fontSize: 38,
                    lineHeight: "38px",
                    color: "rgba(233,237,239,0.62)",
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: 0,
                  }}
                >
                  {waTime}
                </span>
                <svg width="52" height="36" viewBox="0 0 16 11" fill="none">
                  <path
                    fill="#53BDEB"
                    d="M11.0714 0.652832C10.991 0.585124 10.8894 0.55127 10.7667 0.55127C10.6186 0.55127 10.4916 0.610514 10.3858 0.729004L4.19688 8.36523L1.79112 6.09277C1.7488 6.04622 1.69802 6.01025 1.63877 5.98486C1.57953 5.95947 1.51817 5.94678 1.45469 5.94678C1.32351 5.94678 1.20925 5.99544 1.11192 6.09277L0.800883 6.40381C0.707784 6.49268 0.661235 6.60482 0.661235 6.74023C0.661235 6.87565 0.707784 6.98991 0.800883 7.08301L3.79698 10.0791C3.94509 10.2145 4.11224 10.2822 4.29844 10.2822C4.40424 10.2822 4.5058 10.259 4.60313 10.2124C4.70046 10.1659 4.78086 10.1003 4.84434 10.0156L11.4903 1.59863C11.5623 1.5013 11.5982 1.40186 11.5982 1.30029C11.5982 1.14372 11.5348 1.01888 11.4078 0.925781L11.0714 0.652832ZM8.6212 8.32715C8.43077 8.20866 8.2488 8.09017 8.0753 7.97168C7.99489 7.89128 7.8891 7.85107 7.75791 7.85107C7.6098 7.85107 7.4892 7.90397 7.3961 8.00977L7.10411 8.33984C7.01947 8.43717 6.97715 8.54508 6.97715 8.66357C6.97715 8.79476 7.0237 8.90902 7.1168 9.00635L8.1959 10.0791C8.33132 10.2145 8.49636 10.2822 8.69102 10.2822C8.79681 10.2822 8.89838 10.259 8.99571 10.2124C9.09304 10.1659 9.17556 10.1003 9.24327 10.0156L15.8639 1.62402C15.9358 1.53939 15.9718 1.43994 15.9718 1.32568C15.9718 1.1818 15.9125 1.05697 15.794 0.951172L15.4386 0.678223C15.3582 0.610514 15.2587 0.57666 15.1402 0.57666C14.9964 0.57666 14.8715 0.635905 14.7657 0.754395L8.6212 8.32715Z"
                  />
                </svg>
              </div>
            )}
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
          backgroundColor: canvasColor,
          overflow: "hidden",
        }}
      >
        {whatsapp ? <Doodle offsetX={-2600} offsetY={104} /> : null}
      </div>
      {isWin ? (
        <div
          style={{
            position: "absolute",
            left: waLeft,
            top: 126,
            width: waWidth,
            height: 108,
            borderRadius: 54,
            backgroundColor: "#242626",
            boxShadow:
              "0 6px 14px rgba(0,0,0,0.34), inset 0 0 0 1px rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            gap: 26,
            padding: "0 36px",
            boxSizing: "border-box",
            fontFamily,
          }}
        >
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            style={{ flexShrink: 0 }}
          >
            <path
              d="M12 5V19M5 12H19"
              stroke="#D1D7DB"
              strokeWidth="1.9"
              strokeLinecap="round"
            />
          </svg>
          <svg
            width="46"
            height="46"
            viewBox="0 0 24 24"
            fill="none"
            style={{ flexShrink: 0 }}
          >
            <circle cx="12" cy="12" r="9.5" stroke="#D1D7DB" strokeWidth="1.8" />
            <path
              d="M8.2 14.2C9.2 15.8 10.5 16.5 12 16.5C13.5 16.5 14.8 15.8 15.8 14.2"
              stroke="#D1D7DB"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="9" cy="10" r="1.2" fill="#D1D7DB" />
            <circle cx="15" cy="10" r="1.2" fill="#D1D7DB" />
          </svg>
          <span
            style={{
              fontSize: 44,
              color: "#A3A6A6",
              flex: 1,
              lineHeight: "108px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {config.inputPlaceholder === "iMessage"
              ? "Type a message"
              : config.inputPlaceholder}
          </span>
          <svg
            width="44"
            height="44"
            viewBox="0 0 24 24"
            fill="none"
            style={{ flexShrink: 0 }}
          >
            <rect x="9" y="3" width="6" height="11" rx="3" fill="#D1D7DB" />
            <path
              d="M6.2 11.2C6.2 14.4 8.8 17 12 17C15.2 17 17.8 14.4 17.8 11.2"
              stroke="#D1D7DB"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 17V20.5M9 20.5H15"
              stroke="#D1D7DB"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      ) : isOneUI ? (
        <>
          <div
            style={{
              position: "absolute",
              left: inputLeft,
              top: 128,
              width: 896 - inputLeft,
              height: 120,
              borderRadius: 60,
              backgroundColor: "#1F272B",
              boxShadow:
                "0 4px 14px rgba(0,0,0,0.32), inset 0 0 0 1px rgba(255,255,255,0.05)",
              display: "flex",
              alignItems: "center",
              gap: 26,
              padding: "0 34px",
              boxSizing: "border-box",
              fontFamily,
            }}
          >
            <svg
              width="50"
              height="50"
              viewBox="0 0 24 24"
              fill="none"
              style={{ flexShrink: 0 }}
            >
              <circle cx="12" cy="12" r="9.5" stroke="#8696A0" strokeWidth="1.8" />
              <path
                d="M8.2 14.2C9.2 15.8 10.5 16.5 12 16.5C13.5 16.5 14.8 15.8 15.8 14.2"
                stroke="#8696A0"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <circle cx="9" cy="10" r="1.2" fill="#8696A0" />
              <circle cx="15" cy="10" r="1.2" fill="#8696A0" />
            </svg>
            <span
              style={{
                fontSize: 48,
                color: "#8696A0",
                flex: 1,
                lineHeight: "118px",
              }}
            >
              {config.inputPlaceholder === "iMessage"
                ? "Message"
                : config.inputPlaceholder}
            </span>
            <svg
              width="46"
              height="46"
              viewBox="0 0 24 24"
              fill="none"
              style={{ flexShrink: 0 }}
            >
              <path
                d="M20.5 11.2L11.6 20.1C9.4 22.3 5.8 22.3 3.6 20.1C1.4 17.9 1.4 14.3 3.6 12.1L13.2 2.5C14.7 1 17.1 1 18.6 2.5C20.1 4 20.1 6.4 18.6 7.9L9.4 17.1C8.6 17.9 7.4 17.9 6.6 17.1C5.8 16.3 5.8 15.1 6.6 14.3L14.5 6.4"
                stroke="#8696A0"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              style={{ flexShrink: 0 }}
            >
              <path
                d="M4 8.5C4 7.4 4.9 6.5 6 6.5H8L9.6 4.5H14.4L16 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z"
                stroke="#8696A0"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="12.8" r="3.4" stroke="#8696A0" strokeWidth="1.8" />
            </svg>
          </div>
          <div
            style={{
              position: "absolute",
              left: 914,
              top: 128,
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: "#21C063",
              boxShadow: "0 4px 14px rgba(0,0,0,0.32)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="54" height="54" viewBox="0 0 24 24" fill="none">
              <rect x="9" y="3" width="6" height="11" rx="3" fill="#0A1014" />
              <path
                d="M6.2 11.2C6.2 14.4 8.8 17 12 17C15.2 17 17.8 14.4 17.8 11.2"
                stroke="#0A1014"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M12 17V20.5M9 20.5H15"
                stroke="#0A1014"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </>
      ) : (
        <>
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
        </>
      )}
    </Stage>
  );
};

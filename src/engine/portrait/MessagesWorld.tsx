import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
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

const buildWhatsAppDoodle = (stroke: string, opacity: string): string => {
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">`,
    `<g fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">`,
    `<path transform="translate(56 54) rotate(-10)" d="M-12 -8h24a4 4 0 0 1 4 4v12a4 4 0 0 1-4 4h-13l-7 6v-6h-4a4 4 0 0 1-4-4v-12a4 4 0 0 1 4-4z"/>`,
    `<path transform="translate(162 48) rotate(8)" d="M-6 10v-18l16-4v18M-6 10a4 4 0 1 1-4-4 4 4 0 0 1 4 4zm16-4a4 4 0 1 1-4-4 4 4 0 0 1 4 4z"/>`,
    `<path transform="translate(268 58) rotate(-12)" d="M0 11c-9-6-13-11-13-16a7 7 0 0 1 13-3 7 7 0 0 1 13 3c0 5-4 10-13 16z"/>`,
    `<path transform="translate(348 64) rotate(14)" d="M0-13l3.6 7.8 8.4 1-6.2 5.8 1.6 8.4L0 5.8-7.4 10l1.6-8.4-6.2-5.8 8.4-1z"/>`,
    `<path transform="translate(70 158) rotate(18)" d="M-9-11c1.5-2 4.5-2 6 0l2.5 4c1 1.5.5 3.5-1 4.5l-1.5 1c2 3.5 5 6.5 8.5 8.5l1-1.5c1-1.5 3-2 4.5-1l4 2.5c2 1.5 2 4.5 0 6l-2 2c-3 3-9.5 1.5-16.5-5.5S-14-6-11-9z"/>`,
    `<g transform="translate(184 146) rotate(-8)"><circle r="12"/><path d="M-5 3a6 6 0 0 0 10 0"/><path d="M-4-3h.1M4-3h.1"/></g>`,
    `<path transform="translate(294 150) rotate(-10)" d="M-13-1l26-10-9 25-5-9-12-6zm12 6l14-16"/>`,
    `<g transform="translate(346 244) rotate(11)"><path d="M-13-5h5l2-4h12l2 4h5v16h-26z"/><circle cy="3" r="5"/></g>`,
    `<path transform="translate(58 262) rotate(-7)" d="M-11 4v-5a11 11 0 0 1 22 0v5m-22 0a3 3 0 0 1 3-3h2v8h-2a3 3 0 0 1-3-3zm22 0a3 3 0 0 0-3-3h-2v8h2a3 3 0 0 0 3-3z"/>`,
    `<path transform="translate(158 254) rotate(16)" d="M4-12a12 12 0 1 0 10 18 9.5 9.5 0 1 1-10-18z"/>`,
    `<path transform="translate(254 258) rotate(-8)" d="M-10-6h16v11a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zm16 1h4a4 4 0 0 1 0 8h-4m-11-14v-3m6 3v-3"/>`,
    `<path transform="translate(86 350) rotate(12)" d="M2-13l-11 14h8l-2 12 12-14h-8z"/>`,
    `<path transform="translate(196 346) rotate(-10)" d="M0-13a4.5 4.5 0 0 1 4.5 4.5v8a4.5 4.5 0 0 1-9 0v-8A4.5 4.5 0 0 1 0-13zm-9 12a9 9 0 0 0 18 0m-9 9v5m-5 0h10"/>`,
    `<path transform="translate(316 342) rotate(8)" d="M-13-8h26v16h-26zm0 0l13 9 13-9"/>`,
    `</g></svg>`,
  ].join("");
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const WA_DOODLE_ONEUI = buildWhatsAppDoodle("#E9EDEF", "0.048");
const WA_DOODLE_WINDOWS = buildWhatsAppDoodle("#FFFFFF", "0.055");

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
  const doodleStyle: React.CSSProperties | undefined = whatsapp
    ? {
        backgroundImage: isWin ? WA_DOODLE_WINDOWS : WA_DOODLE_ONEUI,
        backgroundRepeat: "repeat",
        backgroundSize: "400px 400px",
        backgroundPosition: "0px 0px",
      }
    : undefined;
  const waTime =
    config.timestampLabel.match(/\d{1,2}[:.]\d{2}/)?.[0].replace(".", ":") ??
    "21:48";
  const waDateLabel = config.timestampLabel.replace(
    /\s+\d{1,2}[:.]\d{2}$/,
    ""
  );

  const bubbles = config.bubbles.map((bubble, i) => {
    const width =
      estimateWidth(bubble.text, FONT_SIZE, widthFace) * 0.94 +
      PADDING * 2 +
      (whatsapp ? 116 : 0);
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
          top: whatsapp ? -1496 : -1500,
          width: 6000,
          height: 6000,
          backgroundColor: canvasColor,
          ...doodleStyle,
        }}
      />
      {whatsapp ? (
        <div
          style={{
            position: "absolute",
            left: isWin && wide ? waLeft : inputLeft - 40,
            top: listY - 250,
            width: isWin && wide ? waWidth : 1120 - inputLeft,
            textAlign: "center",
            fontFamily,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "12px 32px",
              borderRadius: 24,
              backgroundColor: isWin ? "#1D1F1F" : "#161D22",
              color: isWin ? "#A3A6A6" : "#8696A0",
              fontSize: 32,
              fontWeight: 500,
              boxShadow: "0 2px 6px rgba(0,0,0,0.28)",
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
              top: listY + SLOT * i - BUBBLE_HEIGHT / 2 + late,
              height: BUBBLE_HEIGHT,
              padding: whatsapp ? "0 162px 0 46px" : `0 ${PADDING}px`,
              borderRadius: whatsapp
                ? i === 0
                  ? "28px 0px 28px 28px"
                  : 28
                : BUBBLE_HEIGHT / 2,
              backgroundColor: whatsapp ? "#144D37" : "#0A84FF",
              ...(whatsapp
                ? { boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.04)" }
                : undefined),
              opacity,
              fontFamily: whatsapp ? fontFamily : UI_FONT_FAMILY,
              fontSize: FONT_SIZE,
              lineHeight: `${BUBBLE_HEIGHT - 4}px`,
              letterSpacing: "-0.02em",
              whiteSpace: "pre",
              color: whatsapp ? "#E9EDEF" : "#FFFFFF",
            }}
          >
            {whatsapp ? (
              i === 0 ? (
                <svg
                  width="26"
                  height="38"
                  viewBox="0 0 26 38"
                  style={{ position: "absolute", right: -24, top: 0 }}
                >
                  <path
                    d="M0 0 H21.5 C25.2 0 26.8 4.4 24.3 7.3 C16.5 16.4 8.5 24.8 0 36 V0 Z"
                    fill="#144D37"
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
                  gap: 8,
                  opacity: ramp(frame, bubble.birth, 6),
                }}
              >
                <span
                  style={{
                    fontSize: 24,
                    lineHeight: "24px",
                    color: "rgba(233,237,239,0.62)",
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: 0,
                  }}
                >
                  {waTime}
                </span>
                <svg width="34" height="22" viewBox="0 0 28 18" fill="none">
                  <path
                    d="M1.8 9.5L6.6 14.3L15.8 3.7"
                    stroke="#53BDEB"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M12.2 11.5L15 14.3L24.6 3.7"
                    stroke="#53BDEB"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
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
          ...doodleStyle,
        }}
      />
      {isWin ? (
        <div
          style={{
            position: "absolute",
            left: waLeft,
            top: 126,
            width: waWidth,
            height: 112,
            borderRadius: 56,
            backgroundColor: "#242626",
            boxShadow:
              "0 8px 18px rgba(0,0,0,0.38), inset 0 0 0 1px rgba(255,255,255,0.07)",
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
              lineHeight: "110px",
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

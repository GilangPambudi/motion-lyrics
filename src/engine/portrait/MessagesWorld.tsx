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

const PHONE = 78 / 38;
const ONEUI_CHAT = {
  height: 112 * PHONE,
  gap: 10 * PHONE,
  line: 48 * PHONE,
  radius: 56 * PHONE,
  maxWidth: 784 * PHONE,
  padLeft: 35 * PHONE,
  meta: 187 * PHONE,
  bottom: 56 * PHONE,
  inputTop: 97 * PHONE,
};

const wrapWords = (text: string, limit: number) => {
  const lines: string[] = [];
  for (const word of text.split(" ")) {
    const line = lines.length ? `${lines[lines.length - 1]} ${word}` : word;
    if (
      lines.length &&
      estimateWidth(line, FONT_SIZE, "oneui") * 0.94 > limit
    ) {
      lines.push(word);
    } else {
      lines[Math.max(0, lines.length - 1)] = line;
    }
  }
  return lines;
};

const oneUILayout = (text: string) => {
  const { maxWidth, padLeft, meta, height, line } = ONEUI_CHAT;
  const lines = wrapWords(text, maxWidth - padLeft * 2);
  const widths = lines.map(
    (row) => estimateWidth(row, FONT_SIZE, "oneui") * 0.94,
  );
  const metaBelow = padLeft + widths[widths.length - 1] + meta > maxWidth;
  return {
    lines,
    metaBelow,
    width: Math.max(
      ...widths.map((width) => width + padLeft * 2),
      metaBelow ? 0 : widths[widths.length - 1] + padLeft + meta,
    ),
    height: height + line * (lines.length - 1) + (metaBelow ? line * 0.8 : 0),
  };
};

const DOODLE = { width: 1520, height: 2792, left: -480, top: -1396 };

const Doodle: React.FC<{ offsetX: number; offsetY: number }> = ({
  offsetX,
  offsetY,
}) => (
  <>
    {[-1, 0, 1].flatMap((column) =>
      [-1, 0, 1].map((row) => (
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
      )),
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
  const waDateLabel = config.timestampLabel.replace(/\s+\d{1,2}[:.]\d{2}$/, "");

  const listFloor = isOneUI ? 181 * PHONE : 104;
  const waSlot = whatsapp ? 154 : SLOT;
  const bubbles = config.bubbles.map((bubble, i) => {
    const chat = isOneUI ? oneUILayout(bubble.text) : null;
    const width =
      chat?.width ??
      estimateWidth(bubble.text, FONT_SIZE, widthFace) * 0.94 +
        PADDING * 2 +
        (whatsapp ? 174 : 0);
    const zoom = Math.min(1.62, (wide ? 1300 : 950) / width);
    const lookLeft = wide
      ? Math.max(0, Math.min(190, (1500 / zoom - width) / 2))
      : 0;
    return {
      ...bubble,
      chat,
      birth: bubble.appearSec * fps,
      width,
      center: RIGHT_EDGE - width / 2 - lookLeft,
      zoom,
      lead: i === 0 ? 0 : width > 900 ? 10 : 2,
    };
  });
  const slotOf = (index: number) =>
    isOneUI
      ? bubbles
          .slice(1, index + 1)
          .reduce(
            (sum, { chat }) => sum + (chat?.height ?? 0) + ONEUI_CHAT.gap,
            0,
          )
      : waSlot * index;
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
      -slotOf(i + 1),
      bubble.lead > 2 ? PULL_BACK : LIST_RISE,
    ]),
  );
  const scale = path(frame, 1.12, [
    [enterFrame + 12, 28, first.zoom, SWING],
    ...rest.map((bubble): Move => [
      bubble.birth - bubble.lead,
      28 + bubble.lead,
      bubble.zoom,
      bubble.lead > 2 ? PULL_BACK : LIST_RISE,
    ]),
    [finalPush, 20, lastBubble.zoom * (wide || isOneUI ? 1.12 : 1.55), PUSH],
  ]);
  const aimX = path(frame, first.center - 90, [
    [enterFrame + 12, 28, first.center, SWING],
    ...rest.map((bubble): Move => [
      bubble.birth - bubble.lead,
      30 + bubble.lead,
      bubble.center,
      bubble.lead > 2 ? PULL_BACK : LIST_RISE,
    ]),
    [
      finalPush,
      22,
      wide || isOneUI ? lastBubble.center + 30 : RIGHT_EDGE - 250,
      PUSH,
    ],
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
          top: whatsapp ? -1396 - DOODLE.height : -1500,
          width: 6000,
          height: whatsapp ? 6000 + DOODLE.height : 6000,
          backgroundColor: canvasColor,
          overflow: "hidden",
        }}
      >
        {whatsapp ? (
          <Doodle offsetX={-2600} offsetY={-1396 - DOODLE.height} />
        ) : null}
      </div>
      {whatsapp ? (
        <div
          style={{
            position: "absolute",
            left: isOneUI
              ? RIGHT_EDGE - 1028 * PHONE
              : isWin && wide
                ? waLeft
                : inputLeft - 40,
            top: isOneUI
              ? listY +
                ONEUI_CHAT.bottom -
                (first.chat?.height ?? 0) -
                106 * PHONE
              : listY - 196,
            width: isOneUI
              ? 1080 * PHONE
              : isWin && wide
                ? waWidth
                : 1120 - inputLeft,
            textAlign: "center",
            fontFamily,
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: isOneUI ? `0 ${28 * PHONE}px` : "12px 34px",
              lineHeight: isOneUI ? `${73 * PHONE}px` : undefined,
              borderRadius: isOneUI ? 20 * PHONE : 20,
              backgroundColor: isWin ? "#1D1F1F" : "#12181C",
              color: isWin ? "rgba(255,255,255,0.6)" : "#8D9599",
              fontSize: isOneUI ? 32 * PHONE : 38,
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
          ((bubble.revealDurationSec ?? 0.6) * fps) / letters.length,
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
              top:
                listY +
                slotOf(i) +
                late +
                (bubble.chat
                  ? ONEUI_CHAT.bottom - bubble.chat.height
                  : -BUBBLE_HEIGHT / 2),
              height: bubble.chat?.height ?? BUBBLE_HEIGHT,
              boxSizing: "border-box",
              padding: bubble.chat
                ? `${32 * PHONE}px 0 0 ${ONEUI_CHAT.padLeft}px`
                : whatsapp
                  ? "0 218px 0 44px"
                  : `0 ${PADDING}px`,
              borderRadius: bubble.chat
                ? i === 0
                  ? `${ONEUI_CHAT.radius}px 0 ${ONEUI_CHAT.radius}px ${ONEUI_CHAT.radius}px`
                  : ONEUI_CHAT.radius
                : whatsapp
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
              lineHeight: `${bubble.chat ? ONEUI_CHAT.line : BUBBLE_HEIGHT - 4}px`,
              letterSpacing: whatsapp ? 0 : "-0.02em",
              whiteSpace: "pre",
              color: whatsapp ? "#E9EDEF" : "#FFFFFF",
            }}
          >
            {bubble.chat ? (
              i === 0 ? (
                <svg
                  width={22 * PHONE}
                  height={34 * PHONE}
                  viewBox="0 0 22 34"
                  style={{ position: "absolute", right: -21 * PHONE, top: 0 }}
                >
                  <path
                    fill="#144D37"
                    d="M0 0H17C21.6 0 23.6 5 20.6 8.4L5.5 23.5C2.8 26.2 1 29.6 1 34H0Z"
                  />
                </svg>
              ) : null
            ) : whatsapp ? (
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
            {(bubble.chat?.lines ?? [bubble.text]).map((line, row, rows) => {
              const from = rows.slice(0, row).join(" ").length + (row ? 1 : 0);
              const glyphs = letters
                .slice(from, from + Array.from(line).length)
                .map((char, j) => (
                  <span
                    key={j}
                    style={{
                      position: "relative",
                      opacity: ramp(frame, letterStarts[from + j] - 1, 3),
                    }}
                  >
                    {char}
                  </span>
                ));
              return bubble.chat ? (
                <div
                  key={row}
                  style={{
                    paddingRight:
                      row === rows.length - 1 && !bubble.chat.metaBelow
                        ? ONEUI_CHAT.meta
                        : ONEUI_CHAT.padLeft,
                  }}
                >
                  {glyphs}
                </div>
              ) : (
                <React.Fragment key={row}>{glyphs}</React.Fragment>
              );
            })}
            {whatsapp && (
              <div
                style={{
                  position: "absolute",
                  right: isOneUI ? 23 * PHONE : 26,
                  bottom: isOneUI ? 21 * PHONE : 18,
                  display: "flex",
                  alignItems: "center",
                  gap: isOneUI ? 12 * PHONE : 10,
                  opacity: ramp(frame, bubble.birth, 6),
                }}
              >
                <span
                  style={{
                    fontSize: isOneUI ? 32 * PHONE : 38,
                    lineHeight: isOneUI ? `${32 * PHONE}px` : "38px",
                    color: "rgba(233,237,239,0.62)",
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: 0,
                  }}
                >
                  {waTime}
                </span>
                <svg
                  width={isOneUI ? 46 * PHONE : 52}
                  height={isOneUI ? 32 * PHONE : 36}
                  viewBox="0 0 16 11"
                  fill="none"
                >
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
          top: listFloor,
          width: 6000,
          height: 4000,
          backgroundColor: canvasColor,
          overflow: "hidden",
        }}
      >
        {whatsapp ? <Doodle offsetX={-2600} offsetY={listFloor} /> : null}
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
            <circle
              cx="12"
              cy="12"
              r="9.5"
              stroke="#D1D7DB"
              strokeWidth="1.8"
            />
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
        <div
          style={{
            position: "absolute",
            left: RIGHT_EDGE - 992 * PHONE,
            top: ONEUI_CHAT.inputTop,
            width: 1008 * PHONE,
            height: 168 * PHONE,
            borderRadius: 84 * PHONE,
            backgroundColor: "#1F272B",
            boxShadow: "0 4px 14px rgba(0,0,0,0.32)",
            fontFamily,
          }}
        >
          <svg
            viewBox="0 0 1008 168"
            fill="none"
            stroke="#8696A0"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ position: "absolute", inset: 0 }}
          >
            <path d="M111 88V73C111 63.6 103.4 56 94 56H74C64.6 56 57 63.6 57 73V95C57 104.4 64.6 112 74 112H87L111 88Z" />
            <path d="M87 111V103C87 94.7 93.7 88 102 88H110" />
            <path d="M71 87C73.5 93.5 78 97 84 97C86.5 97 88.5 96.4 90 95.4" />
            <circle cx="74" cy="75" r="4.5" fill="#8696A0" stroke="none" />
            <circle cx="94" cy="75" r="4.5" fill="#8696A0" stroke="none" />
            <path d="M675 67V96C675 105 668 112 659 112C650 112 643 105 643 96V70C643 62.8 648.8 57 656 57C663.2 57 666 62.8 666 70V94C666 98 663 101 659 101C655 101 652 98 652 94V69" />
            <path d="M753 69C753 66.8 754.8 65 757 65H767L772 59H788L793 65H803C805.2 65 807 66.8 807 69V104C807 106.2 805.2 108 803 108H757C754.8 108 753 106.2 753 104V69Z" />
            <circle cx="780" cy="86" r="11" />
            <circle cx="924" cy="84" r="60" fill="#21C063" stroke="none" />
            <rect
              x="915"
              y="54"
              width="18"
              height="37"
              rx="9"
              fill="#0A1014"
              stroke="none"
            />
            <path
              d="M906 81C906 91 914 99 924 99C934 99 942 91 942 81"
              stroke="#0A1014"
            />
            <path d="M924 99V110" stroke="#0A1014" />
          </svg>
          <span
            style={{
              position: "absolute",
              left: 145 * PHONE,
              top: 0,
              fontSize: 43 * PHONE,
              lineHeight: `${168 * PHONE}px`,
              color: "#8696A0",
            }}
          >
            {config.inputPlaceholder === "iMessage"
              ? "Message"
              : config.inputPlaceholder}
          </span>
        </div>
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

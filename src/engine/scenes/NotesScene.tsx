import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AppIconTile } from "../AppIconTile";
import { CameraRig } from "../CameraRig";
import { EASE_EXPO_OUT, EASE_WHIP } from "../easing";
import { UI_FONT_FAMILY } from "../fonts";
import { OS27_COLORS } from "../liquidGlass";
import { LiquidGlassSurface } from "../LiquidGlassSurface";
import { progressBetween, secToFrame } from "../timing";
import {
  IconStyle,
  LiquidGlassConfig,
  NotesSceneConfig,
  PlatformStyle,
  TimedWord,
} from "../types";

type IndexedWord = {
  word: TimedWord;
  index: number;
};

export const NotesScene: React.FC<{
  config: NotesSceneConfig;
  platform?: PlatformStyle;
  iconStyle?: IconStyle;
  glass?: Partial<LiquidGlassConfig>;
  externalCamera?: boolean;
  keepPlantedLeft?: boolean;
}> = ({
  config,
  platform,
  iconStyle,
  glass,
  externalCamera = false,
  keepPlantedLeft = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height >= width;
  const resolvedPlatform: PlatformStyle = platform ?? (isPortrait ? "ios" : "macos");
  const isIos = resolvedPlatform === "ios";

  const startFrame = secToFrame(config.startSec, fps);
  const endFrame = secToFrame(config.endSec, fps);
  const entryEndFrame = startFrame + secToFrame(0.45, fps);
  const transOutStartFrame = secToFrame(config.transitionOutSec ?? config.endSec - 0.45, fps);
  const flipEndFrame = transOutStartFrame + secToFrame(0.55, fps);

  const entryProgress = progressBetween(frame, startFrame, entryEndFrame, EASE_EXPO_OUT);
  const exitProgress = progressBetween(frame, transOutStartFrame, endFrame, EASE_EXPO_OUT);
  const flipRotateProgress = progressBetween(frame, transOutStartFrame, flipEndFrame, EASE_WHIP);
  const slideProgress = progressBetween(frame, transOutStartFrame, flipEndFrame, EASE_EXPO_OUT);

  const entryScale = interpolate(entryProgress, [0, 1], [0.9, 1.12]);
  const cameraScale =
    frame >= transOutStartFrame
      ? interpolate(exitProgress, [0, 1], [entryScale, 0.95])
      : entryScale;

  const entryRotateZ = interpolate(entryProgress, [0, 1], [0, -2.4]);
  const exitRotateZ = interpolate(exitProgress, [0, 1], [0, 1.2]);
  const cameraRotateZ = entryRotateZ + exitRotateZ;

  const elapsed = Math.max(0, frame - startFrame);
  const driftX = Math.sin(elapsed * 0.045) * 6;
  const driftY = Math.cos(elapsed * 0.038) * 5;

  const baseX = externalCamera ? (isIos ? 0 : isPortrait ? 0 : -100) : 0;
  const baseY = externalCamera ? (isIos ? 0 : isPortrait ? 0 : -8) : 0;
  const plantedX = isIos ? -310 : isPortrait ? -310 : -430;
  const plantedY = isIos ? 20 : isPortrait ? 20 : 18;

  const useFullFlip = externalCamera || keepPlantedLeft;
  const cardRotateY = useFullFlip
    ? interpolate(flipRotateProgress, [0, 1], [0, -360])
    : interpolate(exitProgress, [0, 1], [0, -112]);
  const cardTranslateX = useFullFlip
    ? interpolate(slideProgress, [0, 1], [baseX, plantedX])
    : interpolate(exitProgress, [0, 1], [0, -520]);
  const cardTranslateY = useFullFlip
    ? interpolate(slideProgress, [0, 1], [baseY, plantedY])
    : 0;
  const cardOpacity = keepPlantedLeft
    ? 1
    : interpolate(frame, [endFrame - 4, endFrame], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });

  const lines: IndexedWord[][] = [];
  config.words.forEach((word, index) => {
    if (index === 0 || word.lineBreakBefore) {
      lines.push([{ word, index }]);
    } else {
      lines[lines.length - 1].push({ word, index });
    }
  });

  const activeWordProgress =
    config.words.length > 0
      ? progressBetween(
          frame,
          secToFrame(config.words[0].startSec, fps),
          secToFrame(config.words[config.words.length - 1].startSec, fps)
        )
      : 0;
  const trackingPanY = interpolate(activeWordProgress, [0, 1], [10, -18]);

  const cardWidth = externalCamera
    ? isIos
      ? 840
      : isPortrait
        ? 840
        : 1040
    : isIos
      ? 900
      : isPortrait
        ? 860
        : 1120;
  const cardHeight = externalCamera
    ? isIos
      ? 1020
      : isPortrait
        ? 900
        : 610
    : isIos
      ? 1140
      : isPortrait
        ? 900
        : 620;
  const cardRadius = isIos ? 54 : 28;
  const bodyFontSize = externalCamera
    ? isIos
      ? 52
      : isPortrait
        ? 52
        : 48
    : isIos
      ? 62
      : isPortrait
        ? 62
        : 52;

  const lyricLinesBlock = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: isIos ? 14 : isPortrait ? 14 : 10,
        fontFamily: UI_FONT_FAMILY,
        fontWeight: 700,
        fontSize: bodyFontSize,
        letterSpacing: "-0.02em",
        lineHeight: 1.2,
        color: "#FFFFFF",
      }}
    >
      {lines.map((line, lineIdx) => {
        const nextLineFirstWord = lines[lineIdx + 1]?.[0];
        const lineDimProgress = nextLineFirstWord
          ? progressBetween(
              frame,
              secToFrame(nextLineFirstWord.word.startSec, fps),
              secToFrame(nextLineFirstWord.word.startSec, fps) + 6
            )
          : 0;
        const litOpacity = interpolate(lineDimProgress, [0, 1], [1.0, 0.92]);

        return (
          <div
            key={`notes-line-${lineIdx}`}
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              columnGap: "0.26em",
              rowGap: "0.08em",
              minHeight: bodyFontSize * 1.2,
            }}
          >
            {line.map(({ word, index }) => {
              const wordStart = secToFrame(word.startSec, fps);
              const revealP = progressBetween(frame, wordStart, wordStart + 5, EASE_EXPO_OUT);
              const wordOpacity = interpolate(revealP, [0, 1], [0.24, litOpacity]);
              const liftY = interpolate(revealP, [0, 1], [4, 0]);

              return (
                <span
                  key={`notes-word-${index}`}
                  style={{
                    display: "inline-block",
                    opacity: wordOpacity,
                    transform: `translate3d(0, ${liftY.toFixed(2)}px, 0)`,
                  }}
                >
                  {word.text}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  const stageContent = (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1400,
      }}
    >
      <div
        style={{
          position: "relative",
          width: cardWidth,
          minHeight: cardHeight,
          transformStyle: "preserve-3d",
          transform: `translate3d(${cardTranslateX.toFixed(2)}px, ${cardTranslateY.toFixed(2)}px, 0) rotateY(${cardRotateY.toFixed(2)}deg)`,
        }}
      >
          {isIos ? (
            <div
              style={{
                position: "relative",
                width: "100%",
                minHeight: cardHeight,
                borderRadius: 54,
                backgroundColor: "#18181A",
                border: "1px solid rgba(255, 255, 255, 0.12)",
                boxShadow:
                  "inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 34px 96px rgba(0, 0, 0, 0.52)",
                backfaceVisibility: "hidden",
                padding: "34px 44px 36px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 24,
                }}
              >
                <LiquidGlassSurface
                  width={64}
                  height={64}
                  radius={32}
                  variant="regular"
                  mode="dark"
                  overrides={glass}
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M15 5.5L8.5 12L15 18.5"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </LiquidGlassSurface>

                <LiquidGlassSurface
                  width={132}
                  height={64}
                  radius={32}
                  variant="regular"
                  mode="dark"
                  overrides={glass}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 24,
                    }}
                  >
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M12 15V4M12 4L8.5 7.5M12 4L15.5 7.5"
                        stroke="#FFFFFF"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M5 12V19C5 20.1 5.9 21 7 21H17C18.1 21 19 20.1 19 19V12"
                        stroke="#FFFFFF"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                      />
                    </svg>

                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                      <circle cx="6" cy="12" r="1.9" fill="#FFFFFF" />
                      <circle cx="12" cy="12" r="1.9" fill="#FFFFFF" />
                      <circle cx="18" cy="12" r="1.9" fill="#FFFFFF" />
                    </svg>
                  </div>
                </LiquidGlassSurface>
              </div>

              <div
                style={{
                  textAlign: "center",
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 400,
                  fontSize: 20,
                  color: "#8E8E93",
                  marginBottom: 42,
                }}
              >
                23 October at 23:42
              </div>

              {lyricLinesBlock}

              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 24,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <LiquidGlassSurface
                  width={224}
                  height={64}
                  radius={32}
                  variant="regular"
                  mode="dark"
                  overrides={glass}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 32,
                    }}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="9.2" stroke="#F5F5F7" strokeWidth="1.9" />
                      <path
                        d="M8.5 12.2L10.8 14.5L15.8 9.5"
                        stroke="#F5F5F7"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M21 11.5L12.1 20.4C10.1 22.4 6.9 22.4 4.9 20.4C2.9 18.4 2.9 15.2 4.9 13.2L14.5 3.6C15.8 2.3 18 2.3 19.3 3.6C20.6 4.9 20.6 7.1 19.3 8.4L10.4 17.3C9.7 18 8.6 18 7.9 17.3C7.2 16.6 7.2 15.5 7.9 14.8L15.4 7.3"
                        stroke="#F5F5F7"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                      />
                    </svg>

                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="9.2" stroke="#F5F5F7" strokeWidth="1.9" />
                      <path
                        d="M9.5 15.5L10 12.5L14.8 7.7C15.3 7.2 16.1 7.2 16.6 7.7C17.1 8.2 17.1 9 16.6 9.5L11.8 14.3L9.5 15.5Z"
                        stroke="#F5F5F7"
                        strokeWidth="1.8"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                </LiquidGlassSurface>

                <LiquidGlassSurface
                  width={64}
                  height={64}
                  radius={32}
                  variant="regular"
                  mode="dark"
                  overrides={glass}
                >
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M11 4H6C4.9 4 4 4.9 4 6V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V13"
                      stroke={OS27_COLORS.yellowDark}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M17.5 3.5C18.3 2.7 19.7 2.7 20.5 3.5C21.3 4.3 21.3 5.7 20.5 6.5L12 15L8.5 15.5L9 12L17.5 3.5Z"
                      stroke={OS27_COLORS.yellowDark}
                      strokeWidth="2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </LiquidGlassSurface>
              </div>
            </div>
          ) : (
            <div
              style={{
                position: "relative",
                width: "100%",
                minHeight: cardHeight,
                borderRadius: 28,
                backgroundColor: "#1E1E20",
                border: "1px solid rgba(255, 255, 255, 0.16)",
                boxShadow:
                  "inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 34px 96px rgba(0, 0, 0, 0.5)",
                backfaceVisibility: "hidden",
                padding: isPortrait ? "28px 42px 56px" : "24px 48px 44px",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: isPortrait ? 48 : 34,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <LiquidGlassSurface
                    width={74}
                    height={32}
                    radius={16}
                    variant="regular"
                    mode="dark"
                    refract={false}
                    overrides={glass}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          backgroundColor: "#FF5F57",
                        }}
                      />
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          backgroundColor: "#FEBC2E",
                        }}
                      />
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: "50%",
                          backgroundColor: "#28C840",
                        }}
                      />
                    </div>
                  </LiquidGlassSurface>

                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect
                      x="3"
                      y="4"
                      width="18"
                      height="16"
                      rx="3"
                      stroke="#A1A1AA"
                      strokeWidth="1.8"
                    />
                    <line x1="9" y1="4" x2="9" y2="20" stroke="#A1A1AA" strokeWidth="1.8" />
                  </svg>

                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M15 6L9 12L15 18"
                      stroke="#D4D4D8"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 20H21"
                      stroke={OS27_COLORS.yellowDark}
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M16.5 3.5C17.3 2.7 18.7 2.7 19.5 3.5L20.5 4.5C21.3 5.3 21.3 6.7 20.5 7.5L8 20L3 21L4 16L16.5 3.5Z"
                      stroke={OS27_COLORS.yellowDark}
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <LiquidGlassSurface
                    width={206}
                    height={42}
                    radius={21}
                    variant="regular"
                    mode="dark"
                    overrides={glass}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 18,
                        color: "#F4F4F5",
                        fontFamily: UI_FONT_FAMILY,
                        fontWeight: 600,
                        fontSize: 17,
                      }}
                    >
                      <span>Aa</span>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <circle cx="6" cy="7" r="2.2" stroke="#F4F4F5" strokeWidth="1.8" />
                        <line
                          x1="11"
                          y1="7"
                          x2="20"
                          y2="7"
                          stroke="#F4F4F5"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                        <circle cx="6" cy="15" r="2.2" stroke="#F4F4F5" strokeWidth="1.8" />
                        <line
                          x1="11"
                          y1="15"
                          x2="20"
                          y2="15"
                          stroke="#F4F4F5"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <rect
                          x="4"
                          y="5"
                          width="16"
                          height="14"
                          rx="2"
                          stroke="#F4F4F5"
                          strokeWidth="1.8"
                        />
                        <line x1="4" y1="12" x2="20" y2="12" stroke="#F4F4F5" strokeWidth="1.6" />
                        <line x1="12" y1="5" x2="12" y2="19" stroke="#F4F4F5" strokeWidth="1.6" />
                      </svg>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path
                          d="M21 11.5L12.1 20.4C10.1 22.4 6.9 22.4 4.9 20.4C2.9 18.4 2.9 15.2 4.9 13.2L14.5 3.6C15.8 2.3 18 2.3 19.3 3.6C20.6 4.9 20.6 7.1 19.3 8.4L10.4 17.3C9.7 18 8.6 18 7.9 17.3C7.2 16.6 7.2 15.5 7.9 14.8L15.4 7.3"
                          stroke="#F4F4F5"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </LiquidGlassSurface>

                  <LiquidGlassSurface
                    width={42}
                    height={42}
                    radius={21}
                    variant="regular"
                    mode="dark"
                    refract={false}
                    overrides={glass}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 3,
                      }}
                    >
                      <span
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: "50%",
                          backgroundColor: "#F4F4F5",
                        }}
                      />
                      <span
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: "50%",
                          backgroundColor: "#F4F4F5",
                        }}
                      />
                      <span
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: "50%",
                          backgroundColor: "#F4F4F5",
                        }}
                      />
                    </div>
                  </LiquidGlassSurface>
                </div>
              </div>

              {lyricLinesBlock}
            </div>
          )}

          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: cardRadius,
              backgroundColor: "#202024",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              boxShadow:
                "inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 34px 96px rgba(0, 0, 0, 0.52)",
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
        <AppIconTile name="notes" size={220} iconStyle={iconStyle} />
        </div>
      </div>
    </AbsoluteFill>
  );

  if (externalCamera) {
    return stageContent;
  }

  return (
    <CameraRig
      perspective={1400}
      x={driftX}
      y={driftY + trackingPanY}
      scale={cameraScale}
      rotateZ={cameraRotateZ}
      opacity={cardOpacity}
    >
      {stageContent}
    </CameraRig>
  );
};

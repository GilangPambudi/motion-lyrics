import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../CameraRig";
import { EASE_DOLLY, EASE_EXPO_OUT, EASE_LIFT, EASE_WHIP } from "../easing";
import { UI_FONT_FAMILY } from "../fonts";
import { LiquidGlassSurface } from "../LiquidGlassSurface";
import { progressBetween, secToFrame, whipBlurAmount } from "../timing";
import { LiquidGlassConfig, MusicPlayerSceneConfig, PlatformStyle, TimedWord } from "../types";

export const MusicPlayerScene: React.FC<{
  config: MusicPlayerSceneConfig;
  platform?: PlatformStyle;
  glass?: Partial<LiquidGlassConfig>;
}> = ({ config, platform, glass }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height >= width;
  const resolvedPlatform: PlatformStyle = platform ?? (isPortrait ? "ios" : "macos");
  const isIos = resolvedPlatform === "ios";

  const startFrame = secToFrame(config.startSec, fps);
  const endFrame = secToFrame(config.endSec, fps);
  const entryStartFrame = startFrame - secToFrame(0.35, fps);
  const entryEndFrame = startFrame + secToFrame(0.05, fps);
  const transOutStartFrame = secToFrame(config.transitionOutSec ?? config.endSec - 0.35, fps);

  const entryRaw = progressBetween(frame, entryStartFrame, entryEndFrame);
  const entryEased = progressBetween(frame, entryStartFrame, entryEndFrame, EASE_WHIP);
  const entryX = interpolate(entryEased, [0, 1], [width * 1.05, 0]);
  const entryBlurX = whipBlurAmount(entryRaw, 30);

  const holdProgress = progressBetween(frame, startFrame, transOutStartFrame);
  const targetZoom = isIos || isPortrait ? 1.54 : 2.05;
  const holdScale = interpolate(holdProgress, [0, 1], [1.05, targetZoom]);

  const activeLines = config.activeWords.reduce<
    Array<Array<{ word: TimedWord; idx: number }>>
  >((acc, word, idx) => {
    if (idx === 0 || word.lineBreakBefore) {
      acc.push([{ word, idx }]);
    } else {
      acc[acc.length - 1].push({ word, idx });
    }
    return acc;
  }, []);

  const lineStartX = (lineIdx: number): number => {
    if (isIos || isPortrait) {
      return lineIdx === 0 ? 115 : 120;
    }
    return lineIdx === 0 ? 220 : 200;
  };
  const lineEndX = (lineIdx: number): number => {
    if (isIos || isPortrait) {
      return lineIdx === 0 ? -35 : -20;
    }
    return lineIdx === 0 ? -180 : -200;
  };
  const lineTargetY = (lineIdx: number): number => 40 - lineIdx * 85;

  const linePanPositions = activeLines.map((lineItems, lineIdx) => {
    const firstStart = secToFrame(lineItems[0].word.startSec, fps);
    const lastStart = secToFrame(lineItems[lineItems.length - 1].word.startSec, fps);
    const lineP = progressBetween(frame, firstStart, lastStart, EASE_DOLLY);
    return {
      firstStart,
      x: interpolate(lineP, [0, 1], [lineStartX(lineIdx), lineEndX(lineIdx)]),
      y: lineTargetY(lineIdx),
    };
  });

  let panX = linePanPositions.length > 0 ? linePanPositions[0].x : 0;
  let panY = linePanPositions.length > 0 ? linePanPositions[0].y : 0;
  for (let i = 1; i < linePanPositions.length; i++) {
    const switchP = progressBetween(
      frame,
      linePanPositions[i].firstStart - 6,
      linePanPositions[i].firstStart + 4,
      EASE_EXPO_OUT
    );
    panX = interpolate(switchP, [0, 1], [panX, linePanPositions[i].x]);
    panY = interpolate(switchP, [0, 1], [panY, linePanPositions[i].y]);
  }

  const rawExit = progressBetween(frame, transOutStartFrame, endFrame);
  const easedExit = progressBetween(frame, transOutStartFrame, endFrame, EASE_WHIP);
  const exitRotateZ = interpolate(easedExit, [0, 1], [0, 82]);
  const scale =
    frame >= transOutStartFrame
      ? interpolate(easedExit, [0, 1], [holdScale, holdScale * 1.15])
      : holdScale;
  const exitBlur = whipBlurAmount(rawExit, 11);

  const scrubProgress = progressBetween(frame, startFrame, endFrame);
  const scrubFillPct = interpolate(scrubProgress, [0, 1], [36, 44]);

  const coverSize = isIos || isPortrait ? 124 : 96;
  const lyricFontSize = 44;
  const contentMaxWidth = isIos || isPortrait ? 760 : 1100;
  const sidePadding = isIos || isPortrait ? 72 : 140;

  return (
    <CameraRig
      backgroundColor="#160506"
      perspective={1400}
      x={entryX + panX}
      y={panY}
      scale={scale}
      rotateZ={exitRotateZ}
      blurX={entryBlurX + exitBlur * 0.8}
      blurY={exitBlur * 0.8}
    >
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 72% 28%, #5C1718 0%, #3A0E0F 48%, #160506 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingLeft: sidePadding,
          paddingRight: sidePadding,
          paddingTop: isIos ? 160 : isPortrait ? 180 : 72,
          paddingBottom: isIos ? 340 : isPortrait ? 200 : 72,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: contentMaxWidth,
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: isIos || isPortrait ? 52 : 36,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: isIos || isPortrait ? 26 : 22 }}>
            <div
              style={{
                width: coverSize,
                height: coverSize,
                borderRadius: 14,
                backgroundColor: config.albumAccentColor ?? "#CC3424",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                boxShadow: "0 14px 34px rgba(0, 0, 0, 0.42)",
                padding: isIos || isPortrait ? 12 : 10,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                flexShrink: 0,
              }}
            >
              {config.albumLabelTop ? (
                <div
                  style={{
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: isIos || isPortrait ? 12 : 10,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "rgba(255, 255, 255, 0.85)",
                    lineHeight: 1.1,
                  }}
                >
                  {config.albumLabelTop}
                </div>
              ) : (
                <div />
              )}
              <div
                style={{
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 700,
                  fontSize: isIos || isPortrait ? 20 : 16,
                  letterSpacing: "-0.02em",
                  textTransform: "uppercase",
                  color: "#FFFFFF",
                  lineHeight: 1.05,
                }}
              >
                {config.albumLabelMain}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 700,
                  fontSize: isIos || isPortrait ? 34 : 28,
                  letterSpacing: "-0.02em",
                  color: "#FFFFFF",
                  lineHeight: 1.15,
                }}
              >
                {config.title}
              </div>
              <div
                style={{
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 500,
                  fontSize: isIos || isPortrait ? 26 : 22,
                  letterSpacing: "-0.01em",
                  color: "rgba(255, 235, 235, 0.62)",
                  lineHeight: 1.2,
                }}
              >
                {config.artist}
              </div>
            </div>

            {isIos ? (
              <LiquidGlassSurface
                width={58}
                height={58}
                radius={29}
                variant="clear"
                mode="dark"
                overrides={glass}
                style={{ flexShrink: 0 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4.5 }}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#FFFFFF" }} />
                  <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#FFFFFF" }} />
                  <span style={{ width: 5, height: 5, borderRadius: "50%", backgroundColor: "#FFFFFF" }} />
                </div>
              </LiquidGlassSurface>
            ) : null}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: isIos || isPortrait ? 22 : 14,
              fontFamily: UI_FONT_FAMILY,
              fontWeight: 700,
              fontSize: lyricFontSize,
              letterSpacing: "-0.025em",
              lineHeight: 1.24,
            }}
          >
            <div
              style={{
                color: "rgba(255, 220, 220, 0.40)",
                filter: "blur(0.6px)",
              }}
            >
              {config.pastLine}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.08em",
              }}
            >
              {activeLines.map((lineItems, lineIdx) => (
                <div
                  key={`player-active-line-${lineIdx}`}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    columnGap: "0.26em",
                    rowGap: "0.08em",
                  }}
                >
                  {lineItems.map(({ word, idx }) => {
                    const wordStart = secToFrame(word.startSec, fps);
                    const liftProgress = progressBetween(
                      frame,
                      wordStart,
                      wordStart + 6,
                      EASE_LIFT
                    );
                    const isUnreached = frame < wordStart;
                    const isActivelyLifting = frame >= wordStart && liftProgress < 1;
                    const liftY = isUnreached
                      ? 0
                      : interpolate(liftProgress, [0, 1], [14, 0]);
                    const blurPx = isActivelyLifting
                      ? interpolate(liftProgress, [0, 1], [4, 0])
                      : 0;
                    const greenBlue = Math.round(220 + (255 - 220) * liftProgress);
                    const alpha = isUnreached
                      ? 0.34
                      : interpolate(liftProgress, [0, 1], [0.34, 1]);
                    const wordColor =
                      liftProgress >= 1
                        ? "#FFFFFF"
                        : `rgba(255, ${greenBlue}, ${greenBlue}, ${alpha.toFixed(3)})`;

                    return (
                      <span
                        key={`player-word-${idx}`}
                        style={{
                          display: "inline-block",
                          color: wordColor,
                          filter: blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : undefined,
                          transform:
                            liftY > 0.05 ? `translate3d(0, ${liftY.toFixed(2)}px, 0)` : undefined,
                        }}
                      >
                        {word.text}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>

            {config.upcomingLines.map((line, idx) => (
              <div
                key={`upcoming-line-${idx}`}
                style={{
                  color: "rgba(255, 220, 220, 0.40)",
                  filter: "blur(0.6px)",
                }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>

        {isIos ? (
          <>
            <div
              style={{
                position: "absolute",
                bottom: 164,
                left: sidePadding,
                right: sidePadding,
                maxWidth: 920,
                margin: "0 auto",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 18,
              }}
            >
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: 6,
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.22)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: `${scrubFillPct.toFixed(2)}%`,
                      height: "100%",
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.88)",
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 500,
                    fontSize: 18,
                    color: "rgba(255, 235, 235, 0.58)",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  <span>1:14</span>
                  <span>-2:04</span>
                </div>
              </div>

              <LiquidGlassSurface
                width={248}
                height={68}
                radius={34}
                variant="clear"
                mode="dark"
                overrides={glass}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 42,
                  }}
                >
                  <svg width="28" height="24" viewBox="0 0 28 24" fill="none">
                    <path
                      d="M13.5 5.2C14.3 4.6 15.5 5.2 15.5 6.2V17.8C15.5 18.8 14.3 19.4 13.5 18.8L4.8 12.9C4.1 12.4 4.1 11.6 4.8 11.1L13.5 5.2Z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M24.5 5.2C25.3 4.6 26.5 5.2 26.5 6.2V17.8C26.5 18.8 25.3 19.4 24.5 18.8L15.8 12.9C15.1 12.4 15.1 11.6 15.8 11.1L24.5 5.2Z"
                      fill="#FFFFFF"
                    />
                  </svg>

                  <svg width="22" height="24" viewBox="0 0 22 24" fill="none">
                    <rect x="4" y="3.5" width="5" height="17" rx="2" fill="#FFFFFF" />
                    <rect x="13" y="3.5" width="5" height="17" rx="2" fill="#FFFFFF" />
                  </svg>

                  <svg width="28" height="24" viewBox="0 0 28 24" fill="none">
                    <path
                      d="M14.5 5.2C13.7 4.6 12.5 5.2 12.5 6.2V17.8C12.5 18.8 13.7 19.4 14.5 18.8L23.2 12.9C23.9 12.4 23.9 11.6 23.2 11.1L14.5 5.2Z"
                      fill="#FFFFFF"
                    />
                    <path
                      d="M3.5 5.2C2.7 4.6 1.5 5.2 1.5 6.2V17.8C1.5 18.8 2.7 19.4 3.5 18.8L12.2 12.9C12.9 12.4 12.9 11.6 12.2 11.1L3.5 5.2Z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>
              </LiquidGlassSurface>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 118,
                left: "50%",
                transform: "translateX(-50%)",
                width: 340,
                height: 10,
                borderRadius: 999,
                backgroundColor: "rgba(255, 255, 255, 0.88)",
              }}
            />
          </>
        ) : null}
      </AbsoluteFill>
    </CameraRig>
  );
};

import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../CameraRig";
import { EASE_EXPO_OUT, EASE_WHIP, SPRING_BUBBLE } from "../easing";
import { UI_FONT_FAMILY } from "../fonts";
import { OS27_COLORS } from "../liquidGlass";
import { LiquidGlassSurface } from "../LiquidGlassSurface";
import { progressBetween, secToFrame, whipBlurAmount } from "../timing";
import { IMessageSceneConfig, LiquidGlassConfig, PlatformStyle } from "../types";

export const IMessageScene: React.FC<{
  config: IMessageSceneConfig;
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
  const entryEndFrame = startFrame + secToFrame(0.3, fps);
  const transOutStartFrame = secToFrame(config.transitionOutSec ?? config.endSec - 0.35, fps);

  const entryRaw = progressBetween(frame, startFrame, entryEndFrame);
  const entryEased = progressBetween(frame, startFrame, entryEndFrame, EASE_EXPO_OUT);
  const entryY = interpolate(entryEased, [0, 1], [height * 0.95, 0]);
  const entryBlurY = entryRaw >= 1 ? 0 : (1 - entryEased) * 22;

  const elapsed = Math.max(0, frame - startFrame);
  const driftX = Math.sin(elapsed * 0.042) * 6;
  const driftY = Math.cos(elapsed * 0.036) * 5;
  const driftRotateZ = Math.sin(elapsed * 0.031) * 0.25;

  const holdProgress = progressBetween(frame, startFrame, transOutStartFrame);
  const dollyScale =
    isIos || isPortrait
      ? interpolate(holdProgress, [0, 1], [1.58, 1.68])
      : interpolate(holdProgress, [0, 1], [1.88, 2.02]);

  const baseCamY = isIos || isPortrait ? -305 : -190;

  const maxBubbleLen = Math.max(...config.bubbles.map((b) => b.text.length), 1);
  const minBubbleLen = Math.min(...config.bubbles.map((b) => b.text.length), maxBubbleLen);
  const bubbleTargetX = (text: string): number => {
    if (maxBubbleLen <= minBubbleLen) {
      return 35;
    }
    const ratio = (text.length - minBubbleLen) / (maxBubbleLen - minBubbleLen);
    return interpolate(ratio, [0, 1], [35, -18]);
  };

  let trackX = config.bubbles.length > 0 ? bubbleTargetX(config.bubbles[0].text) : 0;
  for (let i = 1; i < config.bubbles.length; i++) {
    const bAppear = secToFrame(config.bubbles[i].appearSec, fps);
    const prevTarget = bubbleTargetX(config.bubbles[i - 1].text);
    const nextTarget = bubbleTargetX(config.bubbles[i].text);
    const blend = progressBetween(frame, bAppear, bAppear + 10, EASE_EXPO_OUT);
    trackX = interpolate(blend, [0, 1], [prevTarget, nextTarget]);
  }

  const rawExit = progressBetween(frame, transOutStartFrame, endFrame);
  const easedExit = progressBetween(frame, transOutStartFrame, endFrame, EASE_WHIP);
  const exitX = interpolate(easedExit, [0, 1], [0, -width * 1.05]);
  const exitBlurX = whipBlurAmount(rawExit, 30);

  const visibleBubbles = config.bubbles
    .map((bubble, index) => ({
      bubble,
      index,
      appearFrame: secToFrame(bubble.appearSec, fps),
    }))
    .filter((item) => frame >= item.appearFrame);

  const bubbleFontSize = 36;
  const columnMaxWidth = isIos || isPortrait ? 580 : 680;
  const horizontalPad = 32;

  return (
    <CameraRig
      perspective={1400}
      x={driftX + trackX + exitX}
      y={baseCamY + entryY + driftY}
      scale={dollyScale}
      rotateZ={-2.8 + driftRotateZ}
      blurX={exitBlurX}
      blurY={entryBlurY}
    >
      <AbsoluteFill
        style={{
          backgroundColor: "#000000",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: isIos ? 152 : isPortrait ? 200 : 74,
          paddingBottom: isIos ? 340 : isPortrait ? 340 : 170,
          paddingLeft: horizontalPad,
          paddingRight: horizontalPad,
        }}
      >
        {isIos ? (
          <div
            style={{
              width: "100%",
              maxWidth: 900,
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
                alignItems: "center",
                justifyContent: "space-between",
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
                    d="M15 5L8 12L15 19"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </LiquidGlassSurface>

              <LiquidGlassSurface
                width={176}
                height={64}
                radius={32}
                variant="regular"
                mode="dark"
                overrides={glass}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    padding: "6px 18px 6px 10px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      backgroundColor: "#3A3A3C",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 700,
                      fontSize: 22,
                      color: "#FFFFFF",
                      flexShrink: 0,
                    }}
                  >
                    ?
                  </div>
                  <span
                    style={{
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 600,
                      fontSize: 22,
                      color: "#FFFFFF",
                      letterSpacing: "-0.01em",
                    }}
                  >
                    ???
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M9 6L15 12L9 18"
                      stroke={OS27_COLORS.labelSecondaryDark}
                      strokeWidth="2.4"
                      strokeLinecap="round"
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
                  <rect
                    x="2.5"
                    y="6.5"
                    width="13.5"
                    height="11"
                    rx="2.8"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <path
                    d="M16 10.5L21.5 7.5V16.5L16 13.5V10.5Z"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </LiquidGlassSurface>
            </div>

            <div
              style={{
                fontFamily: UI_FONT_FAMILY,
                fontWeight: 500,
                fontSize: 24,
                color: "#8E8E93",
                letterSpacing: "-0.01em",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {config.timestampLabel}
            </div>
          </div>
        ) : (
          <div
            style={{
              fontFamily: UI_FONT_FAMILY,
              fontWeight: 500,
              fontSize: isPortrait ? 26 : 22,
              color: "#8E8E93",
              letterSpacing: "-0.01em",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {config.timestampLabel}
          </div>
        )}

        <div
          style={{
            flex: 1,
            width: "100%",
            maxWidth: columnMaxWidth,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            alignItems: "flex-end",
            gap: isIos || isPortrait ? 18 : 14,
            paddingBottom: isIos || isPortrait ? 30 : 24,
          }}
        >
          {visibleBubbles.map((item, visibleIdx) => {
            const bubbleSpring = spring({
              frame: frame - item.appearFrame,
              fps,
              config: SPRING_BUBBLE,
            });
            const riseY = interpolate(bubbleSpring, [0, 1], [68, 0]);
            const popScale = interpolate(bubbleSpring, [0, 1], [0.88, 1]);
            const bubbleOpacity = interpolate(bubbleSpring, [0, 0.25], [0, 1], {
              extrapolateRight: "clamp",
            });

            const revealDurationFrames = secToFrame(item.bubble.revealDurationSec ?? 0.55, fps);
            const lowerText = item.bubble.text.toLowerCase();
            const chars = Array.from(lowerText);
            const isBottomMost = visibleIdx === visibleBubbles.length - 1;
            const nextBubble = visibleBubbles[visibleIdx + 1];
            const settleDim = nextBubble
              ? interpolate(
                  progressBetween(frame, nextBubble.appearFrame, nextBubble.appearFrame + 8),
                  [0, 1],
                  [1, 0.78]
                )
              : 1;
            const bubbleColor = OS27_COLORS.blueDark;

            return (
              <div
                key={`imsg-bubble-${item.index}`}
                style={{
                  position: "relative",
                  maxWidth: columnMaxWidth,
                  minWidth: 110,
                  padding: isIos || isPortrait ? "18px 28px" : "16px 26px",
                  borderRadius: 32,
                  backgroundColor: bubbleColor,
                  boxShadow: "inset 0 1px 0.5px rgba(255, 255, 255, 0.28)",
                  transformOrigin: "bottom right",
                  transform: `translate3d(0, ${riseY.toFixed(2)}px, 0) scale(${popScale.toFixed(4)})`,
                  opacity: bubbleOpacity * settleDim,
                  filter: isBottomMost ? "brightness(1.04)" : undefined,
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    whiteSpace: "nowrap",
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 500,
                    fontSize: bubbleFontSize,
                    letterSpacing: "-0.015em",
                    lineHeight: 1.24,
                    color: "#FFFFFF",
                  }}
                >
                  {chars.map((char, charIdx) => {
                    const charStart =
                      item.appearFrame +
                      (charIdx / Math.max(1, chars.length)) * revealDurationFrames;
                    const charP = progressBetween(frame, charStart, charStart + 3);
                    const charOpacity =
                      charP <= 0
                        ? 0
                        : charP < 0.45
                          ? interpolate(charP, [0, 0.45], [0, 0.45])
                          : interpolate(charP, [0.45, 1], [0.45, 1]);

                    return (
                      <span
                        key={`imsg-ch-${item.index}-${charIdx}`}
                        style={{ opacity: charOpacity }}
                      >
                        {char}
                      </span>
                    );
                  })}
                </span>

                {isBottomMost ? (
                  <svg
                    width="22"
                    height="24"
                    viewBox="0 0 22 24"
                    fill="none"
                    style={{
                      position: "absolute",
                      right: -8,
                      bottom: 0,
                      pointerEvents: "none",
                    }}
                  >
                    <path
                      d="M6 0C6 12 10 19 21 23C12 24 4 21 0 15L6 0Z"
                      fill={bubbleColor}
                    />
                  </svg>
                ) : null}
              </div>
            );
          })}
        </div>

        <div
          style={{
            width: "100%",
            maxWidth: columnMaxWidth,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          {isIos ? (
            <>
              <LiquidGlassSurface
                width={64}
                height={64}
                radius={32}
                variant="regular"
                mode="dark"
                overrides={glass}
                style={{ flexShrink: 0 }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5V19M5 12H19"
                    stroke="#EBEBF5"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </LiquidGlassSurface>

              <LiquidGlassSurface
                width={columnMaxWidth - 80}
                height={64}
                radius={32}
                variant="milky"
                mode="dark"
                overrides={glass}
                style={{ flex: 1 }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    padding: "0 24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span
                      style={{
                        width: 2.5,
                        height: 30,
                        backgroundColor: OS27_COLORS.blueDark,
                        borderRadius: 2,
                      }}
                    />
                    <span
                      style={{
                        fontFamily: UI_FONT_FAMILY,
                        fontWeight: 400,
                        fontSize: 26,
                        color: OS27_COLORS.labelSecondaryDark,
                      }}
                    >
                      {config.inputPlaceholder}
                    </span>
                  </div>

                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect
                      x="9"
                      y="3"
                      width="6"
                      height="11"
                      rx="3"
                      stroke={OS27_COLORS.labelSecondaryDark}
                      strokeWidth="2"
                    />
                    <path
                      d="M6 11C6 14.3 8.7 17 12 17C15.3 17 18 14.3 18 11"
                      stroke={OS27_COLORS.labelSecondaryDark}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="12"
                      y1="17"
                      x2="12"
                      y2="21"
                      stroke={OS27_COLORS.labelSecondaryDark}
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </LiquidGlassSurface>
            </>
          ) : (
            <>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: "#1C1C1E",
                  border: "1.5px solid #2C2C2E",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5V19M5 12H19"
                    stroke="#8E8E93"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <div
                style={{
                  flex: 1,
                  height: 54,
                  borderRadius: 999,
                  backgroundColor: "#1C1C1E",
                  border: "1.5px solid #2C2C2E",
                  padding: "0 24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <span
                    style={{
                      width: 2.5,
                      height: 24,
                      backgroundColor: OS27_COLORS.blueDark,
                      borderRadius: 2,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 400,
                      fontSize: 22,
                      color: "#636366",
                    }}
                  >
                    {config.inputPlaceholder}
                  </span>
                </div>

                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="9"
                    y="3"
                    width="6"
                    height="11"
                    rx="3"
                    stroke="#636366"
                    strokeWidth="2"
                  />
                  <path
                    d="M6 11C6 14.3 8.7 17 12 17C15.3 17 18 14.3 18 11"
                    stroke="#636366"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="12"
                    y1="17"
                    x2="12"
                    y2="21"
                    stroke="#636366"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </>
          )}
        </div>

        {isIos ? (
          <div
            style={{
              position: "absolute",
              bottom: 24,
              left: "50%",
              transform: "translateX(-50%)",
              width: 340,
              height: 10,
              borderRadius: 999,
              backgroundColor: "rgba(255, 255, 255, 0.88)",
            }}
          />
        ) : null}
      </AbsoluteFill>
    </CameraRig>
  );
};

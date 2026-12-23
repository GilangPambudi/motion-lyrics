import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "../CameraRig";
import { EASE_DOLLY, EASE_EXPO_OUT, EASE_WHIP } from "../easing";
import { UI_FONT_FAMILY } from "../fonts";
import { LiquidGlassSurface } from "../LiquidGlassSurface";
import {
  OS27BatteryIcon,
  OS27SignalIcon,
  OS27WifiIcon,
} from "../StatusBarIcons";
import {
  clamp01,
  progressBetween,
  secToFrame,
  typedTextState,
  whipBlurAmount,
} from "../timing";
import { LiquidGlassConfig, PlatformStyle, YouTubeSceneConfig } from "../types";

export const YouTubeScene: React.FC<{
  config: YouTubeSceneConfig;
  platform?: PlatformStyle;
  glass?: Partial<LiquidGlassConfig>;
}> = ({ config, platform: platformProp, glass }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const resolvedPlatform: PlatformStyle =
    platformProp ?? (height >= width ? "ios" : "macos");
  const isIOS = resolvedPlatform === "ios";

  const startFrame = secToFrame(config.startSec, fps);
  const endFrame = secToFrame(config.endSec, fps);
  const entryStartFrame = startFrame - secToFrame(0.35, fps);
  const entryEndFrame = startFrame + secToFrame(0.35, fps);
  const typingStartFrame = secToFrame(config.typingStartSec, fps);
  const typingEndFrame = secToFrame(config.typingEndSec, fps);
  const zoomOutStartFrame = secToFrame(config.zoomOutStartSec, fps);
  const zoomOutEndFrame =
    zoomOutStartFrame + secToFrame(config.zoomOutDurationSec ?? 0.85, fps);
  const transitionOutFrame = secToFrame(
    config.transitionOutSec ?? config.endSec - 0.35,
    fps
  );

  const entryP = progressBetween(
    frame,
    entryStartFrame,
    entryEndFrame,
    EASE_EXPO_OUT
  );
  const entryX = interpolate(entryP, [0, 1], [width * 1.02, 0]);
  const entryRotateZ = interpolate(entryP, [0, 1], [-6, 0]);
  const backdropOpacity = progressBetween(
    frame,
    startFrame - secToFrame(0.25, fps),
    startFrame + secToFrame(0.05, fps)
  );

  const zoomP = progressBetween(
    frame,
    zoomOutStartFrame,
    zoomOutEndFrame,
    EASE_DOLLY
  );
  const driftAfterZoom = progressBetween(
    frame,
    zoomOutEndFrame,
    transitionOutFrame
  );

  const winW = isIOS ? 920 : 1140;
  const winH = isIOS ? 1540 : 840;
  const iosTopBarH = 82;
  const iosRow1H = 62;
  const iosRow2H = 68;
  const macBarH = 44;
  const ytHeaderH = 72;

  const searchBarOffsetY = isIOS
    ? -winH / 2 + iosTopBarH + iosRow1H + (iosRow2H - 12) / 2
    : -winH / 2 + macBarH + ytHeaderH / 2;

  const macroScale = isIOS ? 1.72 : 1.78;
  const scale =
    interpolate(zoomP, [0, 1], [macroScale, 1.0]) - driftAfterZoom * 0.05;
  const macroY = interpolate(
    zoomP,
    [0, 1],
    [-searchBarOffsetY * macroScale, 0]
  );
  const panTrack = progressBetween(frame, startFrame, zoomOutStartFrame);
  const panX =
    interpolate(panTrack, [0, 1], isIOS ? [55, -35] : [65, -55]) *
    (1 - zoomP);
  const windowRotateY = interpolate(zoomP, [0, 1], [-1, isIOS ? -6.5 : -11]);
  const windowRotateX = interpolate(zoomP, [0, 1], [0.5, 2.5]);

  const exitP = progressBetween(frame, transitionOutFrame, endFrame, EASE_WHIP);
  const exitLinearP = progressBetween(frame, transitionOutFrame, endFrame);
  const exitY = interpolate(exitP, [0, 1], [0, height * 1.15]);
  const blurY = whipBlurAmount(exitLinearP, 26);

  const searchFontSize = isIOS ? 24 : 23;
  const searchTextSlotW = isIOS ? 540 : 420;
  const estimatedCharW = searchFontSize * 0.54;
  const typingProgress = progressBetween(
    frame,
    typingStartFrame,
    typingEndFrame
  );
  const exactPos = typingProgress * (config.searchQuery.length + 2.0);
  const activeCharX = exactPos * estimatedCharW;
  const totalQueryW = config.searchQuery.length * estimatedCharW;
  const maxScroll = Math.max(0, totalQueryW - (searchTextSlotW - 24));
  const searchScrollX =
    clamp01((activeCharX - searchTextSlotW * 0.45) / Math.max(1, maxScroll)) *
    maxScroll;
  const searchChars = config.searchQuery.split("");

  const scrubProgress = progressBetween(
    frame,
    zoomOutStartFrame,
    transitionOutFrame
  );
  const scrubPercent = interpolate(scrubProgress, [0, 1], [28, 72]);

  const visibleSubtitles = config.subtitles
    .map((sub, idx) => {
      const subStart = secToFrame(sub.startSec, fps);
      if (frame < subStart) {
        return null;
      }
      const subEnd = Math.max(
        subStart + 1,
        secToFrame(sub.endSec, fps) - secToFrame(0.2, fps)
      );
      return {
        key: `yt-sub-${idx}`,
        typed: typedTextState(sub.text, frame, subStart, subEnd),
      };
    })
    .filter(
      (
        item
      ): item is { key: string; typed: ReturnType<typeof typedTextState> } =>
        item !== null
    );

  const channelInitials =
    config.channelInitials ??
    config.videoTitle
      .split(/\s+/)
      .filter((part) => /^[a-zA-Z0-9]/.test(part))
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

  const channelName = config.videoTitle.includes(" - ")
    ? config.videoTitle.split(" - ")[0].trim()
    : channelInitials;

  const badgeText = config.notificationBadge ?? "17+";
  const timestampText = config.timestampDisplay ?? "2:14 / 3:18";

  const renderSearchText = () => (
    <div
      style={{
        flex: 1,
        paddingLeft: isIOS ? 20 : 18,
        paddingRight: isIOS ? 16 : 10,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        WebkitMaskImage:
          searchScrollX > 0
            ? "linear-gradient(to right, transparent 0px, black 22px, black 100%)"
            : undefined,
        maskImage:
          searchScrollX > 0
            ? "linear-gradient(to right, transparent 0px, black 22px, black 100%)"
            : undefined,
      }}
    >
      <div
        style={{
          fontFamily: UI_FONT_FAMILY,
          fontWeight: 500,
          fontSize: searchFontSize,
          whiteSpace: "nowrap",
          transform: `translateX(${-searchScrollX.toFixed(2)}px)`,
          display: "flex",
          alignItems: "center",
        }}
      >
        {searchChars.map((ch, idx) => {
          let alpha = 0.28;
          let popY = 0;
          if (frame >= typingEndFrame || idx < exactPos - 1.4) {
            alpha = 1;
          } else if (idx <= exactPos + 0.4) {
            const t = clamp01((exactPos - idx + 0.4) / 1.8);
            alpha = interpolate(t, [0, 1], [0.28, 1]);
            popY = Math.sin(t * Math.PI) * 5.5;
          }
          return (
            <span
              key={`yt-ch-${idx}`}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                color: `rgba(255, 255, 255, ${alpha.toFixed(3)})`,
                transform:
                  popY > 0.02 ? `translateY(${popY.toFixed(2)}px)` : undefined,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    </div>
  );

  const glassPillHeight = isIOS ? 40 : 44;

  const renderSearchClearIcon = () => (
    <div
      style={{
        width: 30,
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          d="M3 3L11 11M11 3L3 11"
          stroke="rgba(255, 255, 255, 0.7)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );

  const renderVideoPlayer = () => (
    <div
      style={{
        width: "100%",
        height: isIOS ? 540 : undefined,
        aspectRatio: isIOS ? undefined : "16 / 9",
        maxHeight: isIOS ? undefined : 510,
        alignSelf: "center",
        borderRadius: isIOS ? 0 : 16,
        overflow: "hidden",
        position: "relative",
        background:
          "linear-gradient(180deg, #1B67B9 0%, #6A9ACE 56%, #E6B587 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 82%, rgba(255, 224, 184, 0.45) 0%, rgba(230, 181, 135, 0) 58%)",
          pointerEvents: "none",
        }}
      />

      {visibleSubtitles.length > 0 ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "0 44px 56px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isIOS ? 12 : 10,
            textAlign: "center",
            fontFamily: UI_FONT_FAMILY,
            fontWeight: 600,
            fontStyle: "italic",
            fontSize: isIOS ? 40 : 36,
            lineHeight: 1.25,
            letterSpacing: "-0.015em",
            color: "#FFFFFF",
            textShadow: "0 4px 16px rgba(0, 0, 0, 0.24)",
          }}
        >
          {visibleSubtitles.map((item) => (
            <div key={item.key}>
              <span>{item.typed.settled}</span>
              {item.typed.incomingChar ? (
                <span style={{ opacity: item.typed.incomingOpacity }}>
                  {item.typed.incomingChar}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : null}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: isIOS ? 108 : 114,
          background:
            "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.58) 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: isIOS ? "0 18px 14px" : "0 20px 14px",
          gap: 10,
        }}
      >
        <div
          style={{
            position: "relative",
            height: 5,
            width: "100%",
            backgroundColor: "rgba(255, 255, 255, 0.28)",
            borderRadius: 999,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: "82%",
              backgroundColor: "rgba(255, 255, 255, 0.46)",
              borderRadius: 999,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: `${scrubPercent.toFixed(2)}%`,
              background:
                "linear-gradient(90deg, #FF0033 0%, #FF0033 76%, #FF2777 100%)",
              borderRadius: 999,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: `${scrubPercent.toFixed(2)}%`,
              top: "50%",
              width: 14,
              height: 14,
              borderRadius: 7,
              backgroundColor: "#FF2777",
              boxShadow: "0 0 8px rgba(255, 39, 119, 0.65)",
              transform: "translate(-50%, -50%)",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <LiquidGlassSurface
              width={glassPillHeight}
              height={glassPillHeight}
              radius={22}
              variant="clear"
              mode="dark"
              overrides={glass}
            >
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
                <rect x="3.5" y="2.5" width="3.8" height="13" rx="1" fill="#FFFFFF" />
                <rect x="10.7" y="2.5" width="3.8" height="13" rx="1" fill="#FFFFFF" />
              </svg>
            </LiquidGlassSurface>

            <LiquidGlassSurface
              width={glassPillHeight}
              height={glassPillHeight}
              radius={22}
              variant="clear"
              mode="dark"
              overrides={glass}
            >
              <svg width="19" height="17" viewBox="0 0 22 18" fill="none">
                <path
                  d="M2 6.5H6L11.5 2V16L6 11.5H2V6.5Z"
                  fill="#FFFFFF"
                />
                <path
                  d="M15 5.8C16.3 7.1 16.3 10.9 15 12.2"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <path
                  d="M18 3.5C20.2 6.2 20.2 11.8 18 14.5"
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </LiquidGlassSurface>

            <LiquidGlassSurface
              width={isIOS ? 128 : 138}
              height={glassPillHeight}
              radius={22}
              variant="clear"
              mode="dark"
              overrides={glass}
            >
              <span
                style={{
                  fontFamily: UI_FONT_FAMILY,
                  fontVariantNumeric: "tabular-nums",
                  fontWeight: 500,
                  fontSize: 15,
                  color: "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                {timestampText}
              </span>
            </LiquidGlassSurface>
          </div>

          <LiquidGlassSurface
            width={isIOS ? 206 : 272}
            height={glassPillHeight}
            radius={22}
            variant="clear"
            mode="dark"
            overrides={glass}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: isIOS ? 14 : 18,
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 18,
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.28)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  padding: 1,
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    backgroundColor: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2,
                  }}
                >
                  <div
                    style={{
                      width: 2,
                      height: 7,
                      borderRadius: 1,
                      backgroundColor: "#121212",
                    }}
                  />
                  <div
                    style={{
                      width: 2,
                      height: 7,
                      borderRadius: 1,
                      backgroundColor: "#121212",
                    }}
                  />
                </div>
              </div>

              <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
                <rect
                  x="1"
                  y="1"
                  width="20"
                  height="14"
                  rx="3"
                  stroke="#FFFFFF"
                  strokeWidth="1.7"
                />
                <path
                  d="M5 6.2H10.5M13 6.2H17M5 9.8H9M11.5 9.8H17"
                  stroke="#FFFFFF"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>

              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle
                    cx="12"
                    cy="12"
                    r="3.2"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <path
                    d="M12 2V5M12 19V22M2 12H5M19 12H22M4.9 4.9L7 7M17 17L19.1 19.1M19.1 4.9L17 7M7 17L4.9 19.1"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <div
                  style={{
                    position: "absolute",
                    top: -5,
                    right: -7,
                    backgroundColor: "#FF0033",
                    borderRadius: 3,
                    padding: "0.5px 3px",
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 700,
                    fontSize: 8,
                    lineHeight: 1.2,
                    color: "#FFFFFF",
                  }}
                >
                  HD
                </div>
              </div>

              {!isIOS ? (
                <svg width="22" height="16" viewBox="0 0 22 16" fill="none">
                  <rect
                    x="1.2"
                    y="1.5"
                    width="19.6"
                    height="13"
                    rx="2.5"
                    stroke="#FFFFFF"
                    strokeWidth="1.8"
                  />
                </svg>
              ) : null}

              <svg width="17" height="17" viewBox="0 0 18 18" fill="none">
                <path
                  d="M2 6V2H6M12 2H16V6M16 12V16H12M6 16H2V12"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </LiquidGlassSurface>
        </div>
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 65% 42%, #3E0F11 0%, #1C0607 52%, #0E0304 100%)",
          opacity: backdropOpacity,
        }}
      />
      <CameraRig perspective={1600} y={exitY} blurY={blurY}>
        <CameraRig
          perspective={1600}
          x={entryX + panX}
          y={macroY}
          scale={scale}
          rotateX={windowRotateX}
          rotateY={windowRotateY}
          rotateZ={entryRotateZ}
        >
          <AbsoluteFill
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {isIOS ? (
              <div
                style={{
                  width: winW,
                  height: winH,
                  borderRadius: 68,
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                  backgroundColor: "#0F0F0F",
                  boxShadow:
                    "0 42px 120px rgba(0, 0, 0, 0.7), 0 0 0 3px #2A2A2E, 0 0 0 4px rgba(255, 255, 255, 0.14)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  boxSizing: "border-box",
                }}
              >
                <div
                  style={{
                    height: iosTopBarH,
                    backgroundColor: "#0F0F0F",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 36px",
                    position: "relative",
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 600,
                      fontSize: 22,
                      letterSpacing: "-0.02em",
                      color: "#FFFFFF",
                    }}
                  >
                    23:42
                  </span>

                  <div
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      transform: "translate(-50%, -50%)",
                      width: 210,
                      height: 50,
                      borderRadius: 999,
                      backgroundColor: "#000000",
                    }}
                  />

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 11,
                    }}
                  >
                    <OS27SignalIcon bars={3} width={23} height={17} />
                    <OS27WifiIcon width={22} height={17} />
                    <OS27BatteryIcon percent={64} width={38} height={18} />
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: "#0F0F0F",
                    display: "flex",
                    flexDirection: "column",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      height: iosRow1H,
                      padding: "0 28px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <div
                        style={{
                          width: 38,
                          height: 26,
                          borderRadius: 7,
                          backgroundColor: "#FF0033",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <svg
                          width="12"
                          height="14"
                          viewBox="0 0 11 13"
                          fill="none"
                        >
                          <path d="M1 1L10 6.5L1 12V1Z" fill="#FFFFFF" />
                        </svg>
                      </div>
                      <span
                        style={{
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 700,
                          fontSize: 24,
                          letterSpacing: "-0.04em",
                          color: "#FFFFFF",
                        }}
                      >
                        YouTube
                      </span>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 22,
                      }}
                    >
                      <svg
                        width="24"
                        height="20"
                        viewBox="0 0 24 20"
                        fill="none"
                      >
                        <path
                          d="M2 5V3C2 2.4 2.4 2 3 2H21C21.6 2 22 2.4 22 3V17C22 17.6 21.6 18 21 18H14"
                          stroke="#FFFFFF"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                        <path
                          d="M2 14C4.8 14 7 16.2 7 19M2 10C7 10 11 14 11 19"
                          stroke="#FFFFFF"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                        <circle cx="2.5" cy="18" r="1.3" fill="#FFFFFF" />
                      </svg>

                      <div style={{ position: "relative" }}>
                        <svg
                          width="21"
                          height="23"
                          viewBox="0 0 20 22"
                          fill="none"
                        >
                          <path
                            d="M10 2C6.8 2 4.5 4.4 4.5 7.5V12.5L2.5 15.5H17.5L15.5 12.5V7.5C15.5 4.4 13.2 2 10 2Z"
                            stroke="#FFFFFF"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M8 17.5C8.4 18.7 9.1 19.5 10 19.5C10.9 19.5 11.6 18.7 12 17.5"
                            stroke="#FFFFFF"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div
                          style={{
                            position: "absolute",
                            top: -6,
                            right: -10,
                            backgroundColor: "#FF0033",
                            borderRadius: 999,
                            padding: "1px 5px",
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 700,
                            fontSize: 11,
                            lineHeight: 1.2,
                            color: "#FFFFFF",
                            border: "1.5px solid #0F0F0F",
                          }}
                        >
                          {badgeText}
                        </div>
                      </div>

                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 16,
                          backgroundColor: "#BA161B",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 700,
                          fontSize: 13,
                          color: "#FFFFFF",
                        }}
                      >
                        {channelInitials}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      height: iosRow2H,
                      padding: "0 24px 12px",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <svg width="26" height="22" viewBox="0 0 26 22" fill="none">
                      <path
                        d="M23 11H4M4 11L11.5 3.5M4 11L11.5 18.5"
                        stroke="#FFFFFF"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    <div
                      style={{
                        flex: 1,
                        height: 48,
                        borderRadius: 999,
                        backgroundColor: "#121212",
                        border: "1px solid #303030",
                        display: "flex",
                        alignItems: "center",
                        overflow: "hidden",
                      }}
                    >
                      {renderSearchText()}
                      {renderSearchClearIcon()}
                      <div
                        style={{
                          width: 56,
                          height: "100%",
                          backgroundColor: "#222222",
                          borderLeft: "1px solid #303030",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            cx="10.5"
                            cy="10.5"
                            r="6.5"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                          <path
                            d="M15.5 15.5L21 21"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 23,
                        backgroundColor: "#222222",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg
                        width="20"
                        height="22"
                        viewBox="0 0 20 22"
                        fill="none"
                      >
                        <rect
                          x="7"
                          y="2"
                          width="6"
                          height="10.5"
                          rx="3"
                          fill="#FFFFFF"
                        />
                        <path
                          d="M4.5 10.5C4.5 13.5 7 15.8 10 15.8C13 15.8 15.5 13.5 15.5 10.5M10 15.8V19.5M7 19.5H13"
                          stroke="#FFFFFF"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {renderVideoPlayer()}

                <div
                  style={{
                    flex: 1,
                    backgroundColor: "#0F0F0F",
                    padding: "24px 28px 18px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 20,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 600,
                          fontSize: 30,
                          lineHeight: 1.25,
                          color: "#F1F1F1",
                        }}
                      >
                        {config.videoTitle}
                      </div>
                      <div
                        style={{
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 400,
                          fontSize: 18,
                          color: "#AAAAAA",
                        }}
                      >
                        Official Audio  •  1.4M views
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 24,
                            backgroundColor: "#BA161B",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 700,
                            fontSize: 18,
                            color: "#FFFFFF",
                          }}
                        >
                          {channelInitials}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                          }}
                        >
                          <span
                            style={{
                              fontFamily: UI_FONT_FAMILY,
                              fontWeight: 600,
                              fontSize: 20,
                              color: "#F1F1F1",
                              lineHeight: 1.2,
                            }}
                          >
                            {channelName}
                          </span>
                          <span
                            style={{
                              fontFamily: UI_FONT_FAMILY,
                              fontWeight: 400,
                              fontSize: 15,
                              color: "#AAAAAA",
                            }}
                          >
                            3.2M subscribers
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          borderRadius: 999,
                          padding: "10px 24px",
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 600,
                          fontSize: 17,
                          color: "#0F0F10",
                        }}
                      >
                        Subscribe
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                      }}
                    >
                      {["Like", "Share", "Save", "Remix"].map((label) => (
                        <div
                          key={label}
                          style={{
                            backgroundColor: "#27292D",
                            borderRadius: 999,
                            padding: "10px 20px",
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 500,
                            fontSize: 17,
                            color: "#F1F1F1",
                          }}
                        >
                          {label}
                        </div>
                      ))}
                    </div>

                    <div
                      style={{
                        backgroundColor: "#1C1C1E",
                        borderRadius: 18,
                        padding: "18px 22px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 600,
                            fontSize: 19,
                            color: "#F1F1F1",
                          }}
                        >
                          Comments
                        </span>
                        <span
                          style={{
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 400,
                            fontSize: 17,
                            color: "#AAAAAA",
                          }}
                        >
                          2.4K
                        </span>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 15,
                            backgroundColor: "#3A3A3E",
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 400,
                            fontSize: 16,
                            color: "#D4D4D8",
                          }}
                        >
                          This chorus hits differently on late-night drives.
                        </span>
                      </div>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 12,
                        marginTop: 4,
                      }}
                    >
                      <div
                        style={{
                          width: "100%",
                          height: 190,
                          borderRadius: 16,
                          background:
                            "linear-gradient(135deg, #1B2838 0%, #2B4158 55%, #465B70 100%)",
                          position: "relative",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            right: 12,
                            bottom: 12,
                            backgroundColor: "rgba(0, 0, 0, 0.78)",
                            borderRadius: 6,
                            padding: "2px 8px",
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 600,
                            fontSize: 14,
                            color: "#FFFFFF",
                          }}
                        >
                          3:42
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 4,
                        }}
                      >
                        <span
                          style={{
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 600,
                            fontSize: 18,
                            color: "#F1F1F1",
                          }}
                        >
                          Late Night R&B Mix  •  Autoplay
                        </span>
                        <span
                          style={{
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 400,
                            fontSize: 15,
                            color: "#AAAAAA",
                          }}
                        >
                          Curated Queue  •  420K views
                        </span>
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      paddingTop: 10,
                    }}
                  >
                    <div
                      style={{
                        width: 260,
                        height: 7,
                        borderRadius: 999,
                        backgroundColor: "#FFFFFF",
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{
                  width: winW,
                  height: winH,
                  borderRadius: 26,
                  backgroundColor: "#0F0F0F",
                  boxShadow:
                    "0 40px 110px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.18)",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  border: "1px solid rgba(255, 255, 255, 0.18)",
                }}
              >
                <div
                  style={{
                    height: macBarH,
                    backgroundColor: "rgba(28, 30, 34, 0.88)",
                    backdropFilter: "blur(16px)",
                    WebkitBackdropFilter: "blur(16px)",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 20px",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 7,
                        backgroundColor: "#FF5F56",
                      }}
                    />
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 7,
                        backgroundColor: "#FFBD2E",
                      }}
                    />
                    <div
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 7,
                        backgroundColor: "#27C93F",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 14,
                      backgroundColor: "rgba(255, 255, 255, 0.08)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg width="16" height="4" viewBox="0 0 16 4" fill="none">
                      <circle cx="2" cy="2" r="1.5" fill="#B5BAC1" />
                      <circle cx="8" cy="2" r="1.5" fill="#B5BAC1" />
                      <circle cx="14" cy="2" r="1.5" fill="#B5BAC1" />
                    </svg>
                  </div>
                </div>

                <div
                  style={{
                    height: ytHeaderH,
                    backgroundColor: "#0F0F0F",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 24px",
                    gap: 18,
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 16 }}
                  >
                    <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
                      <path
                        d="M1 2H23M1 9H23M1 16H23"
                        stroke="#FFFFFF"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <div
                        style={{
                          width: 36,
                          height: 25,
                          borderRadius: 7,
                          backgroundColor: "#FF0033",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <svg
                          width="11"
                          height="13"
                          viewBox="0 0 11 13"
                          fill="none"
                        >
                          <path d="M1 1L10 6.5L1 12V1Z" fill="#FFFFFF" />
                        </svg>
                      </div>
                      <span
                        style={{
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 700,
                          fontSize: 20,
                          letterSpacing: "-0.04em",
                          color: "#FFFFFF",
                        }}
                      >
                        YouTube
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      flex: 1,
                      maxWidth: 576,
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <div
                      style={{
                        flex: 1,
                        height: 42,
                        borderRadius: 999,
                        backgroundColor: "#121212",
                        border: "1px solid #303030",
                        display: "flex",
                        alignItems: "center",
                        overflow: "hidden",
                      }}
                    >
                      {renderSearchText()}
                      {renderSearchClearIcon()}
                      <div
                        style={{
                          width: 58,
                          height: "100%",
                          backgroundColor: "#222222",
                          borderLeft: "1px solid #303030",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <circle
                            cx="10.5"
                            cy="10.5"
                            r="6.5"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                          <path
                            d="M15.5 15.5L21 21"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                    </div>

                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: 21,
                        backgroundColor: "#222222",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <svg
                        width="18"
                        height="20"
                        viewBox="0 0 20 22"
                        fill="none"
                      >
                        <rect
                          x="7"
                          y="2"
                          width="6"
                          height="10.5"
                          rx="3"
                          fill="#FFFFFF"
                        />
                        <path
                          d="M4.5 10.5C4.5 13.5 7 15.8 10 15.8C13 15.8 15.5 13.5 15.5 10.5M10 15.8V19.5M7 19.5H13"
                          stroke="#FFFFFF"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        height: 36,
                        padding: "0 14px",
                        borderRadius: 999,
                        backgroundColor: "#222222",
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 14 14"
                        fill="none"
                      >
                        <path
                          d="M7 2V12M2 7H12"
                          stroke="#FFFFFF"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span
                        style={{
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 500,
                          fontSize: 14,
                          color: "#FFFFFF",
                        }}
                      >
                        Create
                      </span>
                    </div>

                    <div style={{ position: "relative" }}>
                      <svg
                        width="20"
                        height="22"
                        viewBox="0 0 20 22"
                        fill="none"
                      >
                        <path
                          d="M10 2C6.8 2 4.5 4.4 4.5 7.5V12.5L2.5 15.5H17.5L15.5 12.5V7.5C15.5 4.4 13.2 2 10 2Z"
                          stroke="#FFFFFF"
                          strokeWidth="1.8"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M8 17.5C8.4 18.7 9.1 19.5 10 19.5C10.9 19.5 11.6 18.7 12 17.5"
                          stroke="#FFFFFF"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                      <div
                        style={{
                          position: "absolute",
                          top: -6,
                          right: -10,
                          backgroundColor: "#FF0033",
                          borderRadius: 999,
                          padding: "1px 5px",
                          fontFamily: UI_FONT_FAMILY,
                          fontWeight: 700,
                          fontSize: 11,
                          lineHeight: 1.2,
                          color: "#FFFFFF",
                          border: "1.5px solid #0F0F0F",
                        }}
                      >
                        {badgeText}
                      </div>
                    </div>

                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 17,
                        backgroundColor: "#BA161B",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: UI_FONT_FAMILY,
                        fontWeight: 700,
                        fontSize: 13,
                        color: "#FFFFFF",
                      }}
                    >
                      {channelInitials}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: "20px 36px 24px",
                    display: "flex",
                    flexDirection: "column",
                    flex: 1,
                    backgroundColor: "#0F0F0F",
                  }}
                >
                  {renderVideoPlayer()}

                  <div
                    style={{
                      marginTop: 18,
                      display: "flex",
                      flexDirection: "column",
                      gap: 14,
                    }}
                  >
                    <div
                      style={{
                        fontFamily: UI_FONT_FAMILY,
                        fontWeight: 600,
                        fontSize: 25,
                        lineHeight: 1.25,
                        color: "#F1F1F1",
                      }}
                    >
                      {config.videoTitle}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 20,
                            backgroundColor: "#BA161B",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 700,
                            fontSize: 16,
                            color: "#FFFFFF",
                          }}
                        >
                          {channelInitials}
                        </div>
                        <div
                          style={{
                            fontFamily: UI_FONT_FAMILY,
                            fontWeight: 400,
                            fontSize: 16,
                            color: "#AAAAAA",
                          }}
                        >
                          Official Audio  •  1.4M views
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        {["Like", "Share", "Save"].map((label) => (
                          <div
                            key={label}
                            style={{
                              backgroundColor: "#27292D",
                              borderRadius: 999,
                              padding: "8px 16px",
                              fontFamily: UI_FONT_FAMILY,
                              fontWeight: 500,
                              fontSize: 15,
                              color: "#F1F1F1",
                            }}
                          >
                            {label}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </AbsoluteFill>
        </CameraRig>
      </CameraRig>
    </AbsoluteFill>
  );
};

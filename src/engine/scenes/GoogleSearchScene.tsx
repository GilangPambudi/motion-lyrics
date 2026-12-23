import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { AppIconTile } from "../AppIconTile";
import { CameraRig } from "../CameraRig";
import { EASE_EXPO_OUT, EASE_WHIP, SPRING_NOTIFICATION } from "../easing";
import { UI_FONT_FAMILY } from "../fonts";
import { LiquidGlassSurface } from "../LiquidGlassSurface";
import {
  clamp01,
  progressBetween,
  secToFrame,
  whipBlurAmount,
} from "../timing";
import {
  GoogleSearchSceneConfig,
  IconStyle,
  LiquidGlassConfig,
  PlatformStyle,
} from "../types";

const GOOGLE_LETTERS: Array<{ char: string; color: string }> = [
  { char: "G", color: "#4285F4" },
  { char: "o", color: "#EA4335" },
  { char: "o", color: "#FBBC05" },
  { char: "g", color: "#4285F4" },
  { char: "l", color: "#34A853" },
  { char: "e", color: "#EA4335" },
];

export type DesktopNotificationBannerProps = {
  config: GoogleSearchSceneConfig;
  platform?: PlatformStyle;
  iconStyle?: IconStyle;
  glass?: Partial<LiquidGlassConfig>;
};

export const DesktopNotificationBanner: React.FC<DesktopNotificationBannerProps> = ({
  config,
  platform,
  iconStyle,
  glass,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height >= width;
  const resolvedPlatform: PlatformStyle = platform ?? (isPortrait ? "ios" : "macos");
  const isIos = resolvedPlatform === "ios";

  const notifAppearFrame = secToFrame(config.notification.appearSec, fps);
  if (frame < notifAppearFrame) {
    return null;
  }

  const notifSpring = spring({
    frame: frame - notifAppearFrame,
    fps,
    config: SPRING_NOTIFICATION,
  });
  const notifTranslateY = interpolate(notifSpring, [0, 1], [-120, 0]);
  const notifScale = interpolate(notifSpring, [0, 1], [0.92, 1]);
  const notifOpacity = interpolate(notifSpring, [0, 0.25], [0, 1], {
    extrapolateRight: "clamp",
  });

  const bannerWidth = isIos ? 490 : 560;
  const bannerHeight = 98;
  const bannerRadius = isIos ? 28 : 26;
  const shadowValue = isIos
    ? "0 22px 58px rgba(0, 0, 0, 0.42)"
    : "0 24px 64px rgba(0, 0, 0, 0.44)";

  return (
    <div
      style={
        isIos
          ? {
              position: "absolute",
              top: 290,
              left: "50%",
              transform: `translateX(-50%) translate3d(0, ${notifTranslateY.toFixed(2)}px, 0) scale(${notifScale.toFixed(4)})`,
              opacity: notifOpacity,
              pointerEvents: "none",
            }
          : {
              position: "absolute",
              top: 175,
              left: "50%",
              marginLeft: 40,
              transform: `translateX(-50%) translate3d(0, ${notifTranslateY.toFixed(2)}px, 0) scale(${notifScale.toFixed(4)})`,
              opacity: notifOpacity,
              pointerEvents: "none",
            }
      }
    >
      <LiquidGlassSurface
        width={bannerWidth}
        height={bannerHeight}
        radius={bannerRadius}
        variant="milky"
        mode="light"
        overrides={glass}
        style={{
          boxShadow: shadowValue,
          border: "1px solid rgba(255, 255, 255, 0.65)",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            padding: isIos ? "0 18px" : "0 20px",
            display: "flex",
            alignItems: "center",
            gap: isIos ? 14 : 15,
            fontFamily: UI_FONT_FAMILY,
          }}
        >
          <AppIconTile
            name="messages"
            size={isIos ? 56 : 58}
            iconStyle={iconStyle}
          />

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 10,
              }}
            >
              <span
                style={{
                  fontWeight: 700,
                  fontSize: isIos ? 18 : 19,
                  letterSpacing: "-0.01em",
                  color: "#111114",
                }}
              >
                {config.notification.sender}
              </span>
              <span
                style={{
                  fontWeight: 500,
                  fontSize: 14,
                  color: "rgba(60, 60, 67, 0.6)",
                  flexShrink: 0,
                }}
              >
                {config.notification.timeLabel}
              </span>
            </div>
            <div
              style={{
                fontWeight: 700,
                fontSize: isIos ? 22 : 23,
                letterSpacing: "-0.015em",
                lineHeight: 1.2,
                color: "#0A0A0D",
                marginTop: 2,
              }}
            >
              {config.notification.message}
            </div>
          </div>
        </div>
      </LiquidGlassSurface>
    </div>
  );
};

export const GoogleSearchScene: React.FC<{
  config: GoogleSearchSceneConfig;
  platform?: PlatformStyle;
  iconStyle?: IconStyle;
  glass?: Partial<LiquidGlassConfig>;
  externalCamera?: boolean;
  renderNotification?: boolean;
}> = ({
  config,
  platform,
  iconStyle,
  glass,
  externalCamera = false,
  renderNotification = true,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height >= width;
  const resolvedPlatform: PlatformStyle = platform ?? (isPortrait ? "ios" : "macos");
  const isIos = resolvedPlatform === "ios";

  const startFrame = secToFrame(config.startSec, fps);
  const endFrame = secToFrame(config.endSec, fps);
  const entryStartFrame = secToFrame(config.startSec - 0.25, fps);
  const entryEndFrame = secToFrame(config.startSec + 0.35, fps);
  const transOutStartFrame = secToFrame(config.transitionOutSec ?? config.endSec - 0.3, fps);

  const entryProgress = progressBetween(frame, entryStartFrame, entryEndFrame, EASE_EXPO_OUT);
  const browserOpacity = progressBetween(frame, entryStartFrame, entryStartFrame + 3);

  const baseX = externalCamera ? (isIos ? 115 : isPortrait ? 115 : 250) : 0;
  const baseY = externalCamera
    ? isIos
      ? 30
      : isPortrait
        ? 30
        : 12
    : isIos
      ? 16
      : isPortrait
        ? 20
        : -8;

  const browserTranslateX = externalCamera
    ? interpolate(entryProgress, [0, 1], [baseX + 380, baseX])
    : interpolate(entryProgress, [0, 1], [620, 0]);
  const browserRotateY = externalCamera
    ? interpolate(entryProgress, [0, 1], [88, 0])
    : interpolate(entryProgress, [0, 1], [36, -2.2]);

  const holdProgress = progressBetween(frame, startFrame, transOutStartFrame);
  const cameraScale = interpolate(holdProgress, [0, 1], [1.0, 1.12]);

  const rawExitProgress = progressBetween(frame, transOutStartFrame, endFrame);
  const easedExitProgress = progressBetween(frame, transOutStartFrame, endFrame, EASE_WHIP);
  const whipY = interpolate(easedExitProgress, [0, 1], [0, -1500]);
  const whipBlurY = whipBlurAmount(rawExitProgress, 26);

  const typingStartFrame = secToFrame(config.typingStartSec, fps);
  const typingEndFrame = secToFrame(config.typingEndSec, fps);
  const queryChars = Array.from(config.queryText);
  const typingProgress = progressBetween(frame, typingStartFrame, typingEndFrame);
  const typingHead = typingProgress * (queryChars.length + 2.5);

  const renderQueryLetters = () => (
    <span style={{ whiteSpace: "nowrap", display: "inline-block" }}>
      {queryChars.map((char, idx) => {
        if (frame < typingStartFrame || typingHead <= idx) {
          return (
            <span
              key={`q-char-${idx}`}
              style={{
                display: "inline-block",
                whiteSpace: "pre",
                opacity: 0,
                color: "#9CA3AF",
                transform: "translate3d(0, 2px, 0)",
              }}
            >
              {char}
            </span>
          );
        }

        const charProgress =
          frame >= typingEndFrame ? 1 : clamp01((typingHead - idx) / 2.5);
        const charOpacity = interpolate(charProgress, [0, 1], [0.35, 1]);
        const charY = interpolate(charProgress, [0, 1], [2, 0]);
        const r = Math.round(156 + (17 - 156) * charProgress);
        const g = Math.round(163 + (17 - 163) * charProgress);
        const b = Math.round(175 + (17 - 175) * charProgress);

        return (
          <span
            key={`q-char-${idx}`}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              opacity: charOpacity,
              color: charProgress >= 1 ? "#111111" : `rgb(${r}, ${g}, ${b})`,
              transform: `translate3d(0, ${charY.toFixed(2)}px, 0)`,
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );

  const browserWidth = externalCamera
    ? isIos
      ? 840
      : isPortrait
        ? 840
        : 1120
    : isIos
      ? 900
      : isPortrait
        ? 900
        : 1200;
  const browserHeight = externalCamera
    ? isIos
      ? 1040
      : isPortrait
        ? 1040
        : 640
    : isIos
      ? 1140
      : isPortrait
        ? 1100
        : 670;
  const logoSize = externalCamera
    ? isIos
      ? 90
      : isPortrait
        ? 90
        : 84
    : isIos
      ? 96
      : isPortrait
        ? 104
        : 84;
  const queryFontSize = externalCamera
    ? isIos
      ? 27
      : isPortrait
        ? 27
        : 26
    : isIos
      ? 32
      : isPortrait
        ? 34
        : 27;

  const browserStage = (
    <AbsoluteFill
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1400,
      }}
    >
      {isIos ? (
        <div
          style={{
            width: browserWidth,
            height: browserHeight,
            borderRadius: 52,
            border: "1px solid rgba(255, 255, 255, 0.88)",
            overflow: "hidden",
            boxShadow: "0 34px 96px rgba(0, 0, 0, 0.46)",
            backgroundColor: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            opacity: browserOpacity,
            transform: `translate3d(${browserTranslateX.toFixed(2)}px, ${baseY}px, 0) rotateY(${browserRotateY.toFixed(2)}deg)`,
          }}
        >
            <div
              style={{
                padding: "26px 32px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <line
                    x1="4"
                    y1="6"
                    x2="20"
                    y2="6"
                    stroke="#5F6368"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="4"
                    y1="12"
                    x2="20"
                    y2="12"
                    stroke="#5F6368"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="4"
                    y1="18"
                    x2="20"
                    y2="18"
                    stroke="#5F6368"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>

                <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                  <div
                    style={{
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 700,
                      fontSize: 17,
                      letterSpacing: "0.04em",
                      color: "#4285F4",
                      paddingBottom: 6,
                      borderBottom: "3px solid #4285F4",
                    }}
                  >
                    ALL
                  </div>
                  <div
                    style={{
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 600,
                      fontSize: 17,
                      letterSpacing: "0.04em",
                      color: "#5F6368",
                      paddingBottom: 9,
                    }}
                  >
                    IMAGES
                  </div>
                </div>
              </div>

              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  backgroundColor: "#E8EAED",
                  border: "1px solid #DADCE0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="9" r="3.5" fill="#5F6368" />
                  <path
                    d="M5.5 19.5C6.8 16.5 9.2 15 12 15C14.8 15 17.2 16.5 18.5 19.5"
                    stroke="#5F6368"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "0 44px 36px",
              }}
            >
              <div
                style={{
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 700,
                  fontSize: logoSize,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.05,
                  marginBottom: 38,
                  display: "flex",
                }}
              >
                {GOOGLE_LETTERS.map((item, idx) => (
                  <span key={`g-letter-${idx}`} style={{ color: item.color }}>
                    {item.char}
                  </span>
                ))}
              </div>

              <div
                style={{
                  width: "100%",
                  maxWidth: 780,
                  minHeight: 82,
                  padding: "16px 26px",
                  borderRadius: 999,
                  backgroundColor: "#FFFFFF",
                  border: "1.5px solid #DFE1E5",
                  boxShadow: "0 4px 18px rgba(0, 0, 0, 0.08)",
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <circle cx="11" cy="11" r="6.5" stroke="#9AA0A6" strokeWidth="2.2" />
                  <path
                    d="M16 16L20.5 20.5"
                    stroke="#9AA0A6"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>

                <div
                  style={{
                    flex: 1,
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 500,
                    fontSize: queryFontSize,
                    letterSpacing: "-0.01em",
                    lineHeight: 1.3,
                    color: "#111111",
                    display: "flex",
                    alignItems: "center",
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                  }}
                >
                  {renderQueryLetters()}
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect x="9" y="3" width="6" height="11" rx="3" fill="#4285F4" />
                    <path
                      d="M6 11C6 14.3 8.7 17 12 17C15.3 17 18 14.3 18 11"
                      stroke="#EA4335"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <line
                      x1="12"
                      y1="17"
                      x2="12"
                      y2="21"
                      stroke="#34A853"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>

                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <rect
                      x="4"
                      y="6"
                      width="16"
                      height="13"
                      rx="4"
                      stroke="#4285F4"
                      strokeWidth="2"
                    />
                    <circle cx="12" cy="12.5" r="2.8" fill="#FBBC05" />
                    <circle cx="17" cy="16" r="1.4" fill="#34A853" />
                  </svg>
                </div>
              </div>

              <div
                style={{
                  marginTop: 32,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <div
                  style={{
                    padding: "12px 24px",
                    borderRadius: 10,
                    backgroundColor: "#F8F9FA",
                    border: "1px solid #F1F3F4",
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 500,
                    fontSize: 18,
                    color: "#3C4043",
                  }}
                >
                  Google Search
                </div>
                <div
                  style={{
                    padding: "12px 24px",
                    borderRadius: 10,
                    backgroundColor: "#F8F9FA",
                    border: "1px solid #F1F3F4",
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 500,
                    fontSize: 18,
                    color: "#3C4043",
                  }}
                >
                  I&apos;m Feeling Lucky
                </div>
              </div>
            </div>

            <div
              style={{
                background:
                  "linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.92) 34%, #FFFFFF 100%)",
                padding: "16px 24px 28px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <LiquidGlassSurface
                width={62}
                height={62}
                radius={31}
                variant="milky"
                mode="light"
                overrides={glass}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 5.5L8.5 12L15 18.5"
                    stroke="#1F1F1F"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </LiquidGlassSurface>

              <LiquidGlassSurface
                width={browserWidth - 196}
                height={62}
                radius={31}
                variant="milky"
                mode="light"
                overrides={glass}
              >
                <div
                  style={{
                    width: "100%",
                    padding: "0 22px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <rect
                      x="3.5"
                      y="5"
                      width="17"
                      height="14"
                      rx="3"
                      stroke="#1F1F1F"
                      strokeWidth="1.9"
                    />
                    <line
                      x1="8"
                      y1="9.5"
                      x2="16"
                      y2="9.5"
                      stroke="#1F1F1F"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <line
                      x1="8"
                      y1="14"
                      x2="13"
                      y2="14"
                      stroke="#1F1F1F"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 500,
                      fontSize: 20,
                      color: "#1F1F1F",
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <rect
                        x="5"
                        y="10"
                        width="14"
                        height="10"
                        rx="2.5"
                        stroke="#1F1F1F"
                        strokeWidth="2"
                      />
                      <path
                        d="M8 10V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V10"
                        stroke="#1F1F1F"
                        strokeWidth="2"
                      />
                    </svg>
                    <span>{config.domain}</span>
                  </div>

                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 11C19.5 6.8 16 3.5 11.7 3.5C7.1 3.5 3.4 7.2 3.4 11.8C3.4 16.4 7.1 20.1 11.7 20.1C15.1 20.1 18 18.1 19.3 15.2"
                      stroke="#1F1F1F"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M20 5V11H14"
                      stroke="#1F1F1F"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </LiquidGlassSurface>

              <LiquidGlassSurface
                width={62}
                height={62}
                radius={31}
                variant="milky"
                mode="light"
                overrides={glass}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      backgroundColor: "#1F1F1F",
                    }}
                  />
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      backgroundColor: "#1F1F1F",
                    }}
                  />
                  <span
                    style={{
                      width: 5,
                      height: 5,
                      borderRadius: "50%",
                      backgroundColor: "#1F1F1F",
                    }}
                  />
                </div>
              </LiquidGlassSurface>
            </div>
          </div>
        ) : (
          <div
            style={{
              width: browserWidth,
              height: browserHeight,
              borderRadius: 26,
              border: "1px solid rgba(255, 255, 255, 0.22)",
              overflow: "hidden",
              boxShadow:
                "inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 34px 96px rgba(0, 0, 0, 0.48)",
              backgroundColor: "#FFFFFF",
              display: "flex",
              flexDirection: "column",
              opacity: browserOpacity,
              transform: `translate3d(${browserTranslateX.toFixed(2)}px, ${baseY}px, 0) rotateY(${browserRotateY.toFixed(2)}deg)`,
            }}
          >
            <div
              style={{
                height: isPortrait ? 64 : 58,
                backgroundColor: "rgba(32, 33, 38, 0.94)",
                backdropFilter: "blur(22px)",
                borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
                padding: "0 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexShrink: 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "7px 12px",
                    borderRadius: 999,
                    backgroundColor: "rgba(255, 255, 255, 0.1)",
                    boxShadow: "inset 0 1px 0.5px rgba(255, 255, 255, 0.22)",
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

                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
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

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M15 6L9 12L15 18"
                      stroke="#D1D5DB"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M9 6L15 12L9 18"
                      stroke="#6B7280"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>

              <div
                style={{
                  width: isPortrait ? 340 : 480,
                  height: 36,
                  borderRadius: 999,
                  backgroundColor: "rgba(255, 255, 255, 0.14)",
                  backdropFilter: "blur(18px) saturate(160%)",
                  boxShadow:
                    "inset 0 1px 0.5px rgba(255, 255, 255, 0.28), 0 0 0 0.5px rgba(255, 255, 255, 0.16)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 500,
                  fontSize: 15,
                  color: "#F4F4F5",
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="5"
                    y="10"
                    width="14"
                    height="10"
                    rx="2.5"
                    stroke="#D4D4D8"
                    strokeWidth="2"
                  />
                  <path
                    d="M8 10V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V10"
                    stroke="#D4D4D8"
                    strokeWidth="2"
                  />
                </svg>
                <span>{config.domain}</span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 16V4M12 4L8 8M12 4L16 8"
                    stroke="#D1D5DB"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M5 14V19C5 19.6 5.4 20 6 20H18C18.6 20 19 19.6 19 19V14"
                    stroke="#D1D5DB"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 5V19M5 12H19"
                    stroke="#D1D5DB"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <rect
                    x="5"
                    y="7"
                    width="11"
                    height="11"
                    rx="2"
                    stroke="#D1D5DB"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M9 5H17C18.1 5 19 5.9 19 7V15"
                    stroke="#D1D5DB"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div
              style={{
                flex: 1,
                backgroundColor: "#FFFFFF",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  padding: isPortrait ? "24px 32px" : "18px 32px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 22,
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 400,
                  fontSize: 16,
                  color: "#1F1F1F",
                }}
              >
                <span>Gmail</span>
                <span>Images</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#5F6368">
                  <circle cx="5" cy="5" r="2" />
                  <circle cx="12" cy="5" r="2" />
                  <circle cx="19" cy="5" r="2" />
                  <circle cx="5" cy="12" r="2" />
                  <circle cx="12" cy="12" r="2" />
                  <circle cx="19" cy="12" r="2" />
                  <circle cx="5" cy="19" r="2" />
                  <circle cx="12" cy="19" r="2" />
                  <circle cx="19" cy="19" r="2" />
                </svg>
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    backgroundColor: "#E8EAED",
                    border: "1px solid #DADCE0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="9" r="3.5" fill="#5F6368" />
                    <path
                      d="M5.5 19.5C6.8 16.5 9.2 15 12 15C14.8 15 17.2 16.5 18.5 19.5"
                      stroke="#5F6368"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  padding: isPortrait ? "0 44px 70px" : "0 64px 36px",
                }}
              >
                <div
                  style={{
                    fontFamily: UI_FONT_FAMILY,
                    fontWeight: 700,
                    fontSize: logoSize,
                    letterSpacing: "-0.04em",
                    lineHeight: 1.05,
                    marginBottom: isPortrait ? 38 : 26,
                    display: "flex",
                  }}
                >
                  {GOOGLE_LETTERS.map((item, idx) => (
                    <span key={`g-letter-${idx}`} style={{ color: item.color }}>
                      {item.char}
                    </span>
                  ))}
                </div>

                <div
                  style={{
                    width: "100%",
                    maxWidth: isPortrait ? 760 : 820,
                    minHeight: isPortrait ? 82 : 68,
                    padding: isPortrait ? "16px 26px" : "12px 24px",
                    borderRadius: 999,
                    backgroundColor: "#FFFFFF",
                    border: "1.5px solid #DFE1E5",
                    boxShadow: "0 4px 18px rgba(0, 0, 0, 0.08)",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                    <path
                      d="M12 5V19M5 12H19"
                      stroke="#5F6368"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>

                  <div
                    style={{
                      flex: 1,
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 500,
                      fontSize: queryFontSize,
                      letterSpacing: "-0.01em",
                      lineHeight: 1.3,
                      color: "#111111",
                      display: "flex",
                      alignItems: "center",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {renderQueryLetters()}
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <rect x="9" y="3" width="6" height="11" rx="3" fill="#4285F4" />
                      <path
                        d="M6 11C6 14.3 8.7 17 12 17C15.3 17 18 14.3 18 11"
                        stroke="#EA4335"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <line
                        x1="12"
                        y1="17"
                        x2="12"
                        y2="21"
                        stroke="#34A853"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>

                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                      <rect
                        x="4"
                        y="6"
                        width="16"
                        height="13"
                        rx="4"
                        stroke="#4285F4"
                        strokeWidth="2"
                      />
                      <circle cx="12" cy="12.5" r="2.8" fill="#FBBC05" />
                      <circle cx="17" cy="16" r="1.4" fill="#34A853" />
                    </svg>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: isPortrait ? 34 : 26,
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                  }}
                >
                  <div
                    style={{
                      padding: isPortrait ? "12px 24px" : "10px 20px",
                      borderRadius: 8,
                      backgroundColor: "#F8F9FA",
                      border: "1px solid #F1F3F4",
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 500,
                      fontSize: isPortrait ? 18 : 16,
                      color: "#3C4043",
                    }}
                  >
                    Google Search
                  </div>
                  <div
                    style={{
                      padding: isPortrait ? "12px 24px" : "10px 20px",
                      borderRadius: 8,
                      backgroundColor: "#F8F9FA",
                      border: "1px solid #F1F3F4",
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 500,
                      fontSize: isPortrait ? 18 : 16,
                      color: "#3C4043",
                    }}
                  >
                    I&apos;m Feeling Lucky
                  </div>
                </div>
              </div>

              <div
                style={{
                  height: isPortrait ? 64 : 52,
                  backgroundColor: "#F2F2F2",
                  borderTop: "1px solid #E4E4E4",
                  padding: "0 36px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontFamily: UI_FONT_FAMILY,
                  fontWeight: 400,
                  fontSize: 15,
                  color: "#70757A",
                }}
              >
                <div style={{ display: "flex", gap: 24 }}>
                  <span>About</span>
                  <span>Advertising</span>
                  <span>Business</span>
                </div>
                <div style={{ display: "flex", gap: 24 }}>
                  <span>Privacy</span>
                  <span>Terms</span>
                  <span>Settings</span>
                </div>
              </div>
            </div>
          </div>
        )}
    </AbsoluteFill>
  );

  if (externalCamera) {
    if (!renderNotification) {
      return browserStage;
    }
    return (
      <AbsoluteFill>
        {browserStage}
        <DesktopNotificationBanner
          config={config}
          platform={platform}
          iconStyle={iconStyle}
          glass={glass}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill>
      <CameraRig perspective={1400} y={whipY} scale={cameraScale} blurY={whipBlurY}>
        {browserStage}
      </CameraRig>

      {renderNotification ? (
        <CameraRig y={whipY} blurY={whipBlurY}>
          <DesktopNotificationBanner
            config={config}
            platform={platform}
            iconStyle={iconStyle}
            glass={glass}
          />
        </CameraRig>
      ) : null}
    </AbsoluteFill>
  );
};

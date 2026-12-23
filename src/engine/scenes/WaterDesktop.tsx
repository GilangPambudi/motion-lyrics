import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { AppIconTile } from "../AppIconTile";
import { CameraRig } from "../CameraRig";
import { EASE_WHIP } from "../easing";
import { UI_FONT_FAMILY } from "../fonts";
import { OS27IconName } from "../liquidGlass";
import { LiquidGlassSurface } from "../LiquidGlassSurface";
import {
  MacOSControlCenterIcon,
  OS27BatteryIcon,
  OS27SignalIcon,
  OS27WifiIcon,
} from "../StatusBarIcons";
import { clamp01, whipBlurAmount } from "../timing";
import { IconStyle, LiquidGlassConfig, PlatformStyle } from "../types";

export type WaterDesktopProps = {
  statusTime: string;
  statusDate: string;
  batteryPercent: number;
  activeAppName?: string;
  whipOutProgress?: number;
  showLilies?: boolean;
  platform?: PlatformStyle;
  iconStyle?: IconStyle;
  glass?: Partial<LiquidGlassConfig>;
  externalCamera?: boolean;
};

const MACOS_MENUS_BY_APP: Record<string, readonly string[]> = {
  Finder: ["File", "Edit", "View", "Go", "Window", "Help"],
  Notes: ["File", "Edit", "Format", "View", "Window", "Help"],
  Safari: ["File", "Edit", "View", "History", "Bookmarks", "Window", "Help"],
};

const MACOS_DOCK_ICONS: Array<{
  key: OS27IconName;
  active?: boolean;
}> = [
  { key: "finder", active: true },
  { key: "apps" },
  { key: "safari" },
  { key: "messages" },
  { key: "mail" },
  { key: "maps" },
  { key: "photos" },
  { key: "facetime" },
  { key: "phone" },
  { key: "calendar" },
  { key: "reminders" },
  { key: "notes" },
  { key: "music" },
  { key: "appStore" },
  { key: "settings" },
];

export const WaterDesktop: React.FC<WaterDesktopProps> = ({
  statusTime,
  statusDate,
  batteryPercent,
  activeAppName = "Finder",
  whipOutProgress = 0,
  platform,
  iconStyle,
  glass,
  externalCamera = false,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const isPortrait = height >= width;
  const menuItems = MACOS_MENUS_BY_APP[activeAppName] ?? MACOS_MENUS_BY_APP.Finder;
  const resolvedPlatform: PlatformStyle = platform ?? (isPortrait ? "ios" : "macos");
  const isIos = resolvedPlatform === "ios";

  const clampedWhip = clamp01(whipOutProgress);
  const easedWhip = clampedWhip > 0 ? EASE_WHIP(clampedWhip) : 0;
  const translateY = -height * 0.96 * easedWhip;
  const blurY = whipBlurAmount(clampedWhip, 26);

  const clampedBattery = Math.max(0, Math.min(100, batteryPercent));

  const breathA = Math.sin(frame * 0.022) * 28;
  const breathB = Math.cos(frame * 0.018 + 1.1) * 24;
  const breathC = Math.sin(frame * 0.015 + 2.4) * 32;
  const glowShiftX = Math.sin(frame * 0.014) * 22;
  const glowShiftY = Math.cos(frame * 0.016) * 18;

  const desktopContent = (
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(142deg, #282120 0%, #5A4E47 28%, #9B8C7F 55%, #D6CBC0 79%, #EFEAE4 100%)",
        overflow: "hidden",
      }}
    >
        <svg
          width={width}
          height={height}
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
          }}
        >
          <defs>
            <linearGradient id="os27-ribbon-espresso" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#282120" stopOpacity="0.96" />
              <stop offset="45%" stopColor="#4B413E" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#2C2524" stopOpacity="0.94" />
            </linearGradient>

            <linearGradient id="os27-ribbon-taupe" x1="8%" y1="90%" x2="92%" y2="10%">
              <stop offset="0%" stopColor="#2C2524" stopOpacity="0.92" />
              <stop offset="36%" stopColor="#5A4E47" stopOpacity="0.9" />
              <stop offset="72%" stopColor="#9B8C7F" stopOpacity="0.86" />
              <stop offset="100%" stopColor="#D6CBC0" stopOpacity="0.72" />
            </linearGradient>

            <linearGradient id="os27-ribbon-champagne" x1="0%" y1="20%" x2="100%" y2="85%">
              <stop offset="0%" stopColor="#5A4E47" stopOpacity="0.78" />
              <stop offset="38%" stopColor="#9B8C7F" stopOpacity="0.9" />
              <stop offset="76%" stopColor="#D6CBC0" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#EFEAE4" stopOpacity="0.95" />
            </linearGradient>

            <linearGradient id="os27-ribbon-pearl" x1="15%" y1="0%" x2="88%" y2="100%">
              <stop offset="0%" stopColor="#EFEAE4" stopOpacity="0.86" />
              <stop offset="48%" stopColor="#D6CBC0" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#5A4E47" stopOpacity="0.74" />
            </linearGradient>

            <linearGradient id="os27-trough-shadow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#282120" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#2C2524" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#4B413E" stopOpacity="0.45" />
            </linearGradient>

            <radialGradient id="os27-pearl-glow-a" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F5F1EC" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#D6CBC0" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#9B8C7F" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="os27-pearl-glow-b" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F5F1EC" stopOpacity="0.74" />
              <stop offset="52%" stopColor="#EFEAE4" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#D6CBC0" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="os27-specular-edge" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="38%" stopColor="rgba(255,255,255,0.42)" />
              <stop offset="66%" stopColor="rgba(255,255,255,0.42)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>

            <filter id="os27-ribbon-soft" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur stdDeviation="6" />
            </filter>
          </defs>

          <path
            d={`M -120 ${180 + breathA} C ${220 + breathB} ${40 - breathA}, ${540 - breathC} ${420 + breathB}, 1140 ${160 - breathA} L 1140 1120 L -120 1120 Z`}
            fill="url(#os27-ribbon-espresso)"
          />

          <ellipse
            cx={780 + glowShiftX}
            cy={210 + glowShiftY}
            rx={440}
            ry={320}
            fill="url(#os27-pearl-glow-a)"
          />

          <path
            d={`M -140 ${410 - breathB} C ${190 + breathA} ${130 + breathC}, ${560 + breathB} ${580 - breathA}, 1140 ${270 + breathB} L 1140 1140 L -140 1140 Z`}
            fill="url(#os27-ribbon-taupe)"
          />

          <path
            d={`M -120 ${540 + breathC} C ${260 - breathA} ${210 + breathB}, ${620 + breathA} ${740 - breathC}, 1140 ${430 + breathA} L 1140 ${620 + breathB} C ${640 + breathC} ${910 - breathA}, ${240 - breathB} ${430 + breathA}, -120 ${740 - breathC} Z`}
            fill="url(#os27-trough-shadow)"
          />

          <path
            d={`M -120 ${630 + breathA} C ${210 + breathC} ${320 - breathB}, ${650 - breathA} ${780 + breathB}, 1140 ${470 - breathC} L 1140 1140 L -120 1140 Z`}
            fill="url(#os27-ribbon-champagne)"
          />

          <ellipse
            cx={240 - glowShiftX}
            cy={640 - glowShiftY}
            rx={420}
            ry={300}
            fill="url(#os27-pearl-glow-b)"
          />

          <path
            d={`M -140 ${880 - breathA} C ${260 + breathB} ${520 + breathA}, ${640 - breathC} ${940 - breathB}, 1140 ${620 + breathC} L 1140 1160 L -140 1160 Z`}
            fill="url(#os27-ribbon-pearl)"
          />

          <path
            d={`M -120 ${790 + breathB} C ${220 - breathC} ${510 - breathA}, ${620 + breathB} ${960 + breathA}, 1140 ${730 - breathB} L 1140 1140 L -120 1140 Z`}
            fill="url(#os27-trough-shadow)"
            opacity="0.72"
          />

          <g filter="url(#os27-ribbon-soft)">
            <path
              d={`M -140 ${410 - breathB} C ${190 + breathA} ${130 + breathC}, ${560 + breathB} ${580 - breathA}, 1140 ${270 + breathB}`}
              fill="none"
              stroke="url(#os27-specular-edge)"
              strokeWidth="12"
            />
            <path
              d={`M -120 ${630 + breathA} C ${210 + breathC} ${320 - breathB}, ${650 - breathA} ${780 + breathB}, 1140 ${470 - breathC}`}
              fill="none"
              stroke="url(#os27-specular-edge)"
              strokeWidth="14"
            />
            <path
              d={`M -140 ${880 - breathA} C ${260 + breathB} ${520 + breathA}, ${640 - breathC} ${940 - breathB}, 1140 ${620 + breathC}`}
              fill="none"
              stroke="rgba(255,255,255,0.36)"
              strokeWidth="10"
            />
          </g>
        </svg>

        {isIos ? (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                padding: "26px 46px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: UI_FONT_FAMILY,
                color: "#FFFFFF",
                textShadow: "0 1px 4px rgba(0, 0, 0, 0.25)",
              }}
            >
              <div style={{ minWidth: 110, display: "flex", alignItems: "center" }}>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: 28,
                    letterSpacing: "-0.01em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {statusTime}
                </span>
              </div>

              <div
                style={{
                  width: 224,
                  height: 60,
                  borderRadius: 999,
                  backgroundColor: "#050507",
                  boxShadow:
                    "0 6px 20px rgba(0, 0, 0, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  paddingRight: 20,
                }}
              >
                <div
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    backgroundColor: "#181A24",
                    border: "1.5px solid #242736",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      backgroundColor: "#0B1120",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  minWidth: 110,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  gap: 13,
                }}
              >
                <OS27SignalIcon bars={3} width={27} height={20} />
                <OS27WifiIcon width={26} height={20} />
                <OS27BatteryIcon percent={clampedBattery} width={44} height={21} />
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 230,
                left: "50%",
                transform: "translateX(-50%)",
              }}
            >
              <LiquidGlassSurface
                width={156}
                height={46}
                radius={23}
                variant="dock"
                mode="light"
                overrides={glass}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <circle cx="11" cy="11" r="6.5" stroke="#FFFFFF" strokeWidth="2.2" />
                    <path
                      d="M16 16L20.5 20.5"
                      stroke="#FFFFFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span
                    style={{
                      fontFamily: UI_FONT_FAMILY,
                      fontWeight: 500,
                      fontSize: 18,
                      color: "#FFFFFF",
                      lineHeight: 1.2,
                    }}
                  >
                    Search
                  </span>
                </div>
              </LiquidGlassSurface>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 56,
                left: "50%",
                transform: "translateX(-50%)",
              }}
            >
              <LiquidGlassSurface
                width={572}
                height={148}
                radius={44}
                variant="dock"
                mode="light"
                overrides={glass}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                  }}
                >
                  <AppIconTile name="phone" size={116} iconStyle={iconStyle} />
                  <AppIconTile name="safari" size={116} iconStyle={iconStyle} />
                  <AppIconTile name="messages" size={116} iconStyle={iconStyle} />
                  <AppIconTile name="music" size={116} iconStyle={iconStyle} />
                </div>
              </LiquidGlassSurface>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 20,
                left: "50%",
                transform: "translateX(-50%)",
                width: 340,
                height: 10,
                borderRadius: 999,
                backgroundColor: "rgba(255, 255, 255, 0.9)",
              }}
            />
          </>
        ) : (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 52,
                background:
                  "linear-gradient(180deg, rgba(0, 0, 0, 0.24) 0%, rgba(0, 0, 0, 0) 100%)",
                pointerEvents: "none",
              }}
            />

            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 36,
                padding: "0 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: UI_FONT_FAMILY,
                color: "#FFFFFF",
                textShadow: "0 1px 4px rgba(0, 0, 0, 0.28)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 14.5 }}>
                <svg width="15" height="18" viewBox="0 0 18 22" fill="#FFFFFF">
                  <path d="M14.7 11.6C14.7 9 16.8 7.7 16.9 7.6C15.7 5.8 13.8 5.6 13.2 5.5C11.6 5.3 10.1 6.4 9.3 6.4C8.5 6.4 7.2 5.5 5.9 5.5C4.2 5.5 2.6 6.5 1.7 8C-0.1 11.1 1.2 15.7 3 18.3C3.9 19.6 4.9 21 6.3 20.9C7.6 20.8 8.1 20 9.7 20C11.3 20 11.7 20.9 13.1 20.9C14.5 20.9 15.4 19.6 16.3 18.3C17.3 16.8 17.7 15.4 17.8 15.3C17.7 15.2 14.7 14.1 14.7 11.6ZM12.1 3.7C12.8 2.8 13.3 1.6 13.2 0.3C12.1 0.4 10.8 1 10 1.9C9.3 2.7 8.7 4 8.9 5.2C10.1 5.3 11.3 4.6 12.1 3.7Z" />
                </svg>

                <span style={{ fontWeight: 700, letterSpacing: "-0.01em" }}>
                  {activeAppName}
                </span>

                {menuItems.map((label) => (
                  <span key={label} style={{ fontWeight: 500, opacity: 0.96 }}>
                    {label}
                  </span>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <OS27BatteryIcon percent={Math.max(88, clampedBattery)} width={31} height={15} />
                <OS27WifiIcon width={20} height={15} />

                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="6.5" stroke="#FFFFFF" strokeWidth="2.2" />
                  <path
                    d="M16 16L20.5 20.5"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>

                <MacOSControlCenterIcon width={19} height={17} />

                <span
                  style={{
                    fontWeight: 500,
                    fontSize: 14,
                    whiteSpace: "pre",
                    letterSpacing: "-0.01em",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {`${statusDate}  ${statusTime}`}
                </span>
              </div>
            </div>

            <div
              style={{
                position: "absolute",
                bottom: 16,
                left: "50%",
                transform: "translateX(-50%)",
              }}
            >
              <LiquidGlassSurface
                width={1300}
                height={86}
                radius={28}
                variant="dock"
                mode="light"
                overrides={glass}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "0 16px",
                  }}
                >
                  {MACOS_DOCK_ICONS.map((item) => (
                    <div
                      key={item.key}
                      style={{
                        position: "relative",
                        width: 64,
                        height: 64,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <AppIconTile name={item.key} size={64} iconStyle={iconStyle} />
                      {item.active ? (
                        <span
                          style={{
                            position: "absolute",
                            bottom: -5,
                            left: "50%",
                            transform: "translateX(-50%)",
                            width: 4,
                            height: 4,
                            borderRadius: "50%",
                            backgroundColor: "rgba(18, 18, 22, 0.85)",
                          }}
                        />
                      ) : null}
                    </div>
                  ))}

                  <div
                    style={{
                      width: 1.5,
                      height: 44,
                      margin: "0 6px",
                      borderRadius: 999,
                      backgroundColor: "rgba(255, 255, 255, 0.42)",
                      flexShrink: 0,
                    }}
                  />

                  <svg width="58" height="58" viewBox="0 0 64 64" fill="none" style={{ flexShrink: 0 }}>
                    <defs>
                      <linearGradient id="os27-folder-back" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#6EC6FF" stopOpacity="0.88" />
                        <stop offset="100%" stopColor="#2B93E6" stopOpacity="0.92" />
                      </linearGradient>
                      <linearGradient id="os27-folder-front" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#9EDDFF" stopOpacity="0.92" />
                        <stop offset="100%" stopColor="#42AEF8" stopOpacity="0.94" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M8 17C8 13.7 10.7 11 14 11H24.5C26.4 11 28.2 11.9 29.3 13.4L31.4 16.2C32.2 17.3 33.4 17.9 34.8 17.9H50C53.3 17.9 56 20.6 56 23.9V46C56 49.9 52.9 53 49 53H15C11.1 53 8 49.9 8 46V17Z"
                      fill="url(#os27-folder-back)"
                    />
                    <rect
                      x="8"
                      y="21"
                      width="48"
                      height="32"
                      rx="7"
                      fill="url(#os27-folder-front)"
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M32 29V41M32 41L27 36M32 41L37 36"
                      stroke="rgba(255,255,255,0.92)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  <svg width="58" height="58" viewBox="0 0 64 64" fill="none" style={{ flexShrink: 0 }}>
                    <defs>
                      <linearGradient id="os27-trash-body" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.62)" />
                        <stop offset="100%" stopColor="rgba(210,214,220,0.44)" />
                      </linearGradient>
                    </defs>
                    <ellipse
                      cx="32"
                      cy="14"
                      rx="17"
                      ry="4.2"
                      fill="rgba(255,255,255,0.34)"
                      stroke="rgba(255,255,255,0.72)"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M15 14.5L19.2 48.5C19.6 51.6 25.2 54 32 54C38.8 54 44.4 51.6 44.8 48.5L49 14.5"
                      fill="url(#os27-trash-body)"
                      stroke="rgba(255,255,255,0.65)"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M23 22L24.5 47M32 22V48M41 22L39.5 47"
                      stroke="rgba(255,255,255,0.45)"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M18 30H46M19.5 39H44.5"
                      stroke="rgba(255,255,255,0.32)"
                      strokeWidth="1.2"
                    />
                  </svg>
                </div>
              </LiquidGlassSurface>
            </div>
          </>
        )}
    </AbsoluteFill>
  );

  if (externalCamera) {
    return desktopContent;
  }

  return (
    <CameraRig y={translateY} blurY={blurY}>
      {desktopContent}
    </CameraRig>
  );
};

import React, { useId } from "react";

export type WinIconName =
  | "start"
  | "search"
  | "explorer"
  | "notepad"
  | "edge"
  | "whatsapp"
  | "music"
  | "terminal"
  | "settings";

const sanitizeId = (raw: string): string => raw.replace(/[^a-zA-Z0-9_-]/g, "");

export const WindowsCaptionButtons: React.FC<{
  color?: string;
  height?: number;
  buttonWidth?: number;
  glyphSize?: number;
}> = ({ color = "#FFFFFF", height = 44, buttonWidth = 46, glyphSize = 10 }) => {
  const slotStyle: React.CSSProperties = {
    width: buttonWidth,
    height,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  };

  return (
    <div style={{ display: "flex", height, flexShrink: 0 }}>
      <div style={slotStyle}>
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 10 10" fill="none">
          <line x1="0" y1="5" x2="10" y2="5" stroke={color} strokeWidth={1} />
        </svg>
      </div>
      <div style={slotStyle}>
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 10 10" fill="none">
          <rect x="0.5" y="0.5" width="9" height="9" rx="1.5" stroke={color} strokeWidth={1} />
        </svg>
      </div>
      <div style={slotStyle}>
        <svg width={glyphSize} height={glyphSize} viewBox="0 0 10 10" fill="none">
          <path d="M0.5 0.5L9.5 9.5M9.5 0.5L0.5 9.5" stroke={color} strokeWidth={1} />
        </svg>
      </div>
    </div>
  );
};

export const WhatsAppLogoIcon: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      d="M16 2.5C8.54 2.5 2.5 8.54 2.5 16C2.5 18.62 3.25 21.07 4.55 23.14L3 29L9.06 27.49C11.09 28.76 13.46 29.5 16 29.5C23.46 29.5 29.5 23.46 29.5 16C29.5 8.54 23.46 2.5 16 2.5Z"
      fill="#25D366"
    />
    <path
      d="M11.65 9.2C11.29 9.2 10.71 9.33 10.22 9.86C9.73 10.39 8.35 11.68 8.35 14.3C8.35 16.92 10.26 19.45 10.53 19.8C10.8 20.16 14.22 25.56 19.56 27.67C24.02 29.43 24.92 29.08 25.88 28.99C26.84 28.9 28.97 27.73 29.4 26.5C29.83 25.27 29.83 24.22 29.7 24C29.57 23.78 29.22 23.65 28.69 23.38C28.16 23.12 25.54 21.83 25.06 21.65C24.57 21.48 24.22 21.39 23.86 21.92C23.51 22.45 22.49 23.65 22.18 24C21.87 24.36 21.56 24.4 21.03 24.13C20.5 23.87 18.78 23.3 16.75 21.49C15.17 20.08 14.1 18.34 13.79 17.81C13.48 17.28 13.76 16.99 14.02 16.73C14.26 16.49 14.55 16.11 14.82 15.8C15.09 15.49 15.18 15.27 15.36 14.92C15.53 14.57 15.45 14.26 15.31 13.99C15.18 13.73 14.14 11.1 13.68 10.04C13.26 9.07 12.82 9.21 12.48 9.2H11.65Z"
      transform="translate(3 2.9) scale(0.68)"
      fill="#FFFFFF"
    />
  </svg>
);

const StartIcon: React.FC<{ size: number; uid: string }> = ({ size, uid }) => {
  const gradId = `${uid}-start`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={gradId} x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60CDFF" />
          <stop offset="55%" stopColor="#1B9CE8" />
          <stop offset="100%" stopColor="#0078D4" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="12" height="12" rx="1.4" fill={`url(#${gradId})`} />
      <rect x="17" y="3" width="12" height="12" rx="1.4" fill={`url(#${gradId})`} />
      <rect x="3" y="17" width="12" height="12" rx="1.4" fill={`url(#${gradId})`} />
      <rect x="17" y="17" width="12" height="12" rx="1.4" fill={`url(#${gradId})`} />
    </svg>
  );
};

const SearchIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
    <circle
      cx="18.2"
      cy="13.2"
      r="7.8"
      fill="rgba(255,255,255,0.12)"
      stroke="#FFFFFF"
      strokeWidth="2.4"
    />
    <path
      d="M12.5 18.9L6 25.4"
      stroke="#FFFFFF"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

const ExplorerIcon: React.FC<{ size: number; uid: string }> = ({ size, uid }) => {
  const bodyId = `${uid}-exp-body`;
  const backId = `${uid}-exp-back`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={backId} x1="3" y1="5" x2="29" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE07C" />
          <stop offset="100%" stopColor="#E5A420" />
        </linearGradient>
        <linearGradient id={bodyId} x1="16" y1="10" x2="16" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F8C94B" />
          <stop offset="100%" stopColor="#E5A420" />
        </linearGradient>
      </defs>
      <path
        d="M3 8.5C3 6.84 4.34 5.5 6 5.5H12.2C13.06 5.5 13.88 5.87 14.45 6.52L16.3 8.6H26C27.66 8.6 29 9.94 29 11.6V23.5C29 25.16 27.66 26.5 26 26.5H6C4.34 26.5 3 25.16 3 23.5V8.5Z"
        fill={`url(#${backId})`}
      />
      <rect x="3" y="10.2" width="26" height="16.3" rx="2.6" fill={`url(#${bodyId})`} />
      <path
        d="M5.6 10.7H26.4"
        stroke="#FDE07C"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />
      <rect x="10.5" y="17.5" width="11" height="2.4" rx="1.2" fill="#0078D4" opacity="0.88" />
      <rect x="10.5" y="21.4" width="11" height="2.2" rx="1.1" fill="#0060AA" opacity="0.55" />
    </svg>
  );
};

const NotepadIcon: React.FC<{ size: number; uid: string }> = ({ size, uid }) => {
  const sheetId = `${uid}-np-sheet`;
  const topId = `${uid}-np-top`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={sheetId} x1="6" y1="6" x2="26" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4CC2FF" />
          <stop offset="100%" stopColor="#0078D4" />
        </linearGradient>
        <linearGradient id={topId} x1="6" y1="5" x2="26" y2="11" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0078D4" />
          <stop offset="100%" stopColor="#005A9E" />
        </linearGradient>
      </defs>
      <rect x="5.5" y="6" width="21" height="22.5" rx="3" fill={`url(#${sheetId})`} />
      <path
        d="M5.5 9C5.5 7.34 6.84 6 8.5 6H23.5C25.16 6 26.5 7.34 26.5 9V10.8H5.5V9Z"
        fill={`url(#${topId})`}
      />
      <rect x="9.5" y="3.2" width="2.2" height="5.2" rx="1.1" fill="#CBEAFF" />
      <rect x="14.9" y="3.2" width="2.2" height="5.2" rx="1.1" fill="#CBEAFF" />
      <rect x="20.3" y="3.2" width="2.2" height="5.2" rx="1.1" fill="#CBEAFF" />
      <rect x="9.5" y="14.5" width="13" height="2" rx="1" fill="#FFFFFF" opacity="0.92" />
      <rect x="9.5" y="18.8" width="13" height="2" rx="1" fill="#0B3B66" opacity="0.45" />
      <rect x="9.5" y="23.1" width="9" height="2" rx="1" fill="#FFFFFF" opacity="0.82" />
    </svg>
  );
};

const EdgeIcon: React.FC<{ size: number; uid: string }> = ({ size, uid }) => {
  const outerId = `${uid}-edge-outer`;
  const innerId = `${uid}-edge-inner`;
  const waveId = `${uid}-edge-wave`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={outerId} x1="4" y1="6" x2="28" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0078D4" />
          <stop offset="52%" stopColor="#35C1F1" />
          <stop offset="100%" stopColor="#4CE0B3" />
        </linearGradient>
        <linearGradient id={innerId} x1="6" y1="12" x2="22" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#005A9E" />
          <stop offset="100%" stopColor="#0078D4" />
        </linearGradient>
        <linearGradient id={waveId} x1="12" y1="12" x2="28" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35C1F1" />
          <stop offset="100%" stopColor="#4CE0B3" />
        </linearGradient>
      </defs>
      <path
        d="M27.6 18.8C25.9 25.1 19.7 29.2 12.9 28.1C6.4 27.1 2.2 21.1 3.2 14.5C3.9 9.7 7.1 5.8 11.4 4.1C13.1 3.4 15 3 17 3C24.2 3 29.2 8.9 28.6 15.8C28.5 16.9 27.6 17.8 26.5 17.8H19.4C20.2 15.8 19.6 13.4 17.7 12.2C15.8 11 13.3 11.3 11.8 12.9C10.5 14.3 10.3 16.5 11.4 18.2C12.7 20.3 15.3 21.2 17.8 20.6C20.8 19.9 24.4 19.2 27.6 18.8Z"
        fill={`url(#${outerId})`}
      />
      <path
        d="M12.2 27.9C6.8 26.5 3 21.6 3.1 15.8C3.2 10.2 7 5.5 12.3 3.9C9.8 6.4 8.5 9.9 8.9 13.6C9.5 18.9 13.8 22.8 19 22.8C22 22.8 24.8 21.5 26.8 19.3C24.7 24.9 18.6 29.5 12.2 27.9Z"
        fill={`url(#${innerId})`}
        opacity="0.92"
      />
      <path
        d="M18.6 12.2C19.8 13.5 20.2 15.4 19.6 17.2C19.4 17.6 19.9 17.8 20.3 17.8H26.5C27.6 17.8 28.5 16.9 28.6 15.8C29.1 10.4 25.9 5.5 20.9 3.8C17.8 2.8 14.6 3.1 11.9 4.4C15.8 4.4 19.1 7.2 19.4 11.1C19.4 11.5 19.1 11.9 18.6 12.2Z"
        fill={`url(#${waveId})`}
        opacity="0.88"
      />
    </svg>
  );
};

const MusicIcon: React.FC<{ size: number; uid: string }> = ({ size, uid }) => {
  const bgId = `${uid}-music-bg`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={bgId} x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E84342" />
          <stop offset="100%" stopColor="#C62828" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="26" height="26" rx="7" fill={`url(#${bgId})`} />
      <path
        d="M13 20.8V10.6L22.5 8.4V18.8"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13 13.6L22.5 11.4" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="10.8" cy="21" r="2.7" fill="#FFFFFF" />
      <circle cx="20.3" cy="19" r="2.7" fill="#FFFFFF" />
    </svg>
  );
};

const TerminalIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
    <rect
      x="2.5"
      y="4.5"
      width="27"
      height="23"
      rx="4"
      fill="#2B2B2B"
      stroke="#555555"
      strokeWidth="1.3"
    />
    <path d="M3.2 9H28.8" stroke="#444444" strokeWidth="1" />
    <path
      d="M8.5 13.8L13.5 17.6L8.5 21.4"
      stroke="#FFFFFF"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M15.8 21.4H22.2" stroke="#60CDFF" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

const SettingsIcon: React.FC<{ size: number; uid: string }> = ({ size, uid }) => {
  const gearId = `${uid}-set-gear`;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={gearId} x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9AA8B8" />
          <stop offset="100%" stopColor="#5A6B7C" />
        </linearGradient>
      </defs>
      <path
        d="M13.5 3.2H18.5L19.4 6.7C20.3 7 21.1 7.4 21.8 7.9L25.1 6.3L28.1 10.1L25.6 12.8C25.8 13.6 25.9 14.5 25.9 15.4C25.9 16.3 25.8 17.2 25.6 18L28.1 20.7L25.1 24.5L21.8 22.9C21.1 23.4 20.3 23.8 19.4 24.1L18.5 27.6H13.5L12.6 24.1C11.7 23.8 10.9 23.4 10.2 22.9L6.9 24.5L3.9 20.7L6.4 18C6.2 17.2 6.1 16.3 6.1 15.4C6.1 14.5 6.2 13.6 6.4 12.8L3.9 10.1L6.9 6.3L10.2 7.9C10.9 7.4 11.7 7 12.6 6.7L13.5 3.2Z"
        fill={`url(#${gearId})`}
      />
      <circle cx="16" cy="15.4" r="5.6" fill="#2A333E" stroke="#465463" strokeWidth="1.2" />
      <circle cx="16" cy="15.4" r="2.7" fill="#1B222A" />
    </svg>
  );
};

export const WindowsTaskbarIcon: React.FC<{
  name: WinIconName;
  size?: number;
  state?: "closed" | "running" | "active";
  active?: boolean;
}> = ({ name, size = 30, state, active = false }) => {
  const uid = sanitizeId(useId());
  const resolvedState = state ?? (active ? "active" : "closed");

  const renderGlyph = (): React.ReactNode => {
    switch (name) {
      case "start":
        return <StartIcon size={size} uid={uid} />;
      case "search":
        return <SearchIcon size={size} />;
      case "explorer":
        return <ExplorerIcon size={size} uid={uid} />;
      case "notepad":
        return <NotepadIcon size={size} uid={uid} />;
      case "edge":
        return <EdgeIcon size={size} uid={uid} />;
      case "whatsapp":
        return <WhatsAppLogoIcon size={size} />;
      case "music":
        return <MusicIcon size={size} uid={uid} />;
      case "terminal":
        return <TerminalIcon size={size} />;
      case "settings":
        return <SettingsIcon size={size} uid={uid} />;
    }
  };

  return (
    <div
      style={{
        position: "relative",
        width: 55,
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 50,
          height: 50,
          borderRadius: 5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor:
            resolvedState === "active" ? "rgba(255, 255, 255, 0.0605)" : "transparent",
          boxShadow:
            resolvedState === "active"
              ? "inset 0 1px 0 rgba(255, 255, 255, 0.10), inset 0 0 0 1px rgba(255, 255, 255, 0.06)"
              : "none",
        }}
      >
        {renderGlyph()}
      </div>
      {resolvedState === "active" ? (
        <div
          style={{
            position: "absolute",
            bottom: 2,
            left: "50%",
            transform: "translateX(-50%)",
            width: 20,
            height: 3.75,
            borderRadius: 2,
            backgroundColor: "#60CDFF",
          }}
        />
      ) : resolvedState === "running" ? (
        <div
          style={{
            position: "absolute",
            bottom: 2,
            left: "50%",
            transform: "translateX(-50%)",
            width: 7.5,
            height: 3.75,
            borderRadius: 2,
            backgroundColor: "rgba(255, 255, 255, 0.545)",
          }}
        />
      ) : null}
    </div>
  );
};

export const WinSearchGlyph: React.FC<{ size?: number; color?: string }> = ({
  size = 19,
  color = "rgba(255, 255, 255, 0.85)",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle cx="13.8" cy="10.2" r="6.3" stroke={color} strokeWidth="1.9" />
    <path d="M9.2 14.8L4 20" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

export const WinWeatherIcon: React.FC<{ size?: number }> = ({ size = 28 }) => {
  const uid = sanitizeId(useId());
  const sunId = `${uid}-wx-sun`;
  const cloudBackId = `${uid}-wx-cloud-back`;
  const cloudFrontId = `${uid}-wx-cloud-front`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={sunId} x1="14" y1="4" x2="26" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE46B" />
          <stop offset="55%" stopColor="#FBB02D" />
          <stop offset="100%" stopColor="#EB8A0D" />
        </linearGradient>
        <linearGradient id={cloudBackId} x1="6" y1="12" x2="26" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6EDF4" />
          <stop offset="100%" stopColor="#BCCAD8" />
        </linearGradient>
        <linearGradient id={cloudFrontId} x1="8" y1="11" x2="24" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#EDF2F7" />
          <stop offset="100%" stopColor="#CBD6E2" />
        </linearGradient>
      </defs>
      <circle cx="20.2" cy="11.2" r="6.8" fill={`url(#${sunId})`} />
      <path
        d="M9.6 26.2H22.8C25.9 26.2 28.4 23.8 28.4 20.8C28.4 18 26.2 15.7 23.4 15.4C22.4 12.1 19.3 9.7 15.6 9.7C11.3 9.7 7.8 13.1 7.6 17.3C5.3 18 3.6 20.1 3.6 22.6C3.6 24.6 5.2 26.2 7.2 26.2H9.6Z"
        fill={`url(#${cloudBackId})`}
      />
      <path
        d="M9.2 25.4H22.4C25.3 25.4 27.6 23.2 27.6 20.4C27.6 17.8 25.5 15.6 22.8 15.4C21.8 12.3 18.9 10.1 15.5 10.1C11.5 10.1 8.3 13.2 8.1 17.1C5.9 17.7 4.2 19.6 4.2 21.9C4.2 23.8 5.8 25.4 7.7 25.4H9.2Z"
        fill={`url(#${cloudFrontId})`}
      />
    </svg>
  );
};

export const WinNotificationBellIcon: React.FC<{
  size?: number;
  color?: string;
  unreadCount?: number;
}> = ({ size = 20, color = "#FFFFFF", unreadCount = 0 }) => {
  if (unreadCount > 0) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: "#60CDFF",
          color: "#000000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: Math.round(size * 0.62),
          fontWeight: 700,
          lineHeight: 1,
          flexShrink: 0,
        }}
      >
        {unreadCount}
      </div>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ display: "block", flexShrink: 0 }}
    >
      <path
        d="M12 3.2C8.7 3.2 6.2 5.7 6.2 9V13.2C6.2 14.1 5.8 15 5.1 15.6L4.2 16.4C3.6 17 4 18 4.9 18H19.1C20 18 20.4 17 19.8 16.4L18.9 15.6C18.2 15 17.8 14.1 17.8 13.2V9C17.8 5.7 15.3 3.2 12 3.2Z"
        stroke={color}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 18.2C9.8 19.7 10.8 20.8 12 20.8C13.2 20.8 14.2 19.7 14.4 18.2"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const WinCopilotIcon: React.FC<{ size?: number }> = ({ size = 20 }) => {
  const uid = sanitizeId(useId());
  const topBackId = `${uid}-cop-tb`;
  const botBackId = `${uid}-cop-bb`;
  const leftFrontId = `${uid}-cop-lf`;
  const rightFrontId = `${uid}-cop-rf`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={topBackId} x1="11" y1="5" x2="27" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#35C1F1" />
          <stop offset="100%" stopColor="#0078D4" />
        </linearGradient>
        <linearGradient id={botBackId} x1="5" y1="15" x2="21" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0078D4" />
          <stop offset="100%" stopColor="#A45EE5" />
        </linearGradient>
        <linearGradient id={leftFrontId} x1="4" y1="22" x2="21" y2="5" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4CE0B3" />
          <stop offset="52%" stopColor="#35C1F1" />
          <stop offset="100%" stopColor="#0078D4" />
        </linearGradient>
        <linearGradient id={rightFrontId} x1="28" y1="10" x2="11" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A45EE5" />
          <stop offset="52%" stopColor="#0078D4" />
          <stop offset="100%" stopColor="#4CE0B3" />
        </linearGradient>
      </defs>
      <path
        d="M15.6 7.1C20.2 5.4 25.4 7.8 27 12.6C27.8 15 27.5 17.6 26.2 19.6"
        stroke={`url(#${topBackId})`}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M16.4 24.9C11.8 26.6 6.6 24.2 5 19.4C4.2 17 4.5 14.4 5.8 12.4"
        stroke={`url(#${botBackId})`}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M6.7 20.6C5 15.8 7.4 10.2 12.4 7.9C14.7 6.8 17.2 6.6 19.4 7.2"
        stroke={`url(#${leftFrontId})`}
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <path
        d="M25.3 11.4C27 16.2 24.6 21.8 19.6 24.1C17.3 25.2 14.8 25.4 12.6 24.8"
        stroke={`url(#${rightFrontId})`}
        strokeWidth="6.2"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const WinGoogleGIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.66 15.63 16.88 16.79 15.71 17.57V20.34H19.28C21.36 18.42 22.56 15.6 22.56 12.25Z"
      fill="#4285F4"
    />
    <path
      d="M12 23C14.97 23 17.46 22.02 19.28 20.34L15.71 17.57C14.73 18.23 13.48 18.63 12 18.63C9.14 18.63 6.71 16.7 5.84 14.1H2.18V16.94C3.99 20.53 7.7 23 12 23Z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09C5.62 13.43 5.49 12.73 5.49 12C5.49 11.27 5.62 10.57 5.84 9.91V7.07H2.18C1.43 8.55 1 10.22 1 12C1 13.78 1.43 15.45 2.18 16.93L5.03 14.71L5.84 14.09Z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38C13.62 5.38 15.06 5.94 16.21 7.02L19.36 3.87C17.45 2.09 14.97 1 12 1C7.7 1 3.99 3.47 2.18 7.07L5.84 9.91C6.71 7.31 9.14 5.38 12 5.38Z"
      fill="#EA4335"
    />
  </svg>
);

export const WinWifiIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = "#FFFFFF",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      d="M2.5 9.2C7.8 4.4 16.2 4.4 21.5 9.2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M5.8 12.8C9.3 9.6 14.7 9.6 18.2 12.8"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path
      d="M9.1 16.2C10.8 14.7 13.2 14.7 14.9 16.2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="12" cy="19.2" r="1.4" fill={color} />
  </svg>
);

export const WinVolumeIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = "#FFFFFF",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      d="M3.5 9.5H7.2L12.5 5.2V18.8L7.2 14.5H3.5C2.95 14.5 2.5 14.05 2.5 13.5V10.5C2.5 9.95 2.95 9.5 3.5 9.5Z"
      fill={color}
    />
    <path
      d="M15.8 9C17.2 10.6 17.2 13.4 15.8 15"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M18.6 6.4C21.3 9.5 21.3 14.5 18.6 17.6"
      stroke={color}
      strokeWidth="1.9"
      strokeLinecap="round"
    />
  </svg>
);

export const WinBatteryIcon: React.FC<{
  percent: number;
  width?: number;
  height?: number;
  color?: string;
}> = ({ percent, width = 25, height = 14, color = "#FFFFFF" }) => {
  const clipId = `${sanitizeId(useId())}-batt`;
  const clamped = Math.max(0, Math.min(100, percent));
  const fillWidth = (15 * clamped) / 100;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 24 13"
      fill="none"
      style={{ display: "block", flexShrink: 0 }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="3" y="4" width="15" height="5" rx="0.8" />
        </clipPath>
      </defs>
      <rect x="1" y="2" width="19" height="9" rx="2" stroke={color} strokeWidth="1.2" />
      <rect x="21.2" y="4.6" width="1.8" height="3.8" rx="0.8" fill={color} />
      <rect x="3" y="4" width={fillWidth} height="5" fill={color} clipPath={`url(#${clipId})`} />
    </svg>
  );
};

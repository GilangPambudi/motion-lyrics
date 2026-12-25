import React from "react";
import { Img, staticFile } from "remotion";

export type WinIconName =
  | "start"
  | "taskview"
  | "search"
  | "explorer"
  | "notepad"
  | "edge"
  | "store"
  | "whatsapp"
  | "music"
  | "copilot"
  | "settings";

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

export const WhatsAppLogoIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 32,
  color = "#25D366",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      fill={color}
      d="M19.05 4.91A9.82 9.82 0 0 0 12.04 2c-5.46 0-9.91 4.45-9.91 9.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91c0-2.65-1.03-5.14-2.9-7.01m-7.01 15.24c-1.48 0-2.93-.4-4.2-1.15l-.3-.18l-3.12.82l.83-3.04l-.2-.31a8.26 8.26 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24c2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c.02 4.54-3.68 8.23-8.22 8.23m4.52-6.16c-.25-.12-1.47-.72-1.69-.81c-.23-.08-.39-.12-.56.12c-.17.25-.64.81-.78.97c-.14.17-.29.19-.54.06c-.25-.12-1.05-.39-1.99-1.23c-.74-.66-1.23-1.47-1.38-1.72c-.14-.25-.02-.38.11-.51c.11-.11.25-.29.37-.43s.17-.25.25-.41c.08-.17.04-.31-.02-.43s-.56-1.34-.76-1.84c-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31c-.22.25-.86.85-.86 2.07s.89 2.4 1.01 2.56c.12.17 1.75 2.67 4.23 3.74c.59.26 1.05.41 1.41.52c.59.19 1.13.16 1.56.1c.48-.07 1.47-.6 1.67-1.18c.21-.58.21-1.07.14-1.18s-.22-.16-.47-.28"
    />
  </svg>
);

const TaskViewIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <rect x="4" y="6" width="17" height="15" rx="2.5" fill="#7D838B" />
    <rect x="11" y="11" width="17" height="15" rx="2.5" fill="#E6E9EE" />
  </svg>
);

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
    <path d="M12.5 18.9L6 25.4" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

const ASSET_MAP: Partial<Record<WinIconName, string>> = {
  start: "assets/icons/windows11/home.png",
  edge: "assets/icons/windows11/edge.svg",
  explorer: "assets/icons/windows11/explorer.png",
  store: "assets/icons/windows11/store-win11.png",
  notepad: "assets/icons/windows11/notepad-win11.png",
  music: "assets/icons/windows11/spotify.svg",
  copilot: "assets/icons/windows11/copilot.svg",
  settings: "assets/icons/windows11/settings-win11.png",
};

export const WindowsTaskbarIcon: React.FC<{
  name: WinIconName;
  size?: number;
  state?: "closed" | "running" | "active";
  active?: boolean;
  badgeCount?: number;
}> = ({ name, size = 32, state, active = false, badgeCount = 0 }) => {
  const resolvedState = state ?? (active ? "active" : "closed");
  const assetPath = ASSET_MAP[name];

  const renderGlyph = (): React.ReactNode => {
    if (name === "taskview") {
      return <TaskViewIcon size={size} />;
    }
    if (name === "whatsapp") {
      return <WhatsAppLogoIcon size={size} color="#25D366" />;
    }
    if (name === "search") {
      return <SearchIcon size={size} />;
    }
    if (assetPath) {
      return (
        <Img
          src={staticFile(assetPath)}
          style={{
            width: size,
            height: size,
            objectFit: "contain",
            display: "block",
            flexShrink: 0,
          }}
        />
      );
    }
    return null;
  };

  return (
    <div
      style={{
        position: "relative",
        width: 54,
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "relative",
          width: 48,
          height: 48,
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
        {badgeCount > 0 ? (
          <div
            style={{
              position: "absolute",
              right: 1,
              top: 1,
              minWidth: 16,
              height: 16,
              padding: "0 4px",
              boxSizing: "border-box",
              borderRadius: 8,
              backgroundColor: "#60CDFF",
              boxShadow: "0 0 0 1.5px #1C1C20",
              color: "#000000",
              fontSize: 10,
              fontWeight: 700,
              lineHeight: "16px",
              textAlign: "center",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {badgeCount > 99 ? "99+" : badgeCount}
          </div>
        ) : null}
      </div>
      {resolvedState === "active" ? (
        <div
          style={{
            position: "absolute",
            bottom: 3,
            left: "50%",
            transform: "translateX(-50%)",
            width: 20,
            height: 3.5,
            borderRadius: 2,
            backgroundColor: "#60CDFF",
          }}
        />
      ) : resolvedState === "running" ? (
        <div
          style={{
            position: "absolute",
            bottom: 3,
            left: "50%",
            transform: "translateX(-50%)",
            width: 7.5,
            height: 3.5,
            borderRadius: 2,
            backgroundColor: "rgba(255, 255, 255, 0.58)",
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

export const WinWeatherIcon: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <circle cx="20.2" cy="11.2" r="6.8" fill="#FBB02D" />
    <path
      d="M9.6 26.2H22.8C25.9 26.2 28.4 23.8 28.4 20.8C28.4 18 26.2 15.7 23.4 15.4C22.4 12.1 19.3 9.7 15.6 9.7C11.3 9.7 7.8 13.1 7.6 17.3C5.3 18 3.6 20.1 3.6 22.6C3.6 24.6 5.2 26.2 7.2 26.2H9.6Z"
      fill="#CBD6E2"
    />
    <path
      d="M9.2 25.4H22.4C25.3 25.4 27.6 23.2 27.6 20.4C27.6 17.8 25.5 15.6 22.8 15.4C21.8 12.3 18.9 10.1 15.5 10.1C11.5 10.1 8.3 13.2 8.1 17.1C5.9 17.7 4.2 19.6 4.2 21.9C4.2 23.8 5.8 25.4 7.7 25.4H9.2Z"
      fill="#F2F6FA"
    />
  </svg>
);

export const WinChevronUpIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 16,
  color = "rgba(255, 255, 255, 0.9)",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      d="M3.14645 10.3536C3.34171 10.5488 3.65829 10.5488 3.85355 10.3536L8 6.20711L12.1464 10.3536C12.3417 10.5488 12.6583 10.5488 12.8536 10.3536C13.0488 10.1583 13.0488 9.84171 12.8536 9.64645L8.35355 5.14645C8.15829 4.95118 7.84171 4.95118 7.64645 5.14645L3.14645 9.64645C2.95118 9.84171 2.95118 10.1583 3.14645 10.3536Z"
      fill={color}
    />
  </svg>
);

const BELL_OUTLINE =
  "M9.99766 2C13.1466 2 15.7416 4.33488 15.9821 7.3554L15.9955 7.57762L16 7.80214L15.999 11.398L16.9244 13.6202C16.947 13.6743 16.9647 13.7302 16.9774 13.7871L16.9926 13.8733L17.0013 14.0046C17.0013 14.4526 16.7048 14.8387 16.2521 14.9677L16.1358 14.9945L16.0013 15.0046L12.4996 15.004L12.4946 15.1653C12.4095 16.469 11.3252 17.5 10 17.5C8.67453 17.5 7.58998 16.4685 7.50533 15.1644L7.49962 15.004L3.99891 15.0046C3.91096 15.0046 3.82358 14.993 3.73902 14.9702L3.61456 14.9277C3.20378 14.7567 2.96181 14.3392 3.01221 13.8757L3.0333 13.7483L3.07572 13.6202L3.99902 11.401L4.0001 7.79281L4.0044 7.56824C4.12702 4.45115 6.77104 2 9.99766 2Z";

export const WinNotificationBellIcon: React.FC<{
  size?: number;
  color?: string;
  unreadCount?: number;
}> = ({ size = 18, color = "rgba(255, 255, 255, 0.9)", unreadCount = 0 }) => {
  if (unreadCount > 0) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        style={{ display: "block", flexShrink: 0 }}
      >
        <path d={BELL_OUTLINE} fill="#60CDFF" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      style={{ display: "block", flexShrink: 0 }}
    >
      <path
        d="M9.99766 2C13.1466 2 15.7416 4.33488 15.9821 7.3554L15.9955 7.57762L16 7.80214L15.999 11.398L16.9244 13.6202C16.947 13.6743 16.9647 13.7302 16.9774 13.7871L16.9926 13.8733L17.0013 14.0046C17.0013 14.4526 16.7048 14.8387 16.2521 14.9677L16.1358 14.9945L16.0013 15.0046L12.4996 15.004L12.4946 15.1653C12.4095 16.469 11.3252 17.5 10 17.5C8.67453 17.5 7.58998 16.4685 7.50533 15.1644L7.49962 15.004L3.99891 15.0046C3.91096 15.0046 3.82358 14.993 3.73902 14.9702L3.61456 14.9277C3.20378 14.7567 2.96181 14.3392 3.01221 13.8757L3.0333 13.7483L3.07572 13.6202L3.99902 11.401L4.0001 7.79281L4.0044 7.56824C4.12702 4.45115 6.77104 2 9.99766 2ZM11.4996 15.004H8.49962L8.50697 15.1454C8.57552 15.8581 9.14275 16.425 9.85556 16.4931L10 16.5C10.7797 16.5 11.4205 15.9051 11.4931 15.1445L11.4996 15.004ZM9.99766 3C7.37511 3 5.22717 4.92372 5.01715 7.38498L5.00393 7.59723L5.00002 7.80214V11.5L4.96161 11.6922L3.9989 14.0046L15.9566 14.0066L16.0019 14.0045L15.0384 11.6922L15 11.5L15.0001 7.81241L14.996 7.60831C14.8909 5.0349 12.6947 3 9.99766 3Z"
        fill={color}
      />
    </svg>
  );
};

export const WinCopilotIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <Img
    src={staticFile("assets/icons/windows11/copilot.svg")}
    style={{
      width: size,
      height: size,
      objectFit: "contain",
      display: "block",
      flexShrink: 0,
    }}
  />
);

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
    viewBox="0 0 20 20"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      d="M16.832 7.38355C17.2414 7.79294 17.6283 8.26104 17.9651 8.74899C18.1219 8.97626 18.0648 9.28765 17.8376 9.4445C17.6103 9.60136 17.2989 9.54428 17.142 9.31701C16.8389 8.87776 16.4906 8.45628 16.1249 8.09066C12.7619 4.72759 7.30926 4.72759 3.9462 8.09066C3.59796 8.4389 3.25337 8.86025 2.93919 9.31314C2.78178 9.54003 2.47025 9.59636 2.24336 9.43896C2.01647 9.28155 1.96014 8.97002 2.11754 8.74313C2.46401 8.24371 2.84593 7.77671 3.23909 7.38355C6.99268 3.62996 13.0785 3.62996 16.832 7.38355ZM14.5964 9.35699C15.0687 9.82932 15.4782 10.403 15.7902 11.013C15.9159 11.2589 15.8186 11.5601 15.5727 11.6859C15.3269 11.8116 15.0256 11.7143 14.8999 11.4684C14.6341 10.9488 14.2854 10.4603 13.8893 10.0641C11.7609 7.93576 8.31021 7.93576 6.18187 10.0641C5.7685 10.4775 5.43254 10.9425 5.17393 11.4538C5.04929 11.7002 4.74849 11.7989 4.50208 11.6742C4.25567 11.5496 4.15695 11.2488 4.28159 11.0024C4.58783 10.397 4.9862 9.84555 5.47476 9.35699C7.99363 6.83813 12.0775 6.83813 14.5964 9.35699ZM12.8874 11.8541C13.2417 12.2084 13.5336 12.6442 13.7368 13.1079C13.8476 13.3608 13.7324 13.6557 13.4795 13.7665C13.2265 13.8773 12.9317 13.7621 12.8208 13.5092C12.6665 13.157 12.4443 12.8252 12.1803 12.5613C10.9958 11.3768 9.07534 11.3768 7.89084 12.5613C7.62814 12.824 7.41534 13.1432 7.25978 13.4987C7.14909 13.7517 6.85427 13.867 6.60128 13.7563C6.3483 13.6456 6.23295 13.3508 6.34365 13.0978C6.54778 12.6313 6.83011 12.2078 7.18374 11.8541C8.75876 10.2791 11.3124 10.2791 12.8874 11.8541ZM10.9627 13.7868C11.4698 14.2938 11.4698 15.116 10.9627 15.623C10.4557 16.1301 9.63355 16.1301 9.12648 15.623C8.61942 15.116 8.61942 14.2938 9.12648 13.7868C9.63355 13.2797 10.4557 13.2797 10.9627 13.7868Z"
      fill={color}
    />
  </svg>
);

export const WinVolumeIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 20,
  color = "#FFFFFF",
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    style={{ display: "block", flexShrink: 0 }}
  >
    <path
      d="M11.9961 3.00588C11.9961 2.13286 10.9558 1.67903 10.3159 2.27288L6.44369 5.86626C6.35122 5.95208 6.22973 5.99976 6.10358 5.99976H3.49609C2.66767 5.99976 1.99609 6.67134 1.99609 7.49976V12.4998C1.99609 13.3282 2.66767 13.9998 3.49609 13.9998H6.10358C6.22973 13.9998 6.35122 14.0474 6.44369 14.1333L10.3159 17.7266C10.9558 18.3205 11.9961 17.8667 11.9961 16.9936V3.00588ZM7.12392 6.59927L10.9961 3.00588V16.9936L7.12392 13.4003C6.84651 13.1428 6.48204 12.9998 6.10358 12.9998H3.49609C3.21995 12.9998 2.99609 12.7759 2.99609 12.4998V7.49976C2.99609 7.22362 3.21995 6.99976 3.49609 6.99976H6.10358C6.48204 6.99976 6.84651 6.8567 7.12392 6.59927ZM15.2557 4.62735C15.4614 4.44308 15.7775 4.46042 15.9617 4.66609C18.678 7.69768 18.678 12.3018 15.9618 15.3334C15.7775 15.5391 15.4614 15.5564 15.2557 15.3721C15.0501 15.1879 15.0327 14.8718 15.217 14.6661C17.5929 12.0143 17.5929 7.98519 15.217 5.3334C15.0327 5.12773 15.05 4.81162 15.2557 4.62735ZM14.0804 12.933C13.8412 12.7952 13.7589 12.4894 13.8967 12.2502C14.6729 10.9026 14.7284 9.19135 13.8961 7.74967C13.758 7.51052 13.8399 7.20473 14.0791 7.06665C14.3182 6.92858 14.624 7.01052 14.7621 7.24967C15.7801 9.01294 15.7103 11.1052 14.7633 12.7493C14.6254 12.9886 14.3197 13.0708 14.0804 12.933Z"
      fill={color}
    />
  </svg>
);

export const WinBatteryIcon: React.FC<{
  percent: number;
  width?: number;
  height?: number;
  color?: string;
}> = ({ percent, width = 22, height = 22, color = "#FFFFFF" }) => {
  const clamped = Math.max(0, Math.min(100, percent));
  const fillWidth = Math.max(2, (14 * clamped) / 100);

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      style={{ display: "block", flexShrink: 0 }}
    >
      <path
        d="M16 5C17.6569 5 19 6.34315 19 8C19.5523 8 20 8.44772 20 9V11C20 11.5523 19.5523 12 19 12C19 13.6569 17.6569 15 16 15H3C1.34315 15 0 13.6569 0 12V8C0 6.34315 1.34315 5 3 5H16ZM3 6C1.89543 6 1 6.89543 1 8V12C1 13.1046 1.89543 14 3 14H16C17.1046 14 18 13.1046 18 12V8C18 6.89543 17.1046 6 16 6H3Z"
        fill={color}
      />
      <rect x="2" y="7" width={fillWidth} height="6" rx="1" fill={color} />
    </svg>
  );
};

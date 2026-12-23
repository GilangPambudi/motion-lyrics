import React, { useId } from "react";

export const OS27BatteryIcon: React.FC<{
  percent: number;
  width?: number;
  height?: number;
}> = ({ percent, width = 44, height = 22 }) => {
  const rawId = useId();
  const clipId = `os27-bat-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const clamped = Math.max(8, Math.min(100, percent));
  const fillWidth = (26.5 * clamped) / 100;

  return (
    <svg width={width} height={height} viewBox="0 0 33 16" fill="none">
      <defs>
        <clipPath id={clipId}>
          <rect x="0.5" y="1.4" width="26.5" height="13.2" rx="4.4" />
        </clipPath>
      </defs>
      <rect
        x="0.5"
        y="1.4"
        width="26.5"
        height="13.2"
        rx="4.4"
        fill="rgba(255, 255, 255, 0.36)"
      />
      <rect
        x="0.5"
        y="1.4"
        width={fillWidth}
        height="13.2"
        fill="#FFFFFF"
        clipPath={`url(#${clipId})`}
      />
      <path
        d="M29.2 5.5V10.5C30.4 10.1 31.1 9.1 31.1 8C31.1 6.9 30.4 5.9 29.2 5.5Z"
        fill="rgba(255, 255, 255, 0.44)"
      />
    </svg>
  );
};

export const OS27WifiIcon: React.FC<{
  width?: number;
  height?: number;
}> = ({ width = 26, height = 20 }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 18" fill="none">
      <path
        d="M2.1 6.1C7.6 1.2 16.4 1.2 21.9 6.1"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M6.2 10.2C9.5 7.2 14.5 7.2 17.8 10.2"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M9.6 13.7C11 12.5 13 12.5 14.4 13.7L12 16.3L9.6 13.7Z"
        fill="#FFFFFF"
        stroke="#FFFFFF"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export const OS27SignalIcon: React.FC<{
  bars?: number;
  width?: number;
  height?: number;
}> = ({ bars = 3, width = 26, height = 20 }) => {
  const heights = [5.4, 8.8, 12.6, 16.4];
  const xs = [1.5, 7.8, 14.1, 20.4];
  return (
    <svg width={width} height={height} viewBox="0 0 26 19" fill="none">
      {heights.map((h, i) => (
        <rect
          key={`sig-${i}`}
          x={xs[i]}
          y={18 - h}
          width="4.2"
          height={h}
          rx="2.1"
          fill={i < bars ? "#FFFFFF" : "rgba(255, 255, 255, 0.34)"}
        />
      ))}
    </svg>
  );
};

export const MacOSControlCenterIcon: React.FC<{
  width?: number;
  height?: number;
}> = ({ width = 19, height = 17 }) => {
  return (
    <svg width={width} height={height} viewBox="0 0 24 22" fill="none">
      <rect
        x="2"
        y="2.2"
        width="20"
        height="7.6"
        rx="3.8"
        stroke="#FFFFFF"
        strokeWidth="1.6"
      />
      <circle cx="16.2" cy="6" r="2.5" fill="#FFFFFF" />
      <rect
        x="2"
        y="12.2"
        width="20"
        height="7.6"
        rx="3.8"
        fill="#FFFFFF"
      />
      <circle cx="7.8" cy="16" r="2.5" fill="rgba(40, 34, 32, 0.85)" />
    </svg>
  );
};

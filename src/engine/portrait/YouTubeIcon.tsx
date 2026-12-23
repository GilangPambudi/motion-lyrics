import React from "react";

const ICONS = {
  menu: { line: "M3 6H21M3 12H21M3 18H21" },
  search: { line: "M11 18A7 7 0 1 0 11 4A7 7 0 0 0 11 18M16 16L21 21" },
  mic: {
    line: "M12 15A3.5 3.5 0 0 0 15.5 11.5V6.5A3.5 3.5 0 0 0 8.5 6.5V11.5A3.5 3.5 0 0 0 12 15M5 11.5A7 7 0 0 0 19 11.5M12 18.5V22",
  },
  plus: { line: "M12 3V21M3 12H21" },
  bell: {
    line: "M12 3A6 6 0 0 0 6 9V13L4 17.5H20L18 13V9A6 6 0 0 0 12 3M9.5 18A2.5 2.5 0 0 0 14.5 18",
  },
  info: {
    line: "M12 21.5A9.5 9.5 0 1 0 12 2.5A9.5 9.5 0 0 0 12 21.5M12 11V16.5M12 7.4V7.6",
  },
  pause: { fill: "M6 4H10V20H6ZM14 4H18V20H14Z" },
  volume: {
    fill: "M2.5 12C2.5 10.5 3 10 4 9.2L10.5 3.6C11.3 3 12 3.3 12 4.2V19.8C12 20.7 11.3 21 10.5 20.4L4 14.8C3 14 2.5 13.5 2.5 12Z",
    line: "M15 9A4 4 0 0 1 15 15M17.5 6A8 8 0 0 1 17.5 18",
  },
  captions: {
    line: "M2 4H22V20H2ZM10.5 10.4A2.1 2.1 0 1 0 10.5 13.6M17.5 10.4A2.1 2.1 0 1 0 17.5 13.6",
  },
  settings: {
    line: "M9.9 2.7H14.1L15.5 5.9L18.9 5.5L21.1 9.2L19 12L21.1 14.8L18.9 18.5L15.5 18.1L14.1 21.3H9.9L8.5 18.1L5.1 18.5L2.9 14.8L5 12L2.9 9.2L5.1 5.5L8.5 5.9ZM12 15A3 3 0 1 0 12 9A3 3 0 0 0 12 15",
  },
  theater: {
    line: "M2 4H22V20H2ZM2 16H22M7 7.5L10 10L7 12.5M17 7.5L14 10L17 12.5",
  },
  fullscreen: {
    line: "M3.5 10V3.5H10M3.5 3.5L10 10M20.5 14V20.5H14M20.5 20.5L14 14",
  },
  like: {
    fill: "M2.5 11H7V20.5H2.5ZM8.5 20.5V11L12.5 2.8C14.6 3 15.3 4.6 15 6.2L14.3 9.5H19.6C21.2 9.5 21.8 11 21.3 12.4L19.2 18.8C18.8 20 18 20.5 17 20.5Z",
  },
  dislike: {
    line: "M16 4V13L11.5 21.2C9.4 21 8.7 19.4 9 17.8L9.7 14.5H4.4C2.8 14.5 2.2 13 2.7 11.6L4.8 5.2C5.2 4 6 3.5 7 3.5H16ZM16 3.5H21V13H16",
  },
  share: {
    line: "M13 4L21.5 11.5L13 19V14.8C8.5 14.8 5 16 2.8 19.5C3.3 13 7 9 13 8.4Z",
  },
  sparkle: {
    fill: "M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z",
  },
  download: { line: "M12 3V16M6 10.5L12 16.5L18 10.5M4 21H20" },
  more: {
    fill: "M5 10A2 2 0 1 0 5 14A2 2 0 0 0 5 10M12 10A2 2 0 1 0 12 14A2 2 0 0 0 12 10M19 10A2 2 0 1 0 19 14A2 2 0 0 0 19 10",
  },
} satisfies Record<string, { line?: string; fill?: string }>;

export type YouTubeIconName = keyof typeof ICONS;

export const YouTubeIcon: React.FC<{ name: YouTubeIconName; size?: number }> = ({
  name,
  size = 36,
}) => {
  const icon: { line?: string; fill?: string } = ICONS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ display: "block", flexShrink: 0 }}
    >
      {icon.fill ? <path d={icon.fill} fill="currentColor" /> : null}
      {icon.line ? (
        <path
          d={icon.line}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
};

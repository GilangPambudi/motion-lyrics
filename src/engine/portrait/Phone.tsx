import React from "react";
import { UI_FONT_FAMILY } from "../fonts";
import {
  OS27BatteryIcon,
  OS27SignalIcon,
  OS27WifiIcon,
} from "../StatusBarIcons";

export const PHONE_WIDTH = 1080;
export const PHONE_HEIGHT = 2340;
const SCREEN_RADIUS = 156;
const BEZEL = 24;

export type PhoneProps = {
  time: string;
  batteryPercent: number;
  darkText?: boolean;
  children: React.ReactNode;
};

export const Phone: React.FC<PhoneProps> = ({
  time,
  batteryPercent,
  darkText = false,
  children,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: -BEZEL,
        top: -BEZEL,
        width: PHONE_WIDTH + BEZEL * 2,
        height: PHONE_HEIGHT + BEZEL * 2,
        borderRadius: SCREEN_RADIUS + BEZEL,
        backgroundColor: "#050506",
        boxShadow: "0 0 0 7px #3A3A3D",
        fontFamily: UI_FONT_FAMILY,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: BEZEL,
          borderRadius: SCREEN_RADIUS,
          overflow: "hidden",
          backgroundColor: "#000000",
        }}
      >
        {children}
        <div
          style={{
            position: "absolute",
            top: 34,
            left: 0,
            right: 0,
            height: 100,
            padding: "0 88px 0 112px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            color: "#FFFFFF",
            filter: darkText ? "invert(1)" : undefined,
          }}
        >
          <span
            style={{
              fontWeight: 600,
              fontSize: 47,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {time}
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <OS27SignalIcon bars={3} width={48} height={35} />
            <OS27WifiIcon width={46} height={35} />
            <OS27BatteryIcon percent={batteryPercent} width={74} height={36} />
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            top: 34,
            left: (PHONE_WIDTH - 340) / 2,
            width: 340,
            height: 100,
            borderRadius: 50,
            backgroundColor: "#000000",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 22,
            left: (PHONE_WIDTH - 390) / 2,
            width: 390,
            height: 14,
            borderRadius: 7,
            backgroundColor: darkText ? "#000000" : "#FFFFFF",
          }}
        />
      </div>
    </div>
  );
};

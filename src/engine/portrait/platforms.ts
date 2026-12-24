import React from "react";
import { PlatformStyle } from "../types";
import { DesktopWorld } from "./DesktopWorld";
import { OneUIWorld } from "./OneUIWorld";
import { PhoneWorld } from "./PhoneWorld";
import { DeviceWorldProps } from "./shared";
import { WindowsDesktopWorld } from "./WindowsDesktopWorld";

export type FormFactor = "phone" | "desktop";

export type PlatformProfile = {
  id: PlatformStyle;
  formFactor: FormFactor;
  whipDistance: number;
  passStatusToYouTube: boolean;
  passNowPlaying: boolean;
  DeviceWorld: React.FC<DeviceWorldProps>;
};

export const PLATFORM_PROFILES: Record<PlatformStyle, PlatformProfile> = {
  ios: {
    id: "ios",
    formFactor: "phone",
    whipDistance: 1700,
    passStatusToYouTube: false,
    passNowPlaying: false,
    DeviceWorld: PhoneWorld,
  },
  macos: {
    id: "macos",
    formFactor: "desktop",
    whipDistance: 2700,
    passStatusToYouTube: false,
    passNowPlaying: false,
    DeviceWorld: DesktopWorld,
  },
  windows: {
    id: "windows",
    formFactor: "desktop",
    whipDistance: 2700,
    passStatusToYouTube: false,
    passNowPlaying: false,
    DeviceWorld: WindowsDesktopWorld,
  },
  oneui: {
    id: "oneui",
    formFactor: "phone",
    whipDistance: 1700,
    passStatusToYouTube: true,
    passNowPlaying: true,
    DeviceWorld: OneUIWorld,
  },
};

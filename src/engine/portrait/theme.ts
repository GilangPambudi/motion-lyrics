import { createContext, useContext } from "react";
import { PortraitTheme } from "../types";

export const DEFAULT_THEME: PortraitTheme = {
  sway: 0,
  musicBackdrop: "linear-gradient(135deg, #140403 0%, #320D0D 52%, #541F20 100%)",
  finaleBackdrop: "linear-gradient(135deg, #0E0204 0%, #320D0D 58%, #4E1E21 100%)",
  mutedLyric: "rgb(172, 134, 136)",
  artistText: "rgba(252, 213, 215, 0.6)",
  finaleText: "#EBEBEB",
  wallpaper: ["#5A4E47", "#4B413E", "#9B8C7F", "#282120"],
  wallpaperGradient: false,
  video:
    "linear-gradient(180deg, #2967BF 0%, #4F91E2 50%, #73A3DC 65%, #9FAFC4 75%, #DABAA3 88%, #BE6456 100%)",
  avatar: "#B31B1E",
};

export const ThemeContext = createContext<PortraitTheme>(DEFAULT_THEME);

export const useTheme = (): PortraitTheme => useContext(ThemeContext);

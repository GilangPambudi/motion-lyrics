import * as Inter from "@remotion/google-fonts/Inter";
import * as Poppins from "@remotion/google-fonts/Poppins";

Inter.loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

Inter.loadFont("italic", {
  weights: ["400", "600"],
  subsets: ["latin"],
});

Poppins.loadFont("normal", {
  weights: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

Poppins.loadFont("italic", {
  weights: ["400", "600", "900"],
  subsets: ["latin"],
});

export const UI_FONT_FAMILY = `${Inter.fontFamily}, -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`;

export const POPPINS_FONT_FAMILY = Poppins.fontFamily;

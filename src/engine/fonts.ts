import * as BebasNeue from "@remotion/google-fonts/BebasNeue";
import * as Inter from "@remotion/google-fonts/Inter";
import * as NothingYouCouldDo from "@remotion/google-fonts/NothingYouCouldDo";
import * as Poppins from "@remotion/google-fonts/Poppins";

BebasNeue.loadFont("normal", { weights: ["400"], subsets: ["latin"] });

NothingYouCouldDo.loadFont("normal", { weights: ["400"], subsets: ["latin"] });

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

export const DISPLAY_FONT_FAMILY = BebasNeue.fontFamily;

export const HANDWRITING_FONT_FAMILY = NothingYouCouldDo.fontFamily;

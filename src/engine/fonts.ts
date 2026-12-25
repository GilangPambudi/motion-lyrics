import * as BebasNeue from "@remotion/google-fonts/BebasNeue";
import * as CascadiaMono from "@remotion/google-fonts/CascadiaMono";
import * as GoogleSans from "@remotion/google-fonts/GoogleSans";
import * as Inter from "@remotion/google-fonts/Inter";
import * as NothingYouCouldDo from "@remotion/google-fonts/NothingYouCouldDo";
import * as OpenSans from "@remotion/google-fonts/OpenSans";
import * as Poppins from "@remotion/google-fonts/Poppins";
import * as Roboto from "@remotion/google-fonts/Roboto";
import * as RobotoCondensed from "@remotion/google-fonts/RobotoCondensed";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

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

OpenSans.loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

CascadiaMono.loadFont("normal", {
  weights: ["400", "600", "700"],
  subsets: ["latin"],
});

GoogleSans.loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const UI_FONT_FAMILY = `${Inter.fontFamily}, -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif`;

const WINDOWS_FONT_NAME = "Windows UI";

const WINDOWS_FONT_FACES = [
  { weight: "400", names: ["Segoe UI"] },
  { weight: "600", names: ["Segoe UI Semibold", "SegoeUI-Semibold"] },
  { weight: "700", names: ["Segoe UI Bold", "SegoeUI-Bold"] },
];

if (typeof document !== "undefined") {
  const handle = delayRender("Loading the Windows UI font");
  Promise.all(
    WINDOWS_FONT_FACES.map(({ weight, names }) => {
      const sources = [
        ...names.map((name) => `local("${name}")`),
        `url("${staticFile(`assets/fonts/selawik/selawik-${weight}.woff2`)}") format("woff2")`,
      ];
      const face = new FontFace(WINDOWS_FONT_NAME, sources.join(", "), {
        weight,
      });
      document.fonts.add(face);
      return face.load();
    })
  )
    .then(() => continueRender(handle))
    .catch((error) => cancelRender(error));
}

export const WINDOWS_UI_FONT_FAMILY = `"${WINDOWS_FONT_NAME}", ${OpenSans.fontFamily}, sans-serif`;

export const WINDOWS_MONO_FONT_FAMILY = `${CascadiaMono.fontFamily}, "Cascadia Mono", Consolas, monospace`;

export const ONEUI_FONT_FAMILY = `${GoogleSans.fontFamily}, "One UI Sans", "Samsung Sans", Roboto, system-ui, sans-serif`;

Roboto.loadFont("normal", { weights: ["400", "500"], subsets: ["latin"] });
RobotoCondensed.loadFont("normal", { weights: ["700"], subsets: ["latin"] });

export const YOUTUBE_FONT_FAMILY = `${Roboto.fontFamily}, sans-serif`;

export const YOUTUBE_TITLE_FONT_FAMILY = `${RobotoCondensed.fontFamily}, ${Roboto.fontFamily}, sans-serif`;

export const POPPINS_FONT_FAMILY = Poppins.fontFamily;

export const DISPLAY_FONT_FAMILY = BebasNeue.fontFamily;

export const HANDWRITING_FONT_FAMILY = NothingYouCouldDo.fontFamily;

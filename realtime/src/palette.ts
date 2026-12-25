import type { PortraitTheme } from "../../src/engine/types.ts";

export type Tint = { hue: number; saturation: number };

const HUES = 24;
const SAMPLE = 48;

export const dominantTint = (pixels: ArrayLike<number>): Tint => {
  const weights = new Array<number>(HUES).fill(0);
  const saturations = new Array<number>(HUES).fill(0);
  let count = 0;
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    const [r, g, b] = [pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const chroma = max - min;
    count++;
    if (chroma < 0.06) continue;
    const sector =
      max === r ? ((g - b) / chroma + 6) % 6 : max === g ? (b - r) / chroma + 2 : (r - g) / chroma + 4;
    const slot = Math.floor((sector / 6) * HUES) % HUES;
    weights[slot] += chroma;
    saturations[slot] += chroma * (chroma / max);
  }
  const best = weights.indexOf(Math.max(...weights));
  if (!count || weights[best] / count < 0.01) return { hue: 220, saturation: 0.08 };
  return {
    hue: ((best + 0.5) * 360) / HUES,
    saturation: Math.min(0.85, Math.max(0.3, saturations[best] / weights[best])),
  };
};

export const themeFrom = ({ hue, saturation }: Tint): PortraitTheme & { accent: string } => {
  const tone = (share: number, light: number) =>
    `hsl(${Math.round(hue)} ${Math.round(saturation * share * 100)}% ${light}%)`;
  return {
    sway: 0.6,
    wallpaper: [tone(0.8, 60), tone(0.9, 38), tone(1, 20), tone(1, 7)],
    wallpaperGradient: true,
    musicBackdrop: `linear-gradient(135deg, ${tone(0.9, 5)} 0%, ${tone(0.9, 15)} 55%, ${tone(0.9, 25)} 100%)`,
    finaleBackdrop: `linear-gradient(135deg, ${tone(0.9, 4)} 0%, ${tone(0.9, 12)} 58%, ${tone(0.9, 21)} 100%)`,
    mutedLyric: tone(0.45, 68),
    artistText: tone(0.4, 78),
    finaleText: tone(0.4, 94),
    video: `linear-gradient(160deg, ${tone(1, 14)} 0%, ${tone(1, 36)} 45%, ${tone(0.9, 24)} 70%, ${tone(1, 10)} 100%)`,
    avatar: tone(1, 34),
    accent: tone(1.1, 33),
  };
};

export const DEFAULT_TINT: Tint = { hue: 352, saturation: 0.6 };

const widthOf = (source: string): Promise<number> =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth);
    image.onerror = () => resolve(0);
    image.src = source;
  });

export const sharpestCover = async (covers: string[]): Promise<{ cover: string; width: number }> => {
  const widths = await Promise.all(covers.map(widthOf));
  const width = Math.max(0, ...widths);
  return { cover: covers[widths.indexOf(width)] ?? "", width };
};

export const readTint = async (cover: string): Promise<Tint> => {
  if (!cover) return DEFAULT_TINT;
  try {
    const response = await fetch(cover);
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = new OffscreenCanvas(SAMPLE, SAMPLE);
    const context = canvas.getContext("2d")!;
    context.drawImage(bitmap, 0, 0, SAMPLE, SAMPLE);
    return dominantTint(context.getImageData(0, 0, SAMPLE, SAMPLE).data);
  } catch (error) {
    console.warn("Cover colours could not be read", error);
    return DEFAULT_TINT;
  }
};

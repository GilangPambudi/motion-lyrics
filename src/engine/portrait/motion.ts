import { Easing } from "remotion";
import { clamp01 } from "../timing";
import { TimedWord } from "../types";

export type Ease = (t: number) => number;

export type Move = [start: number, duration: number, to: number, ease?: Ease];

export const PUSH = Easing.bezier(0.5, 0, 0.6, 0.9);
export const SWING = Easing.bezier(0.4, 0, 0.2, 1);
export const REFRAME = Easing.bezier(0.4, 0, 0.3, 0.8);
export const WHIP_LAND = Easing.bezier(0.03, 0, 0.05, 0.97);
export const LIST_RISE = Easing.bezier(0.18, 0.05, 0, 0.95);
export const PULL_BACK = Easing.bezier(0.6, 0.18, 0.15, 0.95);
export const WHIP_ACROSS = Easing.bezier(0.88, 0.2, 0.35, 0.95);
export const DOLLY = Easing.bezier(0.18, 0, 0.32, 0.8);
export const TRUCK = Easing.bezier(0.38, 0.05, 0.35, 0.92);
export const SPIN_OUT = Easing.bezier(0.2, 0, 0.8, 0);
export const SPIN_IN = Easing.bezier(0, 0, 0, 0.9);
export const ZOOM_A = Easing.bezier(0, 0.4, 0.2, 0.9);
export const ZOOM_B = Easing.bezier(0.3, 0.4, 0, 1);
export const PRISM = Easing.bezier(0.3, 0.15, 0.25, 1);
export const GLIDE = Easing.bezier(0.3, 0.1, 0.3, 1);
export const FALL = Easing.bezier(0.5, 0, 0.3, 1);
export const ROLL = Easing.bezier(0.31, 0.08, 0.01, 0.95);
export const LONG_PAN = Easing.bezier(0.62, 0.03, 0.33, 0.97);

export const ramp = (
  frame: number,
  start: number,
  duration: number,
  ease?: Ease
): number => {
  const p = clamp01((frame - start) / duration);
  return ease ? ease(p) : p;
};

export const path = (frame: number, from: number, moves: Move[]): number => {
  let value = from;
  let previous = from;
  for (const [start, duration, to, ease = SWING] of moves) {
    value += (to - previous) * ramp(frame, start, duration, ease);
    previous = to;
  }
  return value;
};

const UI_WIDTHS: Array<[string, number]> = [
  [" ", 0.25],
  ["iIl'.,!", 0.29],
  ["tfrj", 0.38],
  ["mwMW", 0.87],
];

const DISPLAY_WIDTHS: Array<[string, number]> = [
  [" ", 0.16],
  ["I'.,!", 0.19],
  ["MW", 0.51],
];

export type WidthFace = "ui" | "display" | "mono" | "oneui" | "windows";

const MONO_WIDTH = 0.6;

const UI_FACE_SCALE: Record<"ui" | "oneui" | "windows", number> = {
  ui: 1,
  oneui: 1.05,
  windows: 1.03,
};

export const estimateWidth = (
  text: string,
  fontSize: number,
  face: WidthFace
): number => {
  if (face === "mono") {
    return text.length * MONO_WIDTH * fontSize;
  }
  const table = face === "display" ? DISPLAY_WIDTHS : UI_WIDTHS;
  const fallback = face === "display" ? 0.39 : 0.58;
  const scale = face === "display" ? 1 : UI_FACE_SCALE[face];
  let total = 0;
  for (const char of text) {
    total += table.find(([chars]) => chars.includes(char))?.[1] ?? fallback;
  }
  return total * fontSize * scale;
};

export const letterFrames = (
  text: string,
  start: number,
  end: number,
  wordStarts?: number[]
): number[] => {
  const letters = Array.from(text);
  if (!wordStarts) {
    const step = (end - start) / text.length;
    return letters.map((_, i) => start + i * step);
  }
  return text.split(" ").flatMap((word, w, words) => {
    const from = wordStarts[w] ?? end;
    const until = Math.max(from, wordStarts[w + 1] ?? end);
    const size = Array.from(word).length + (w < words.length - 1 ? 1 : 0);
    const step = Math.min(1.5, (until - from) / Math.max(1, size));
    return Array.from({ length: size }, (_, i) => from + i * step);
  });
};

export const splitLines = (words: TimedWord[]): TimedWord[][] => {
  const lines: TimedWord[][] = [];
  for (const word of words) {
    if (word.lineBreakBefore || lines.length === 0) {
      lines.push([]);
    }
    lines[lines.length - 1].push(word);
  }
  return lines;
};

export const joinWords = (words: TimedWord[]): string =>
  words.map((word) => word.text).join(" ");

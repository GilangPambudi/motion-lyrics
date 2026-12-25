import { load } from "js-yaml";

export type LyricWord = { text: string; start: number; end: number; joined?: boolean };
export type LyricLine = { text: string; start: number; end: number; words: LyricWord[] };
export type Timeline = { precision: "word" | "line"; lines: LyricLine[] };

type LyricsFile = {
  lines?: Array<{
    text?: unknown;
    start_ms?: number;
    end_ms?: number;
    words?: Array<{ text?: unknown; start_ms?: number; end_ms?: number }>;
  }>;
};

const LAST_LINE_SEC = 6;
const SYLLABLE_SEC = 0.38;

const weigh = (word: string) =>
  Math.max(1, word.toLowerCase().match(/[aeiouyàèìòùáéíóúâêîôûäëïöü]+/g)?.length ?? 1);

export const spreadWords = (text: string, start: number, end: number): LyricWord[] => {
  const words = text.split(/\s+/).filter(Boolean);
  const total = words.reduce((sum, word) => sum + weigh(word), 0);
  const syllable = Math.min(SYLLABLE_SEC, (end - start) / Math.max(1, total));
  let at = start;
  return words.map((word) => {
    const from = at;
    at += weigh(word) * syllable;
    return { text: word, start: from, end: at };
  });
};

export const parseLrc = (source: string): LyricLine[] => {
  const shift = Number(/^\[offset:\s*([+-]?\d+)\s*\]/im.exec(source)?.[1] ?? 0) / 1000;
  const stamped = source.split(/\r?\n/).flatMap((row) => {
    const stamps = [...row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    const text = row.replace(/\[[^\]]*\]|<\d+:[\d.]+>/g, "").trim();
    return stamps.map(([, minutes, seconds]) => ({
      text,
      start: Math.max(0, Number(minutes) * 60 + Number(seconds) - shift),
    }));
  });
  stamped.sort((a, b) => a.start - b.start);
  return stamped
    .map((line, i) => {
      const end = stamped[i + 1]?.start ?? line.start + LAST_LINE_SEC;
      return { ...line, end, words: spreadWords(line.text, line.start, end) };
    })
    .filter((line) => line.words.length > 0);
};

export const parseLyricsFile = (source: string): LyricLine[] => {
  const file = load(source) as LyricsFile | undefined;
  const rows = (file?.lines ?? []).filter((row) => typeof row.start_ms === "number");
  return rows
    .map((row, i) => {
      const start = row.start_ms! / 1000;
      const next = rows[i + 1]?.start_ms;
      const end = (row.end_ms ?? next ?? row.start_ms! + LAST_LINE_SEC * 1000) / 1000;
      const text = String(row.text ?? "").trim();
      const timed = (row.words ?? []).filter(
        (word) => typeof word.start_ms === "number" && String(word.text ?? "").trim()
      );
      const spaced = timed.some((word) => /\s$/.test(String(word.text)));
      const words = timed.length
        ? timed.map((word, j) => ({
            text: String(word.text).trim(),
            start: word.start_ms! / 1000,
            joined: spaced && j < timed.length - 1 && !/\s$/.test(String(word.text)),
            end: Math.max(
              word.start_ms! / 1000,
              word.end_ms !== undefined
                ? word.end_ms / 1000
                : timed[j + 1]
                  ? timed[j + 1].start_ms! / 1000
                  : end
            ),
          }))
        : spreadWords(text, start, end);
      return { text, start, end, words };
    })
    .filter((line) => line.words.length > 0);
};

export const lineAt = (lines: LyricLine[], time: number): number => {
  let low = 0;
  let high = lines.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (lines[middle].start <= time) low = middle + 1;
    else high = middle;
  }
  return low - 1;
};

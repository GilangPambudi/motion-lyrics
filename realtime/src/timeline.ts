import { load } from "js-yaml";

export type LyricWord = { text: string; start: number; end: number };
export type LyricLine = LyricWord[];
export type Lyrics = { precision: "word" | "line"; source: string; lines: LyricLine[] };

export type RawWord = { text?: unknown; start?: number; end?: number };
export type RawLine = { text?: unknown; start?: number; end?: number; words?: RawWord[] };

const LAST_LINE_SEC = 5;
const SYLLABLE_SEC = 0.38;
const SUNG_SHARE = 0.6;
const CJK = /[\u3040-\u30ff\u3400-\u9fff]/;

const weigh = (word: string) =>
  Math.max(1, word.toLowerCase().match(/[aiueoyàèìòùáéíóúâêîôûäëïöü]+/g)?.length ?? 1);

const syllablesIn = (text: string) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .reduce((sum, word) => sum + weigh(word), 0);

const syllablePace = (rows: RawLine[]): number => {
  const paces = rows
    .slice(0, -1)
    .map((row, i) => {
      const syllables = syllablesIn(String(row.text ?? ""));
      return syllables ? ((rows[i + 1].start! - row.start!) * SUNG_SHARE) / syllables : 0;
    })
    .filter((pace) => pace > 0)
    .sort((a, b) => a - b);
  const middle = paces[paces.length >> 1] ?? SYLLABLE_SEC;
  return Math.min(0.9, Math.max(0.15, middle));
};

export const spreadWords = (
  text: string,
  start: number,
  end: number,
  pace = SYLLABLE_SEC
): LyricLine => {
  const words = text.split(/\s+/).filter(Boolean);
  const total = syllablesIn(text);
  const syllable = Math.min(pace, (end - start) / Math.max(1, total));
  let at = start;
  return words.map((word) => {
    const from = at;
    at += weigh(word) * syllable;
    return { text: word, start: from, end: at };
  });
};

const joinPieces = (pieces: RawWord[], lineEnd: number): LyricLine => {
  const texts = pieces.map((piece) => String(piece.text ?? ""));
  const spaced = texts.some((text) => /^\s|\s$/.test(text));
  const words: LyricLine = [];
  let open = false;
  pieces.forEach((piece, i) => {
    const text = texts[i].trim();
    if (!text) {
      open = false;
      return;
    }
    const start = piece.start!;
    const end = Math.max(start, piece.end ?? pieces[i + 1]?.start ?? lineEnd);
    const hyphenated = /\p{L}-$/u.test(words[words.length - 1]?.text ?? "");
    if (hyphenated || (spaced && open && !/^\s/.test(texts[i]) && !CJK.test(text))) {
      const word = words[words.length - 1];
      word.text += text;
      word.end = end;
    } else {
      words.push({ text, start, end });
    }
    open = !/\s$/.test(texts[i]);
  });
  return words;
};

export const toLines = (rows: RawLine[]): LyricLine[] => {
  const timed = rows.filter((row) => Number.isFinite(row.start));
  const pace = syllablePace(timed);
  return timed
    .map((row, i) => {
      const next = timed[i + 1]?.start;
      const end =
        row.end !== undefined && row.end > row.start!
          ? row.end
          : (next ?? row.start! + LAST_LINE_SEC);
      const pieces = (row.words ?? []).filter((word) => Number.isFinite(word.start));
      return pieces.length
        ? joinPieces(pieces, end)
        : spreadWords(String(row.text ?? ""), row.start!, end, pace);
    })
    .filter((line) => line.length > 0);
};

const seconds = (ms: number | undefined) => (ms === undefined ? undefined : ms / 1000);

type MuxLine = { text?: string; start?: number; end?: number; words?: MuxLine[] };

export const fromMux = (lines: MuxLine[]): LyricLine[] => {
  const scale = (line: MuxLine): RawLine => ({
    text: line.text,
    start: seconds(line.start),
    end: seconds(line.end),
    words: line.words?.map(scale),
  });
  return toLines(lines.map(scale));
};

type FileLine = { text?: unknown; start_ms?: number; end_ms?: number; words?: FileLine[] };

export const fromLyricsFile = (source: string): LyricLine[] => {
  const file = load(source) as { lines?: FileLine[] } | undefined;
  const scale = (line: FileLine): RawLine => ({
    text: line.text,
    start: seconds(line.start_ms),
    end: seconds(line.end_ms),
    words: line.words?.map(scale),
  });
  return toLines((file?.lines ?? []).map(scale));
};

export const fromLrc = (source: string): LyricLine[] => {
  const rows = source.split(/\r?\n/).flatMap((row) => {
    const text = row.replace(/\[[^\]]*\]|<\d+:[\d.]+>/g, "").trim();
    return [...row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)].map(([, minutes, rest]) => ({
      text,
      start: Number(minutes) * 60 + Number(rest),
    }));
  });
  return toLines(rows.sort((a, b) => a.start - b.start));
};

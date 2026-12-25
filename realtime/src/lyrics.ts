import type { Song } from "./playback.ts";
import { fromLrc, fromLyricsFile, fromMux } from "./timeline.ts";
import type { Lyrics } from "./timeline.ts";

export type LyricRecord = {
  trackName: string;
  artistName: string;
  duration: number;
  hasWordSync?: boolean;
  syncedLyrics?: string | null;
  lyricsfile?: string | null;
};

type MuxAnswer = {
  meta?: { level?: string; source?: { name?: string } };
  lines?: Parameters<typeof fromMux>[0];
};

const DURATION_TOLERANCE_SEC = 3;
const ATTEMPTS = 3;
const TIMEOUT_MS = 12000;

export const cleanTitle = (title: string) =>
  title
    .replace(/\s*[([](feat|ft|with)\b[^)\]]*[)\]]/gi, "")
    .replace(/\s+-\s+.*\b(remaster(ed)?|version|versi|edit|mix|mono|stereo|from|dari)\b.*$/i, "")
    .trim() || title;

const plain = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

export const chooseRecord = (records: LyricRecord[], song: Song): LyricRecord | null => {
  const title = plain(cleanTitle(song.title));
  const artist = plain(song.artists[0] ?? "");
  const gap = (record: LyricRecord) => Math.abs(record.duration - song.durationSec);
  const matches = records.filter(
    (record) =>
      (record.syncedLyrics || record.hasWordSync) &&
      plain(cleanTitle(record.trackName)) === title &&
      plain(record.artistName).includes(artist) &&
      gap(record) <= DURATION_TOLERANCE_SEC
  );
  matches.sort(
    (a, b) => Number(b.hasWordSync ?? false) - Number(a.hasWordSync ?? false) || gap(a) - gap(b)
  );
  return matches[0] ?? null;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const request = async (url: string, params: Record<string, string>): Promise<unknown> => {
  let problem: unknown;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt > 0) await wait(700 * attempt);
    try {
      const response = await fetch(`${url}?${new URLSearchParams(params)}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.status === 404) return null;
      if (response.ok) return await response.json();
      problem = new Error(`${new URL(url).host} answered ${response.status}`);
    } catch (error) {
      problem = error;
    }
  }
  throw problem;
};

const fromLrcMux = async (song: Song): Promise<Lyrics | null> => {
  let answer: MuxAnswer | null = null;
  for (const title of new Set([song.title, cleanTitle(song.title)])) {
    answer = (await request("https://api.lrcmux.dev/get", {
      artist: song.artists[0],
      title,
      duration: String(Math.round(song.durationSec)),
      level: "word",
      format: "json",
    })) as MuxAnswer | null;
    if (answer?.lines?.length) break;
  }
  const lines = fromMux(answer?.lines ?? []);
  if (!lines.length) return null;
  return {
    precision: answer?.meta?.level === "word" ? "word" : "line",
    source: `LRCMux, ${answer?.meta?.source?.name ?? "?"}`,
    lines,
  };
};

const fromLrcLib = async (song: Song): Promise<Lyrics | null> => {
  const records = await request("https://lrclib.net/api/search", {
    artist_name: song.artists[0],
    track_name: cleanTitle(song.title),
  });
  const record = chooseRecord(Array.isArray(records) ? (records as LyricRecord[]) : [], song);
  if (record?.hasWordSync && record.lyricsfile) {
    const lines = fromLyricsFile(record.lyricsfile);
    if (lines.length) return { precision: "word", source: "LRCLIB", lines };
  }
  const lines = fromLrc(record?.syncedLyrics ?? "");
  return lines.length ? { precision: "line", source: "LRCLIB", lines } : null;
};

export const findLyrics = async (song: Song): Promise<Lyrics | null> => {
  const problems: unknown[] = [];
  const attempt = async (source: (song: Song) => Promise<Lyrics | null>) => {
    try {
      return await source(song);
    } catch (error) {
      problems.push(error);
      return null;
    }
  };
  const first = await attempt(fromLrcMux);
  if (first?.precision === "word") return first;
  const second = await attempt(fromLrcLib);
  if (second?.precision === "word") return second;
  const found = first ?? second;
  if (!found && problems.length) throw problems[0];
  return found;
};

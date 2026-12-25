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
  track?: { duration?: number; cover?: { big?: string } };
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

const credits = (record: LyricRecord, song: Song) => {
  const credited = plain(record.artistName + record.trackName);
  return song.artists.filter((artist) => credited.includes(plain(artist))).length;
};

export const creditsEveryone = (record: LyricRecord, song: Song) =>
  credits(record, song) === song.artists.length;

export const chooseRecord = (records: LyricRecord[], song: Song): LyricRecord | null => {
  const title = plain(cleanTitle(song.title));
  const gap = (record: LyricRecord) => Math.abs(record.duration - song.durationSec);
  const matches = records.filter(
    (record) =>
      (record.syncedLyrics || record.hasWordSync) &&
      plain(cleanTitle(record.trackName)) === title &&
      credits(record, song) > 0 &&
      gap(record) <= DURATION_TOLERANCE_SEC
  );
  matches.sort(
    (a, b) =>
      credits(b, song) - credits(a, song) ||
      Number(b.hasWordSync ?? false) - Number(a.hasWordSync ?? false) ||
      gap(a) - gap(b)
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

export type Found = Lyrics & { sameVersion: boolean };

const fromLrcMux = async (song: Song): Promise<Found | null> => {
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
    cover: answer?.track?.cover?.big,
    sameVersion:
      !answer?.track?.duration ||
      Math.abs(answer.track.duration - song.durationSec) <= DURATION_TOLERANCE_SEC,
  };
};

const fromLrcLib = async (song: Song): Promise<Found | null> => {
  const title = cleanTitle(song.title);
  const searches: Record<string, string>[] = [
    { artist_name: song.artists[0], track_name: title },
  ];
  if (song.artists.length > 1) searches.push({ q: [title, ...song.artists].join(" ") });
  const answers = await Promise.all(
    searches.map((params) => request("https://lrclib.net/api/search", params))
  );
  const records = answers.flatMap((answer) =>
    Array.isArray(answer) ? (answer as LyricRecord[]) : []
  );
  const record = chooseRecord(records, song);
  if (!record) return null;
  const sameVersion = song.artists.length > 1 && creditsEveryone(record, song);
  if (record.hasWordSync && record.lyricsfile) {
    const lines = fromLyricsFile(record.lyricsfile);
    if (lines.length) return { precision: "word", source: "LRCLIB", lines, sameVersion };
  }
  const lines = fromLrc(record.syncedLyrics ?? "");
  return lines.length ? { precision: "line", source: "LRCLIB", lines, sameVersion } : null;
};

export const pickLyrics = (mux: Found | null, lib: Found | null): Lyrics | null => {
  if (lib?.sameVersion) return lib;
  if (mux?.precision === "word" && mux.sameVersion) return mux;
  return lib ?? mux;
};

export const findLyrics = async (song: Song): Promise<Lyrics | null> => {
  const [mux, lib] = await Promise.allSettled([fromLrcMux(song), fromLrcLib(song)]);
  const found = pickLyrics(
    mux.status === "fulfilled" ? mux.value : null,
    lib.status === "fulfilled" ? lib.value : null
  );
  if (found) {
    return { ...found, cover: mux.status === "fulfilled" ? mux.value?.cover : undefined };
  }
  for (const answer of [mux, lib]) if (answer.status === "rejected") throw answer.reason;
  return null;
};

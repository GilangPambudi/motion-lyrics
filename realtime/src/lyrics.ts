import type { PlaybackState } from "./playback.ts";
import { parseLrc, parseLyricsFile } from "./timeline.ts";
import type { Timeline } from "./timeline.ts";

export type LyricRecord = {
  id: number;
  trackName: string;
  artistName: string;
  duration: number;
  hasWordSync?: boolean;
  syncedLyrics?: string | null;
  lyricsfile?: string | null;
};

export type SongQuery = Pick<PlaybackState, "title" | "artist" | "duration">;

const API = "https://lrclib.net/api/search";
const DURATION_TOLERANCE_SEC = 3;
const ATTEMPTS = 3;
const TIMEOUT_MS = 10000;

export const cleanTitle = (title: string) =>
  title
    .replace(
      /\s*[([][^)\]]*\b(official|video|audio|lyrics?|lirik|visuali[sz]er|remaster(ed)?|feat\.?|ft\.?|mv|hd|4k)\b[^)\]]*[)\]]/gi,
      ""
    )
    .replace(/\s+-\s+(\d{4}\s+)?remaster(ed)?(\s+\d{4})?$/i, "")
    .trim() || title;

export const firstArtist = (artist: string) =>
  artist.split(/\s*(?:,|•|&|\bfeat\.?\s|\bft\.?\s|\sdan\s|\sand\s|\sx\s)\s*/i)[0].trim() || artist;

const plain = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

export const chooseRecord = (records: LyricRecord[], song: SongQuery): LyricRecord | null => {
  const title = plain(cleanTitle(song.title));
  const artist = plain(firstArtist(song.artist));
  const gap = (record: LyricRecord) => Math.abs(record.duration - song.duration);
  const matches = records.filter(
    (record) =>
      (record.syncedLyrics || record.hasWordSync) &&
      plain(cleanTitle(record.trackName)) === title &&
      (plain(record.artistName).includes(artist) ||
        artist.includes(plain(firstArtist(record.artistName)))) &&
      gap(record) <= DURATION_TOLERANCE_SEC
  );
  matches.sort(
    (a, b) => Number(b.hasWordSync ?? false) - Number(a.hasWordSync ?? false) || gap(a) - gap(b)
  );
  return matches[0] ?? null;
};

export const toTimeline = (record: LyricRecord): Timeline | null => {
  if (record.hasWordSync && record.lyricsfile) {
    try {
      const lines = parseLyricsFile(record.lyricsfile);
      if (lines.length) return { precision: "word", lines };
    } catch (error) {
      console.warn("Lyrics file could not be read, using line times", error);
    }
  }
  const lines = parseLrc(record.syncedLyrics ?? "");
  return lines.length ? { precision: "line", lines } : null;
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const search = async (params: Record<string, string>): Promise<LyricRecord[]> => {
  let problem: unknown;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt > 0) await wait(800 * attempt);
    try {
      const response = await fetch(`${API}?${new URLSearchParams(params)}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      const body: unknown = await response.json();
      if (response.ok && Array.isArray(body)) return body as LyricRecord[];
      problem = new Error(`LRCLIB answered ${response.status}`);
    } catch (error) {
      problem = error;
    }
  }
  throw problem;
};

export const findLyrics = async (song: SongQuery): Promise<Timeline | null> => {
  const track_name = cleanTitle(song.title);
  const artist_name = firstArtist(song.artist);
  const exact = chooseRecord(await search({ track_name, artist_name }), song);
  const record =
    exact ?? chooseRecord(await search({ q: `${artist_name} ${track_name}` }), song);
  return record && toTimeline(record);
};

export type PlaybackSource = "youtube-music" | "spotify";

export type PlaybackState = {
  source: PlaybackSource;
  trackId: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  duration: number;
  position: number;
  playing: boolean;
  rate: number;
  ad: boolean;
  sentAt: number;
};

export type PlaybackMessage = {
  channel: "motion-lyrics-realtime";
  state: PlaybackState;
};

export const CHANNEL = "motion-lyrics-realtime";
const REPORT_EVERY_MS = 250;

export const isPlaybackMessage = (value: unknown): value is PlaybackMessage =>
  typeof value === "object" &&
  value !== null &&
  (value as PlaybackMessage).channel === CHANNEL &&
  typeof (value as PlaybackMessage).state?.position === "number";

export const readClock = (text: string | null | undefined): number | null => {
  const match = /^-?(?:(\d+):)?(\d+):(\d{2})$/.exec(text?.trim() ?? "");
  if (!match) return null;
  return Number(match[1] ?? 0) * 3600 + Number(match[2]) * 60 + Number(match[3]);
};

export const largestArtwork = (metadata: MediaMetadata | null): string =>
  metadata?.artwork.at(-1)?.src ?? "";

export const startReporting = (read: () => PlaybackState | null) => {
  const report = () => {
    const state = read();
    if (state) {
      const message: PlaybackMessage = { channel: CHANNEL, state };
      window.postMessage(message, location.origin);
    }
  };
  for (const event of ["play", "playing", "pause", "seeked", "waiting", "ratechange"]) {
    document.addEventListener(event, report, true);
  }
  setInterval(report, REPORT_EVERY_MS);
};

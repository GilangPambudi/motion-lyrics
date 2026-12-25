export type Song = {
  title: string;
  artists: string[];
  cover: string;
  durationSec: number;
};

export type PlaybackState = {
  song: Song;
  key: string;
  positionSec: number;
  exact: boolean;
  measuredAt: number;
  playing: boolean;
};

export const PORT_NAME = "motion-lyrics-stage";
export const PING = "motion-lyrics-ping";

export const readClock = (text: string | null | undefined): number | null => {
  const match = /^(?:(\d+):)?(\d+):(\d{2})$/.exec(text?.trim() ?? "");
  if (!match) return null;
  return Number(match[1] ?? 0) * 3600 + Number(match[2]) * 60 + Number(match[3]);
};

export const largeCover = (source: string): string =>
  source.replace(/(ab67616d)(?:00004851|00001e02)/, "$10000b273");

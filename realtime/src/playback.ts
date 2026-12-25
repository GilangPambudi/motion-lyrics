export type Song = {
  title: string;
  artists: string[];
  covers: string[];
  durationSec: number;
};

export type PlaybackState = {
  song: Song;
  key: string;
  positionSec: number;
  measuredAt: number;
  playing: boolean;
};

export const PORT_NAME = "motion-lyrics-stage";
export const PING = "motion-lyrics-ping";
export const SHOW_OVERLAY = "motion-lyrics-overlay";
export const HIDE_OVERLAY = "motion-lyrics-close";

export const readClock = (text: string | null | undefined): number | null => {
  const match = /^(?:(\d+):)?(\d+):(\d{2})$/.exec(text?.trim() ?? "");
  if (!match) return null;
  return Number(match[1] ?? 0) * 3600 + Number(match[2]) * 60 + Number(match[3]);
};

const IMAGE_ID = /([0-9a-f]{8})[0-9a-f]{8}([0-9a-f]{24})/;

export const imageId = (source: string): string => IMAGE_ID.exec(source)?.[2] ?? "";

export const largeCovers = (source: string): string[] => {
  const [, kind, id] = IMAGE_ID.exec(source) ?? [];
  if (!id) return [];
  const kinds = new Set([kind, "ab67616d"]);
  return [...kinds].map((name) => `https://i.scdn.co/image/${name}0000b273${id}`);
};

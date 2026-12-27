import { applyTiming, Timing } from "../src/engine/wordTiming";
import { LyricProjectConfig } from "../src/engine/types";

type Context<T> = { keys(): string[]; (key: string): T };

declare global {
  interface ImportMeta {
    webpackContext(
      directory: string,
      options: { recursive: boolean; regExp: RegExp },
    ): Context<unknown>;
  }
}

const songs = import.meta.webpackContext("./", {
  recursive: true,
  regExp: /^\.\/[^/]+\/data\.ts$/,
}) as Context<Record<string, LyricProjectConfig>>;

const timings = import.meta.webpackContext("./", {
  recursive: true,
  regExp: /^\.\/[^/]+\/timing\.json$/,
}) as Context<Timing>;

export const SONG_PROJECTS: LyricProjectConfig[] = songs.keys().flatMap((key) => {
  const timingKey = key.replace("data.ts", "timing.json");
  const timing = timings.keys().includes(timingKey)
    ? timings(timingKey)
    : undefined;
  return Object.values(songs(key)).map((project) => applyTiming(project, timing));
});

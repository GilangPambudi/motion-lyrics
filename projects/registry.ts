import { LyricProjectConfig } from "../src/engine/types";

declare global {
  interface ImportMeta {
    webpackContext(
      directory: string,
      options: { recursive: boolean; regExp: RegExp },
    ): { keys(): string[]; (key: string): Record<string, LyricProjectConfig> };
  }
}

const songs = import.meta.webpackContext("./", {
  recursive: true,
  regExp: /^\.\/[^/]+\/data\.ts$/,
});

export const SONG_PROJECTS: LyricProjectConfig[] = songs
  .keys()
  .flatMap((key) => Object.values(songs(key)));

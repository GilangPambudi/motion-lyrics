import { LyricProjectConfig } from "../src/engine/types";
import { astagaBercandaPortrait } from "./astaga-bercanda/data";
import { astagaBercandaVioPortrait } from "./astaga-bercanda-vio/data";
import { loveMeNotLandscape, loveMeNotPortrait } from "./love-me-not/data";
import { negoroAnginPortrait } from "./negoro-angin/data";
import { risalahHatiPortrait } from "./risalah-hati/data";

export const SONG_PROJECTS: LyricProjectConfig[] = [
  loveMeNotPortrait,
  loveMeNotLandscape,
  risalahHatiPortrait,
  negoroAnginPortrait,
  astagaBercandaPortrait,
  astagaBercandaVioPortrait,
];

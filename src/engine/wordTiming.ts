import { LyricProjectConfig, SceneWindow } from "./types";

export type Timing = Record<string, number>;
export type SceneName = keyof LyricProjectConfig["scenes"];
export type TimedItem = {
  path: string;
  scene: SceneName;
  text: string;
  time: number;
  role: "word" | "typing" | "typingEnd" | "whole";
};

export const SCENE_ORDER: SceneName[] = [
  "notes",
  "google",
  "imessage",
  "musicPlayer",
  "notebook",
  "youtube",
  "finale",
];

const MIN_GAP = 0.04;
const round = (seconds: number) => Math.round(seconds * 100) / 100;

export const timedItems = ({ scenes }: LyricProjectConfig): TimedItem[] => {
  const items: TimedItem[] = [];
  const add = (
    scene: SceneName,
    path: string,
    text: string,
    time: number,
    role: TimedItem["role"] = "word"
  ) => items.push({ path: `${scene}.${path}`, scene, text, time, role });
  const addWords = (
    scene: SceneName,
    path: string,
    words: { text: string; startSec: number }[] = []
  ) =>
    words.forEach((word, i) =>
      add(scene, `${path}.${i}.startSec`, word.text, word.startSec)
    );

  addWords("notes", "words", scenes.notes.words);
  const { google, youtube, finale } = scenes;
  add("google", "typingStartSec", google.queryText, google.typingStartSec, "typing");
  add("google", "typingEndSec", google.queryText, google.typingEndSec, "typingEnd");
  add(
    "google",
    "notification.appearSec",
    google.notification.message,
    google.notification.appearSec,
    "whole"
  );
  scenes.imessage.bubbles.forEach((bubble, i) => {
    const words = bubble.text.split(" ");
    if (bubble.wordStartsSec?.length) {
      bubble.wordStartsSec.forEach((time, j) =>
        add("imessage", `bubbles.${i}.wordStartsSec.${j}`, words[j] ?? "", time)
      );
    } else {
      add("imessage", `bubbles.${i}.appearSec`, bubble.text, bubble.appearSec, "whole");
    }
  });
  addWords("musicPlayer", "activeWords", scenes.musicPlayer.activeWords);
  scenes.notebook.phrases.forEach((phrase, i) =>
    phrase.words?.length
      ? addWords("notebook", `phrases.${i}.words`, phrase.words)
      : add("notebook", `phrases.${i}.startSec`, phrase.lines.join(" "), phrase.startSec, "whole")
  );
  add("youtube", "typingStartSec", youtube.searchQuery, youtube.typingStartSec, "typing");
  add("youtube", "typingEndSec", youtube.searchQuery, youtube.typingEndSec, "typingEnd");
  youtube.subtitles.forEach((line, i) =>
    add("youtube", `subtitles.${i}.startSec`, line.text, line.startSec, "whole")
  );
  addWords("finale", "openerWords", finale.openerWords);
  addWords("finale", "flipLineWords", finale.flipLineWords);
  finale.closingGroups.forEach((group, i) =>
    addWords("finale", `closingGroups.${i}.words`, group.words)
  );
  return items;
};

export const moveItem = (
  items: TimedItem[],
  index: number,
  time: number,
  durationSec: number
): TimedItem[] => {
  const moved = items.map((item) => ({ ...item }));
  moved[index].time = round(Math.min(Math.max(0, time), durationSec));
  for (let i = index + 1; i < moved.length; i++) {
    if (moved[i].time >= moved[i - 1].time + MIN_GAP) break;
    moved[i].time = round(moved[i - 1].time + MIN_GAP);
  }
  for (let i = index - 1; i >= 0; i--) {
    if (moved[i].time <= moved[i + 1].time - MIN_GAP) break;
    moved[i].time = round(Math.max(0, moved[i + 1].time - MIN_GAP));
  }
  return moved;
};

type Branch = Record<string, unknown>;

const writeAt = (root: object, path: string, value: number) => {
  const keys = path.split(".");
  const last = keys.pop()!;
  const parent = keys.reduce<unknown>(
    (branch, key) => (branch as Branch | undefined)?.[key],
    root
  ) as Branch | undefined;
  if (typeof parent?.[last] === "number") {
    parent[last] = value;
  }
};

export const applyTiming = (
  project: LyricProjectConfig,
  timing: Timing | undefined
): LyricProjectConfig => {
  if (!timing || !Object.keys(timing).length) {
    return project;
  }
  const before = timedItems(project);
  const shiftOf = (item: TimedItem | undefined) =>
    item && item.path in timing ? timing[item.path] - item.time : 0;
  const firstOf = (prefix: string) =>
    before.find(({ path }) => path.startsWith(prefix));

  const scenes = structuredClone(project.scenes);
  for (const [path, value] of Object.entries(timing)) {
    writeAt(scenes, path, value);
  }

  scenes.imessage.bubbles.forEach((bubble, i) => {
    if (bubble.wordStartsSec?.length) {
      bubble.appearSec += shiftOf(firstOf(`imessage.bubbles.${i}.`));
    }
  });
  scenes.notebook.phrases.forEach((phrase, i, phrases) => {
    if (phrase.words?.length) {
      phrase.startSec += shiftOf(firstOf(`notebook.phrases.${i}.`));
    }
    if (phrase.foldSec !== undefined && i < phrases.length - 1) {
      phrase.foldSec += shiftOf(firstOf(`notebook.phrases.${i + 1}.`));
    }
  });
  scenes.youtube.zoomOutStartSec += shiftOf(firstOf("youtube.subtitles."));
  scenes.finale.flipStartSec += shiftOf(firstOf("finale.closingGroups."));
  if (scenes.finale.closingPulse) {
    scenes.finale.closingPulse.startSec += shiftOf(before[before.length - 1]);
  }

  SCENE_ORDER.forEach((name, i) => {
    const shift = i ? shiftOf(firstOf(`${name}.`)) : 0;
    if (shift) {
      const previous: SceneWindow = scenes[SCENE_ORDER[i - 1]];
      (scenes[name] as SceneWindow).startSec += shift;
      previous.endSec += shift;
      if (previous.transitionOutSec !== undefined) {
        previous.transitionOutSec += shift;
      }
    }
  });
  return { ...project, scenes };
};

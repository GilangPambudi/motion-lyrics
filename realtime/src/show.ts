import type {
  ChatBubbleItem,
  GoogleSearchSceneConfig,
  IMessageSceneConfig,
  KineticFinaleSceneConfig,
  MusicPlayerSceneConfig,
  NotebookPaperSceneConfig,
  NotesSceneConfig,
  TimedWord,
  YouTubeSceneConfig,
} from "../../src/engine/types.ts";
import type { Song } from "./playback.ts";
import type { LyricLine, LyricWord } from "./timeline.ts";

export const SCENES = [
  "notes",
  "google",
  "chat",
  "music",
  "paper",
  "youtube",
  "finale",
] as const;
export type SceneId = (typeof SCENES)[number];

export type Scene =
  | { id: "notes"; start: number; config: NotesSceneConfig }
  | { id: "google"; start: number; config: GoogleSearchSceneConfig }
  | { id: "chat"; start: number; config: IMessageSceneConfig }
  | { id: "music"; start: number; config: MusicPlayerSceneConfig }
  | { id: "paper"; start: number; config: NotebookPaperSceneConfig }
  | { id: "youtube"; start: number; config: YouTubeSceneConfig }
  | { id: "finale"; start: number; config: KineticFinaleSceneConfig };

export type Run = {
  start: number;
  end: number;
  fade: number;
  tail: number;
  scenes: Scene[];
};

type Take = { id: SceneId; lines: LyricLine[]; index: number };

const GAP_SEC = 6;
const MIN_SCENE_SEC = 2.4;
const MAX_WORD_SEC = 2.5;
const LONG_LINE = { words: 9, chars: 44 };

const LIMITS: Record<SceneId, { words: number; chars: number }> = {
  notes: { words: 1, chars: 64 },
  google: { words: 2, chars: 72 },
  chat: { words: 1, chars: 90 },
  music: { words: 1, chars: 70 },
  paper: { words: 3, chars: 60 },
  youtube: { words: 2, chars: 76 },
  finale: { words: 2, chars: 60 },
};

const textOf = (words: { text: string }[]) => words.map((word) => word.text).join(" ");
const charsOf = (lines: LyricLine[]) => lines.reduce((sum, line) => sum + textOf(line).length, 0);
const last = <T>(items: T[]): T => items[items.length - 1];
const capital = (text: string) =>
  text.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase());

const splitBest = (words: LyricWord[], fits: (left: string, right: string) => boolean = () => true) => {
  let best = 0;
  let score = Infinity;
  for (let i = 1; i < words.length; i++) {
    const left = textOf(words.slice(0, i));
    const right = textOf(words.slice(i));
    const next = Math.abs(left.length - right.length) + (fits(left, right) ? 0 : 1000);
    if (next < score) {
      best = i;
      score = next;
    }
  }
  return best;
};

const rowsOf = <T extends { text: string }>(words: T[], limit: number): T[][] => {
  const rows: T[][] = [];
  for (const word of words) {
    const row = rows[rows.length - 1];
    if (row && textOf([...row, word]).length <= limit) row.push(word);
    else rows.push([word]);
  }
  return rows;
};

const balance = (words: LyricWord[], count: number): LyricWord[][] => {
  if (count <= 1 || words.length <= 1) return [words];
  const goal = textOf(words).length / count;
  let cut = 1;
  while (
    cut < words.length - count + 1 &&
    Math.abs(textOf(words.slice(0, cut + 1)).length - goal) <
      Math.abs(textOf(words.slice(0, cut)).length - goal)
  ) {
    cut++;
  }
  return [words.slice(0, cut), ...balance(words.slice(cut), count - 1)];
};

export const prepare = (lines: LyricLine[]): LyricLine[] =>
  lines
    .map((line) =>
      line.map((word) => ({ ...word, end: Math.min(word.end, word.start + MAX_WORD_SEC) }))
    )
    .flatMap((line) => {
      if (line.length <= LONG_LINE.words || textOf(line).length <= LONG_LINE.chars) return [line];
      const cut = splitBest(line);
      return [line.slice(0, cut), line.slice(cut)];
    });

const groupByGap = (lines: LyricLine[]): LyricLine[][] => {
  const groups: LyricLine[][] = [];
  for (const line of lines) {
    const group = groups[groups.length - 1];
    if (group && line[0].start - last(last(group)).end < GAP_SEC) group.push(line);
    else groups.push([line]);
  }
  return groups;
};

const allot = (lines: LyricLine[]): Take[][][] => {
  let turn = 0;
  let index = 0;
  return groupByGap(lines).map((group) => {
    const runs: Take[][] = [];
    let run: Take[] = [];
    let at = 0;
    if (SCENES[turn] === "google") turn = 0;
    while (at < group.length) {
      let id = SCENES[turn];
      const { words, chars } = LIMITS[id];
      const lines = [group[at]];
      const wordCount = () => lines.reduce((sum, line) => sum + line.length, 0);
      const until = () =>
        group[at + lines.length]?.[0].start ?? last(last(lines)).end + 1;
      while (
        (until() - lines[0][0].start < MIN_SCENE_SEC || wordCount() < words) &&
        group[at + lines.length] &&
        charsOf([...lines, group[at + lines.length]]) <= chars
      ) {
        lines.push(group[at + lines.length]);
      }
      if (wordCount() < words) {
        const later = SCENES.findIndex((scene, i) => i > turn && LIMITS[scene].words <= wordCount());
        if (later < 0) {
          if (run.length) runs.push(run);
          run = [];
          turn = 0;
        } else {
          turn = later;
        }
        id = SCENES[turn];
      }
      run.push({ id, lines, index });
      index += lines.length;
      at += lines.length;
      turn = (turn + 1) % SCENES.length;
      if (turn === 0) {
        runs.push(run);
        run = [];
      }
    }
    if (run.length) runs.push(run);
    return runs;
  });
};

const pad = (value: number) => String(value).padStart(2, "0");
const minutes = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${pad(Math.floor(seconds % 60))}`;

export const planShow = (
  source: LyricLine[],
  song: Song,
  accent: string,
  today = new Date()
): Run[] => {
  const lines = prepare(source);
  const groups = allot(lines);
  const clock = `${pad(today.getHours())}:${pad(today.getMinutes())}`;
  const status = {
    statusTime: clock,
    statusDate: `${pad(today.getDate())}/${pad(today.getMonth() + 1)}/${today.getFullYear()}`,
    batteryPercent: 72,
  };
  const artist = song.artists[0] ?? "";

  const build = (take: Take, begin: number, offset: number, end: number): Scene => {
    const at = (second: number) => second - offset;
    const words = take.lines.flat();
    const timed = (items: LyricWord[], row = 0, upper = false): TimedWord[] =>
      items.map((word, i) => ({
        text: upper ? word.text.toLocaleUpperCase() : word.text,
        startSec: at(word.start),
        endSec: at(word.end),
        lineBreakBefore: row > 0 && i === 0,
      }));
    const stacked = (items: LyricWord[], limit: number, upper = false) =>
      rowsOf(items, limit).flatMap((row, i) => timed(row, i, upper));
    const starts = (items: LyricWord[]) => items.map((word) => at(word.start));
    const window = { startSec: at(begin), endSec: at(end) };
    const halves = (fits?: (left: string, right: string) => boolean) => {
      const cut = splitBest(words, fits);
      return [words.slice(0, cut), words.slice(cut)];
    };

    switch (take.id) {
      case "notes":
        return {
          id: "notes",
          start: window.startSec,
          config: { ...window, ...status, words: stacked(words, 18) },
        };
      case "google": {
        const [query, message] = halves((left, right) => left.length <= 46 && right.length <= 38);
        const appearSec = at(message[0].start);
        return {
          id: "google",
          start: window.startSec,
          config: {
            ...window,
            ...status,
            domain: "google.com",
            queryText: textOf(query),
            typingStartSec: at(query[0].start),
            typingEndSec: Math.max(
              at(query[0].start) + 0.2,
              Math.min(at(last(query).end), appearSec - 0.05)
            ),
            wordStartsSec: starts(query),
            notification: {
              sender: "???",
              message: capital(textOf(message)),
              timeLabel: "now",
              appearSec,
            },
          },
        };
      }
      case "chat":
        return {
          id: "chat",
          start: window.startSec,
          config: {
            ...window,
            timestampLabel: `Today ${clock.replace(":", ".")}`,
            inputPlaceholder: "Type a message",
            bubbles: take.lines.flatMap((line) =>
              rowsOf(line, 28).map((row): ChatBubbleItem => ({
                text: textOf(row),
                appearSec: at(row[0].start),
                wordStartsSec: starts(row),
              }))
            ),
          },
        };
      case "music": {
        const capitalised = take.lines.flatMap((line) =>
          rowsOf(line, 24).map((row) => [
            { ...row[0], text: capital(row[0].text) },
            ...row.slice(1),
          ])
        );
        const upcoming = lines
          .slice(take.index + take.lines.length, take.index + take.lines.length + 6)
          .map((line) => capital(textOf(line)));
        const previous = lines[take.index - 1];
        const pastLine = previous ? capital(textOf(previous)).replace(/, /g, " ") : "";
        return {
          id: "music",
          start: window.startSec,
          config: {
            ...window,
            title: song.title,
            artist: song.artists.join(", "),
            albumLabelMain: song.title,
            albumAccentColor: accent,
            albumCoverSrc: song.cover || undefined,
            pastLine,
            activeWords: capitalised.flatMap((row, i) => timed(row, i)),
            upcomingLines: [...new Set(upcoming)].filter((text) => text !== pastLine).slice(0, 3),
          },
        };
      }
      case "paper": {
        const groups = balance(words, Math.min(4, words.length));
        return {
          id: "paper",
          start: window.startSec,
          config: {
            ...window,
            accentColor: accent,
            phrases: groups.map((group, i) => ({
              lines: [textOf(group)],
              startSec: at(group[0].start),
              words: i < 2 ? stacked(group, 12, true) : timed(group, i - 2, true),
            })),
          },
        };
      }
      case "youtube": {
        const [query, sung] = halves((left, right) => left.length <= 50 && right.length <= 72);
        const rows = rowsOf(sung, Math.max(24, Math.ceil(textOf(sung).length / 2) + 4));
        const from = at(sung[0].start);
        return {
          id: "youtube",
          start: window.startSec,
          config: {
            ...window,
            searchQuery: textOf(query),
            typingStartSec: at(query[0].start),
            typingEndSec: Math.max(
              at(query[0].start) + 0.2,
              Math.min(at(last(query).end), from - 0.05)
            ),
            wordStartsSec: starts(query),
            zoomOutStartSec: from - 0.1,
            videoTitle: `${artist} - ${song.title}`,
            channelName: artist,
            channelAvatarSrc: song.cover || undefined,
            viewsLabel: "Description",
            timestampDisplay: `${minutes(sung[0].start)} / ${minutes(song.durationSec)}`,
            subtitles: rows.map((row) => ({
              text: textOf(row),
              startSec: at(row[0].start),
              endSec: at(last(row).end),
              wordStartsSec: starts(row),
            })),
          },
        };
      }
      case "finale": {
        const [top, bottom] = halves();
        const from = at(bottom[0].start);
        return {
          id: "finale",
          start: window.startSec,
          config: {
            ...window,
            openerWords: top.length > 1 ? timed(top.slice(0, 1), 0, true) : undefined,
            flipLineWords: timed(top.length > 1 ? top.slice(1) : top, 0, true),
            flipStartSec: Math.max(at(last(top).start) + 0.1, from - 0.45),
            closingGroups: [{ words: timed(bottom, 0, true) }],
            visualFadeOutStartSec: window.endSec - 0.3,
            visualFadeOutEndSec: window.endSec,
          },
        };
      }
    }
  };

  const firstWord = (run: Take[]) => run[0].lines[0][0].start;
  const lastWord = (run: Take[]) => last(last(last(run).lines));
  const shows: Run[] = [];
  groups.forEach((runs, g) => {
    runs.forEach((run, r) => {
      const joined = r > 0;
      const following = runs[r + 1];
      const after = following ?? groups[g + 1]?.[0];
      const start = joined
        ? last(shows).end
        : Math.max(0, firstWord(run) - 1);
      const end = following
        ? Math.min(
            firstWord(following) - 0.05,
            Math.max(lastWord(run).start + 0.35, firstWord(following) - 0.7)
          )
        : Math.min(lastWord(run).end + 1.2, after ? firstWord(after) - 1.2 : Infinity);
      const tail = end - start + 1.2;
      const begins = run.map((take, i) =>
        i === 0 && take.id === "notes" ? start : take.lines[0][0].start - 0.04
      );
      shows.push({
        start,
        end,
        fade: following ? 0.18 : 0.5,
        tail,
        scenes: run.map((take, i) =>
          build(take, begins[i], start, begins[i + 1] ?? start + tail)
        ),
      });
    });
  });
  return shows;
};

export const runAt = (runs: Run[], time: number): Run | null =>
  runs.find((run) => time >= run.start && time < run.end) ?? null;

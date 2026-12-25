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
import { localTime, makePace } from "./pace.ts";
import type { Pace, Zone } from "./pace.ts";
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

type Timed<Id extends SceneId, Config> = {
  id: Id;
  enter: number;
  leave: number;
  settled: number;
  pace: Pace;
  config: Config;
};

export type Scene =
  | Timed<"notes", NotesSceneConfig>
  | Timed<"google", GoogleSearchSceneConfig>
  | Timed<"chat", IMessageSceneConfig>
  | Timed<"music", MusicPlayerSceneConfig>
  | Timed<"paper", NotebookPaperSceneConfig>
  | Timed<"youtube", YouTubeSceneConfig>
  | Timed<"finale", KineticFinaleSceneConfig>;

export type Run = { start: number; end: number; fade: number; scenes: Scene[] };

type Take = { id: SceneId; lines: LyricLine[]; index: number };

const GAP_SEC = 12;
const MIN_SCENE_SEC = 2.6;
const MAX_WORD_SEC = 2.5;
const LONG_LINE = { words: 9, chars: 44 };

export type ShownSong = Song & { cover: string };

const FRAME = 1 / 30;
const EARLY = 0.06;
const WHOLE_LEAD = 0.2;
const HOLD = 0.2;
const MIN_ENTRY = 0.12;
const WHIP_FRAMES = 21;

const LEADS = {
  notes: 0.6,
  query: 1.1,
  toast: 0.65,
  chat: 0.45,
  music: 0.85,
  paper: 0.6,
  closing: 0.45,
  youtube: 1.3,
  subtitle: 0.9,
  finale: 0.6,
  flip: 0.5,
};

const WHOLE_LINES: Record<SceneId, number> = {
  notes: 1,
  google: 2,
  chat: 2,
  music: 1,
  paper: Infinity,
  youtube: 2,
  finale: 2,
};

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
      line.map((word) =>
        word.whole ? word : { ...word, end: Math.min(word.end, word.start + MAX_WORD_SEC) }
      )
    )
    .flatMap((line) => {
      if (line[0].whole || line.length <= LONG_LINE.words || textOf(line).length <= LONG_LINE.chars) return [line];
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
      const whole = group.slice(at).findIndex((line) => !line[0].whole);
      const wholeCount = whole < 0 ? group.length - at : whole;
      if (wholeCount > 0) {
        const fitting = SCENES.findIndex((id, i) => i >= turn && WHOLE_LINES[id] <= wholeCount);
        if (fitting < 0) {
          if (run.length) runs.push(run);
          run = [];
          turn = 0;
          continue;
        }
        if (SCENES[fitting] === "google" && !run.length) {
          turn = 0;
          continue;
        }
        const lines = group.slice(at, at + WHOLE_LINES[SCENES[fitting]]);
        run.push({ id: SCENES[fitting], lines, index });
        index += lines.length;
        at += lines.length;
        turn = (fitting + 1) % SCENES.length;
        if (turn === 0) {
          runs.push(run);
          run = [];
        }
        continue;
      }
      let id = SCENES[turn];
      const { words, chars } = LIMITS[id];
      const lines = [group[at]];
      const wordCount = () => lines.reduce((sum, line) => sum + line.length, 0);
      const until = () =>
        group[at + lines.length]?.[0].start ?? last(last(lines)).end + 1;
      while (
        (until() - lines[0][0].start < MIN_SCENE_SEC || wordCount() < words) &&
        group[at + lines.length] &&
        !group[at + lines.length][0].whole &&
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

type Cue = LyricWord & { cue: number };

const letterLead = (word: LyricWord, frames: number) =>
  Math.min(0.36, (Array.from(word.text).length * frames + 2) * FRAME + EARLY);

const fadeLead = (gapFrames: number, least: number, most: number) =>
  (0.6 * Math.min(most, Math.max(least, gapFrames)) - 3) * FRAME + EARLY;

const wordLead = (id: SceneId, word: LyricWord, next: LyricWord | undefined) => {
  const gap = next ? (next.start - word.start) / FRAME : 16;
  switch (id) {
    case "notes":
      return fadeLead(13, 13, 13);
    case "paper":
      return fadeLead(gap + 1, 6, 13);
    case "finale":
      return fadeLead(gap + 2, 7, 16);
    case "chat":
      return letterLead(word, 1.2);
    case "google":
    case "youtube":
      return letterLead(word, 1.5);
    case "music":
      return 0;
  }
};

const cueLines = (id: SceneId, lines: LyricLine[], after: number): Cue[][] => {
  const words = lines.flat();
  if (words[0].whole) {
    return lines.map((line) => line.map((word) => ({ ...word, cue: word.start - WHOLE_LEAD })));
  }
  let previous = Number.isFinite(after) ? after + 0.6 * (words[0].start - after) : after;
  let place = 0;
  return lines.map((line) =>
    line.map((word) => {
      const lead = wordLead(id, word, words[++place]);
      const cue = Math.min(word.start, Math.max(previous + FRAME, word.start - lead));
      previous = cue;
      return { ...word, cue };
    })
  );
};

type Draft = { id: SceneId; index: number; lines: Cue[][]; parts: Cue[][] };

const partsOf = (id: SceneId, lines: Cue[][]): Cue[][] => {
  const words = lines.flat();
  if (words[0].whole && lines.length > 1 && id !== "chat") return lines;
  const cutBy = (fits?: (left: string, right: string) => boolean) => {
    const cut = splitBest(words, fits) as number;
    return [words.slice(0, cut), words.slice(cut)];
  };
  switch (id) {
    case "google":
      return cutBy((left, right) => left.length <= 46 && right.length <= 38);
    case "youtube":
      return cutBy((left, right) => left.length <= 50 && right.length <= 72);
    case "finale":
      return cutBy();
    case "paper":
      return balance(words, Math.min(4, words.length)) as Cue[][];
    default:
      return [words];
  }
};

const zonesOf = ({ id, parts }: Draft): Zone[] => {
  const zone = (words: Cue[], lead: number): Zone => ({
    first: words[0].cue,
    last: last(words).start,
    lead,
  });
  switch (id) {
    case "google":
      return [zone(parts[0], LEADS.query), zone(parts[1], LEADS.toast)];
    case "youtube":
      return [zone(parts[0], LEADS.youtube), zone(parts[1], LEADS.subtitle)];
    case "finale":
      return [zone(parts[0], LEADS.finale), zone(parts[1], LEADS.flip)];
    case "paper":
      return [
        zone(parts.slice(0, 2).flat(), LEADS.paper),
        zone(parts.slice(2).flat(), LEADS.closing),
      ];
    default:
      return [zone(parts[0], LEADS[id])];
  }
};

export const planShow = (
  source: LyricLine[],
  song: ShownSong,
  accent: string,
  today = new Date()
): Run[] => {
  const lines = prepare(source);
  const clock = `${pad(today.getHours())}:${pad(today.getMinutes())}`;
  const status = {
    statusTime: clock,
    statusDate: `${pad(today.getDate())}/${pad(today.getMonth() + 1)}/${today.getFullYear()}`,
    batteryPercent: 72,
  };
  const artist = song.artists[0] ?? "";

  const build = (
    { id, index, lines: cued, parts }: Draft,
    pace: Pace,
    enter: number,
    leave: number,
    fade: number
  ): Scene => {
    const at = (second: number) => localTime(pace, second);
    const words = cued.flat();
    const window = { startSec: at(enter), endSec: at(leave) };
    const scene = { enter, leave, settled: words[0].start, pace };
    const timed = (items: Cue[], row = 0, upper = false): TimedWord[] =>
      items.map((word, i) => ({
        text: upper ? word.text.toLocaleUpperCase() : word.text,
        startSec: at(word.cue),
        endSec: at(word.end),
        lineBreakBefore: row > 0 && i === 0,
      }));
    const stacked = (items: Cue[], limit: number, upper = false) =>
      rowsOf(items, limit).flatMap((row, i) => timed(row, i, upper));
    const starts = (items: Cue[]) => items.map((word) => at(word.cue));

    switch (id) {
      case "notes":
        return {
          ...scene,
          id,
          config: { ...window, ...status, words: stacked(words, 18) },
        };
      case "google": {
        const [query, message] = parts;
        const typingStartSec = at(query[0].cue) - 0.35;
        return {
          ...scene,
          id,
          config: {
            ...window,
            ...status,
            domain: "google.com",
            queryText: textOf(query),
            typingStartSec,
            typingEndSec: at(last(query).start) + 0.1,
            wordStartsSec: starts(query),
            notification: {
              sender: "???",
              message: capital(textOf(message)),
              timeLabel: "now",
              appearSec: at(message[0].cue) - 0.35,
              wordStartsSec: starts(message),
            },
          },
        };
      }
      case "chat":
        return {
          ...scene,
          id,
          config: {
            ...window,
            timestampLabel: `Today ${clock.replace(":", ".")}`,
            inputPlaceholder: "Type a message",
            bubbles: cued.flatMap((line) =>
              rowsOf(line, 28).map((row): ChatBubbleItem => ({
                text: textOf(row),
                appearSec: at(row[0].cue) - 0.1,
                wordStartsSec: starts(row),
              }))
            ),
          },
        };
      case "music": {
        const rows = cued.flatMap((line) =>
          rowsOf(line, 24).map((row) => [
            { ...row[0], text: capital(row[0].text) },
            ...row.slice(1),
          ])
        );
        const following = index + cued.length;
        const upcoming = lines
          .slice(following, following + 6)
          .map((line) => capital(textOf(line)));
        const previous = lines[index - 1];
        const pastLine = previous ? capital(textOf(previous)).replace(/, /g, " ") : "";
        return {
          ...scene,
          id,
          config: {
            ...window,
            startSec: window.startSec + WHIP_FRAMES * FRAME,
            title: song.title,
            artist: song.artists.join(", "),
            albumLabelMain: song.title,
            albumAccentColor: accent,
            albumCoverSrc: song.cover || undefined,
            pastLine,
            activeWords: rows.flatMap((row, i) => timed(row, i)),
            upcomingLines: [...new Set(upcoming)].filter((text) => text !== pastLine).slice(0, 3),
          },
        };
      }
      case "paper":
        return {
          ...scene,
          id,
          config: {
            ...window,
            transitionOutSec: window.endSec,
            accentColor: accent,
            phrases: parts.map((part, i) => ({
              lines: [textOf(part)],
              startSec: at(part[0].cue),
              words: i < 2 ? stacked(part, 12, true) : timed(part, i - 2, true),
            })),
          },
        };
      case "youtube": {
        const [query, sung] = parts;
        const rows = rowsOf(sung, Math.max(24, Math.ceil(textOf(sung).length / 2) + 4));
        return {
          ...scene,
          id,
          config: {
            ...window,
            searchQuery: textOf(query),
            typingStartSec: at(query[0].cue) - 0.1,
            typingEndSec: at(last(query).start) + 0.1,
            wordStartsSec: starts(query),
            zoomOutStartSec: at(sung[0].cue) - 0.6,
            videoTitle: `${artist} - ${song.title}`,
            channelName: artist,
            channelAvatarSrc: song.cover || undefined,
            viewsLabel: "Description",
            timestampDisplay: `${minutes(sung[0].start)} / ${minutes(song.durationSec)}`,
            subtitles: rows.map((row) => ({
              text: textOf(row),
              startSec: at(row[0].cue),
              endSec: at(last(row).end),
              wordStartsSec: starts(row),
            })),
          },
        };
      }
      case "finale": {
        const [top, bottom] = parts;
        return {
          ...scene,
          id,
          config: {
            ...window,
            openerWords: top.length > 1 ? timed(top.slice(0, 1), 0, true) : undefined,
            flipLineWords: timed(top.length > 1 ? top.slice(1) : top, 0, true),
            flipStartSec: at(bottom[0].cue) - 0.4,
            closingGroups: [{ words: timed(bottom, 0, true) }],
            visualFadeOutStartSec: window.endSec - fade,
            visualFadeOutEndSec: window.endSec,
          },
        };
      }
    }
  };

  const shows: Run[] = [];
  const groups = allot(lines);
  let sung = -Infinity;
  const drafted = groups.map((runs) =>
    runs.map((run) =>
      run.map((take): Draft => {
        const cued = cueLines(take.id, take.lines, sung);
        sung = last(last(cued)).start;
        return { id: take.id, index: take.index, lines: cued, parts: partsOf(take.id, cued) };
      })
    )
  );
  const firstCue = (draft: Draft) => draft.lines[0][0].cue;
  const lastWord = (draft: Draft) => last(last(draft.lines));

  drafted.forEach((runs, g) => {
    const enters = new Map<Draft, number>();
    runs.flat().forEach((draft, i, all) => {
      const first = firstCue(draft);
      const lead = zonesOf(draft)[0].lead;
      if (i === 0) {
        enters.set(draft, Math.max(0, first - 1));
        return;
      }
      const before = lastWord(all[i - 1]).start;
      const middle = before + 0.5 * (draft.lines[0][0].start - before);
      const wanted = Math.min(first - MIN_ENTRY, Math.max(first - lead, before + HOLD));
      enters.set(draft, Math.max(Math.min(middle, first), wanted));
    });
    runs.forEach((run, r) => {
      const following = runs[r + 1];
      const nextGroup = drafted[g + 1]?.[0][0];
      const start = enters.get(run[0])!;
      const end = following
        ? enters.get(following[0])!
        : Math.min(
            lastWord(last(run)).end + 3,
            nextGroup ? Math.max(lastWord(last(run)).start + 0.3, firstCue(nextGroup) - 1.4) : Infinity
          );
      const fade = following ? 0.1 : 0.5;
      let desk: Pace | null = null;
      const scenes = run.map((draft, i) => {
        const enter = enters.get(draft)!;
        const leave = run[i + 1] ? enters.get(run[i + 1])! : end + 0.6;
        const google = draft.id === "notes" && run[i + 1]?.id === "google" ? run[i + 1] : null;
        const pace =
          draft.id === "google" && desk
            ? desk
            : makePace(enter, [...zonesOf(draft), ...(google ? zonesOf(google) : [])]);
        desk = pace;
        return build(draft, pace, enter, leave, fade);
      });
      shows.push({ start, end, fade, scenes });
    });
  });
  return shows;
};

export const runAt = (runs: Run[], time: number): Run | null =>
  runs.find((run) => time >= run.start && time < run.end) ?? null;

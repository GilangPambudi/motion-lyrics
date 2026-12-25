import assert from "node:assert/strict";
import { test } from "node:test";
import { PlaybackClock } from "../src/clock.ts";
import { chooseRecord, cleanTitle, pickLyrics } from "../src/lyrics.ts";
import type { LyricRecord } from "../src/lyrics.ts";
import { dominantTint } from "../src/palette.ts";
import { largeCovers, readClock } from "../src/playback.ts";
import type { PlaybackState, Song } from "../src/playback.ts";
import { planShow, runAt, SCENES } from "../src/show.ts";
import type { Scene } from "../src/show.ts";
import { localTime, makePace } from "../src/pace.ts";
import { fromLrc, fromLyricsFile, fromMux, wholeLine } from "../src/timeline.ts";
import type { LyricLine } from "../src/timeline.ts";

const song: Song & { cover: string } = {
  title: "Song", artists: ["Band"], covers: [], cover: "", durationSec: 200,
};

const state = (change: Partial<PlaybackState>): PlaybackState => ({
  song, key: "a", positionSec: 10, measuredAt: 0, playing: true, ...change,
});

const record = (change: Partial<LyricRecord>): LyricRecord => ({
  trackName: "Song", artistName: "Band", duration: 200,
  syncedLyrics: "[00:01.00] a", hasWordSync: false, ...change,
});

const near = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} is not ${expected}`);

test("clock runs, corrects small drift slowly and jumps on a seek", () => {
  const clock = new PlaybackClock();
  clock.receive(state({}));
  near(clock.position(1500), 11.5);
  clock.receive(state({ positionSec: 11.1, measuredAt: 1000 }));
  near(clock.position(1000), 11.035);
  clock.receive(state({ positionSec: 60, measuredAt: 1200 }));
  near(clock.position(1200), 60);
  clock.receive(state({ positionSec: 61, measuredAt: 2200, playing: false }));
  near(clock.position(9000), 61);
});

test("page values are read", () => {
  assert.equal(readClock("3:57"), 237);
  assert.equal(readClock("1:02:03"), 3723);
  assert.equal(readClock("--:--"), null);
  const id = "0123456789abcdef01234567";
  assert.deepEqual(largeCovers(`https://i.scdn.co/image/ab67616d00004851${id}`), [
    `https://i.scdn.co/image/ab67616d0000b273${id}`,
  ]);
  assert.equal(largeCovers(`https://cdn.example/image/ab67706c0000da84${id}`).length, 2);
  assert.deepEqual(largeCovers("https://cdn.example/cover.jpg"), []);
});

test("word times are kept, pieces of one word are joined", () => {
  const [line] = fromMux([
    {
      text: "hal-hal bagus sekali", start: 1000, end: 4000,
      words: [
        { text: "hal- ", start: 1000, end: 1200 },
        { text: "hal ", start: 1200, end: 1500 },
        { text: "ba", start: 1500, end: 1700 },
        { text: "gus ", start: 1700, end: 2000 },
        { text: "sekali", start: 2100, end: 3000 },
      ],
    },
  ]);
  assert.deepEqual(line, [
    { text: "hal-hal", start: 1, end: 1.5 },
    { text: "bagus", start: 1.5, end: 2 },
    { text: "sekali", start: 2.1, end: 3 },
  ]);
  const [file] = fromLyricsFile(
    "lines:\n- text: We're on\n  start_ms: 1000\n  end_ms: 3000\n  words:\n  - text: 'We''re '\n    start_ms: 1000\n  - text: 'on'\n    start_ms: 1800\n"
  );
  assert.deepEqual(file, [
    { text: "We're", start: 1, end: 1.8 },
    { text: "on", start: 1.8, end: 3 },
  ]);
});

test("lines without word times come in whole, at their own time", () => {
  const lines = fromLrc("[ar:x]\n[00:10.50]halo dunia\n[00:12.00]\n[00:20.00][00:30.00]lagi");
  assert.deepEqual(lines.map((line) => line[0].start), [10.5, 20, 30]);
  assert.ok(lines.flat().every((word) => word.whole));
  assert.ok(wholeLine("a b c d e f g h i j", 5, 12).at(-1)!.start - 5 <= 0.4);
});

test("records match title, artist and length, word times first", () => {
  const records = [
    record({}),
    record({ duration: 201, hasWordSync: true }),
    record({ duration: 384, hasWordSync: true }),
    record({ artistName: "Other", hasWordSync: true }),
    record({ trackName: "Song (Live)", hasWordSync: true }),
  ];
  assert.equal(chooseRecord(records, song), records[1]);
  assert.equal(chooseRecord(records, { ...song, durationSec: 300 }), null);
  assert.equal(cleanTitle("Song - 2011 Remaster"), "Song");
  assert.equal(cleanTitle("Song (feat. Someone)"), "Song");
});

test("a duet gets the times of the duet, not of another version", () => {
  const duet: Song = { ...song, artists: ["Band", "Singer"] };
  const records = [
    record({ hasWordSync: true }),
    record({ artistName: "Band & Singer", duration: 201 }),
  ];
  assert.equal(chooseRecord(records, duet), records[1]);
  const found = (precision: "word" | "line", source: string, sameVersion: boolean) => ({
    precision, source, sameVersion, lines: [],
  });
  const pick = (...pair: Parameters<typeof pickLyrics>) => pickLyrics(...pair)?.source;
  assert.equal(pick(found("word", "mux", true), found("line", "lib", true)), "lib");
  assert.equal(pick(found("word", "mux", true), found("word", "lib", false)), "mux");
  assert.equal(pick(found("word", "mux", false), found("line", "lib", false)), "lib");
  assert.equal(pick(found("line", "mux", true), found("line", "lib", false)), "lib");
  assert.equal(pick(found("line", "mux", true), null), "mux");
});

test("the strongest cover colour is found", () => {
  const red = Array.from({ length: 50 }, () => [200, 30, 30, 255]).flat();
  const grey = Array.from({ length: 200 }, () => [90, 90, 90, 255]).flat();
  assert.ok(dominantTint([...red, ...grey]).hue < 20);
  assert.ok(dominantTint(grey).saturation < 0.1);
});

const spreadWords = (text: string, start: number, end: number): LyricLine => {
  const words = text.trim().split(/\s+/);
  const step = (end - start) / words.length;
  return words.map((word, i) => ({
    text: word, start: start + i * step, end: start + (i + 1) * step,
  }));
};

const lyric = (count: number, step: number, words: string, from = 5): LyricLine[] =>
  Array.from({ length: count }, (_, i) =>
    spreadWords(`${words} ${i}`, from + i * step, from + (i + 1) * step)
  );

const startsIn = (scene: Scene): number[] => {
  switch (scene.id) {
    case "notes":
      return scene.config.words.map((word) => word.startSec);
    case "google":
      return [...scene.config.wordStartsSec!, ...scene.config.notification.wordStartsSec!];
    case "chat":
      return scene.config.bubbles.flatMap((bubble) => bubble.wordStartsSec!);
    case "music":
      return scene.config.activeWords.map((word) => word.startSec);
    case "paper":
      return scene.config.phrases.flatMap((phrase) => phrase.words!.map((word) => word.startSec));
    case "youtube":
      return [
        ...scene.config.wordStartsSec!,
        ...scene.config.subtitles.flatMap((row) => row.wordStartsSec!),
      ];
    case "finale":
      return [
        ...(scene.config.openerWords ?? []),
        ...scene.config.flipLineWords,
        ...scene.config.closingGroups[0].words,
      ].map((word) => word.startSec);
  }
};

const cases: [string, LyricLine[]][] = [
  ["ordinary lines", lyric(40, 3.5, "satu dua tiga empat")],
  ["single words", lyric(30, 3, "").map((line) => line.slice(0, 1))],
  ["fast lines", lyric(120, 1.1, "cepat sekali lagu ini jalan")],
  ["long lines", lyric(20, 7, "ini baris yang panjang sekali sampai harus dibagi dua supaya muat")],
  ["whole lines", Array.from({ length: 31 }, (_, i) => wholeLine(`satu baris utuh ${i}`, 5 + i * 5, 10 + i * 5))],
  ["whole and timed lines", [...lyric(4, 3, "satu dua"), wholeLine("baris utuh", 18, 22), wholeLine("lagi", 23, 26), ...lyric(6, 3, "tiga empat lima", 27)]],
  [
    "gaps",
    [...lyric(5, 3, "satu dua tiga"), ...lyric(3, 3, "empat lima", 40), ...lyric(9, 3, "enam", 90)],
  ],
];

for (const [name, lines] of cases) {
  test(`every word is shown once, in order and never late: ${name}`, () => {
    const runs = planShow(lines, song, "#a00");
    const words = lines.flat();
    let place = 0;
    for (const [i, run] of runs.entries()) {
      assert.ok(run.end > run.start);
      if (i > 0) assert.ok(run.start >= runs[i - 1].end - 1e-6);
      const order = run.scenes.map((scene) => SCENES.indexOf(scene.id));
      order.forEach((position, j) => assert.ok(j === 0 || position > order[j - 1]));
      assert.ok(run.scenes[0].id !== "google");
      for (const scene of run.scenes) {
        assert.ok(scene.leave > scene.enter);
        let previous = -Infinity;
        for (const start of startsIn(scene)) {
          const word = words[place++];
          assert.ok(start >= previous - 1e-6);
          assert.ok(start <= localTime(scene.pace, word.start) + 1e-6);
          assert.ok(word.start > run.start && word.start < run.end);
          previous = start;
        }
      }
    }
    assert.equal(place, words.length);
  });
}

test("a pace runs at normal speed while words are sung and hurries in between", () => {
  const pace = makePace(10, [
    { first: 10.2, last: 12, lead: 1 },
    { first: 12.5, last: 14, lead: 0.9 },
  ]);
  near(localTime(pace, 10), 0);
  near(localTime(pace, 10.2), 1);
  near(localTime(pace, 11.2), 2);
  near(localTime(pace, 12.5) - localTime(pace, 12.15), 0.9);
  near(localTime(pace, 14) - localTime(pace, 13), 1);
});

test("gaps leave room for the title card", () => {
  const runs = planShow(cases[6][1], song, "#a00");
  assert.equal(runAt(runs, 30), null);
  assert.ok(runAt(runs, 41));
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { PlaybackClock } from "../src/clock.ts";
import { chooseRecord, cleanTitle, firstArtist } from "../src/lyrics.ts";
import type { LyricRecord } from "../src/lyrics.ts";
import { readClock } from "../src/playback.ts";
import type { PlaybackState } from "../src/playback.ts";
import { TickClock } from "../src/tick-clock.ts";
import { lineAt, parseLrc, parseLyricsFile } from "../src/timeline.ts";

const state = (change: Partial<PlaybackState>): PlaybackState => ({
  source: "spotify", trackId: "a", title: "Song", artist: "Band", album: "", cover: "",
  duration: 200, position: 10, playing: true, rate: 1, ad: false, sentAt: 0, ...change,
});

const record = (change: Partial<LyricRecord>): LyricRecord => ({
  id: 1, trackName: "Song", artistName: "Band", duration: 200,
  syncedLyrics: "[00:01.00] a", hasWordSync: false, ...change,
});

test("clock runs, corrects small drift slowly and jumps on seek", () => {
  const clock = new PlaybackClock();
  clock.receive(state({}), 100);
  assert.equal(clock.position(100), 10.1);
  assert.equal(clock.position(1100), 11.1);
  clock.receive(state({ position: 11.2, sentAt: 1100 }), 1100);
  assert.ok(Math.abs(clock.position(1100) - 11.12) < 1e-9);
  clock.receive(state({ position: 60, sentAt: 1200 }), 1200);
  assert.equal(clock.position(1200), 60);
});

test("clock holds while paused, follows a new song and stops when the tab is gone", () => {
  const clock = new PlaybackClock();
  clock.receive(state({ playing: false }), 0);
  assert.equal(clock.position(3000), 10);
  clock.receive(state({ trackId: "b", position: 10.2, sentAt: 3000 }), 3000);
  assert.equal(clock.position(3000), 10.2);
  assert.equal(clock.stale(9000), true);
  assert.equal(clock.position(60000), 15.2);
});

test("second ticks become a running position", () => {
  const ticks = new TickClock();
  ticks.update(4, 0);
  assert.equal(ticks.ticking(10), false);
  ticks.update(5, 1000);
  assert.equal(ticks.ticking(1500), true);
  assert.equal(ticks.position(1500, true), 5.5);
  assert.equal(ticks.position(9000, false), 5);
  ticks.update(90, 1600);
  assert.equal(ticks.ticking(1700), false);
});

test("clock text is read", () => {
  assert.equal(readClock("3:57"), 237);
  assert.equal(readClock("1:02:03"), 3723);
  assert.equal(readClock("-0:10"), 10);
  assert.equal(readClock("--:--"), null);
});

test("LRC lines get estimated words inside the line", () => {
  const lines = parseLrc("[ar:x]\n[00:10.50]halo dunia\n[00:12.00]\n[00:20.00][00:30.00]lagi");
  assert.deepEqual(lines.map((line) => line.start), [10.5, 20, 30]);
  assert.equal(lines[0].end, 12);
  assert.equal(lines[0].words.length, 2);
  assert.ok(lines[0].words.at(-1)!.end <= 12);
});

test("lyrics files keep their word times", () => {
  const [line] = parseLyricsFile(
    "lines:\n- text: We're on\n  start_ms: 1000\n  end_ms: 3000\n  words:\n  - text: 'We''re '\n    start_ms: 1000\n  - text: 'on'\n    start_ms: 1800\n"
  );
  assert.deepEqual(line.words, [
    { text: "We're", start: 1, end: 1.8, joined: false },
    { text: "on", start: 1.8, end: 3, joined: false },
  ]);
  const [split] = parseLyricsFile(
    "lines:\n- text: hal-hal itu\n  start_ms: 0\n  words:\n  - text: hal-\n    start_ms: 0\n  - text: 'hal '\n    start_ms: 300\n  - text: itu\n    start_ms: 600\n"
  );
  assert.deepEqual(split.words.map((word) => word.joined), [true, false, false]);
});

test("the current line is found", () => {
  const lines = parseLrc("[00:01.00]a\n[00:05.00]b");
  assert.deepEqual([0, 1, 4.9, 5, 99].map((time) => lineAt(lines, time)), [-1, 0, 0, 1, 1]);
});

test("records match title, artist and length, word times first", () => {
  const records = [
    record({ id: 1 }),
    record({ id: 2, duration: 201, hasWordSync: true }),
    record({ id: 3, duration: 384, hasWordSync: true }),
    record({ id: 4, artistName: "Other", hasWordSync: true }),
    record({ id: 5, trackName: "Song (Live)", hasWordSync: true }),
  ];
  assert.equal(chooseRecord(records, state({}))?.id, 2);
  assert.equal(chooseRecord(records, state({ duration: 300 })), null);
});

test("titles and artists are cleaned for the search", () => {
  assert.equal(cleanTitle("Remaja (Official Music Video)"), "Remaja");
  assert.equal(cleanTitle("Song - 2011 Remaster"), "Song");
  assert.equal(cleanTitle("Song (Live)"), "Song (Live)");
  assert.equal(firstArtist("Hindia, Rara Sekar"), "Hindia");
  assert.equal(firstArtist("Sheila On 7"), "Sheila On 7");
});

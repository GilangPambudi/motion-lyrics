import { PlaybackClock } from "./clock.ts";
import { findLyrics } from "./lyrics.ts";
import { isPlaybackMessage } from "./playback.ts";
import type { PlaybackState } from "./playback.ts";
import { lineAt } from "./timeline.ts";
import type { LyricLine, Timeline } from "./timeline.ts";

type Status = "waiting" | "loading" | "ready" | "missing" | "failed";

const OFFSET_KEY = "offset-ms";
const OFFSET_STEP_MS = 50;

const element = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;

const view = {
  previous: element("previous"),
  current: element("current"),
  next: element("next"),
  notice: element("notice"),
  title: element("title"),
  artist: element("artist"),
  precision: element("precision"),
  offset: element("offset"),
  progress: element("progress"),
  cover: element<HTMLImageElement>("cover"),
  backdrop: element<HTMLImageElement>("backdrop"),
};

const clock = new PlaybackClock();
const cache = new Map<string, Timeline | null>();
let activeTab: number | undefined;
let playback: PlaybackState | null = null;
let songKey = "";
let timeline: Timeline | null = null;
let status: Status = "waiting";
let drawnLine: LyricLine | null = null;
let offsetMs = Number(localStorage.getItem(OFFSET_KEY)) || 0;

const setText = (target: HTMLElement, text: string) => {
  if (target.textContent !== text) target.textContent = text;
};

const setImage = (target: HTMLImageElement, source: string) => {
  if (source && target.getAttribute("src") !== source) target.src = source;
  target.hidden = !source;
};

const loadSong = async (state: PlaybackState, key: string) => {
  songKey = key;
  timeline = cache.get(key) ?? null;
  if (cache.has(key)) {
    status = timeline ? "ready" : "missing";
    return;
  }
  status = "loading";
  try {
    const found = await findLyrics(state);
    cache.set(key, found);
    if (songKey !== key) return;
    timeline = found;
    status = found ? "ready" : "missing";
  } catch (error) {
    console.error("Lyrics could not be loaded", error);
    if (songKey === key) status = "failed";
  }
};

const receive = (state: PlaybackState, tab: number | undefined) => {
  const now = Date.now();
  const switching = tab !== activeTab;
  if (switching && playback && !clock.stale(now) && (playback.playing || !state.playing)) return;
  activeTab = tab;
  playback = state;
  clock.receive(state, now);
  if (state.ad || !state.duration || !state.artist) return;
  const key = [state.source, state.trackId, Math.round(state.duration)].join("|");
  if (key !== songKey) void loadSong(state, key);
};

const notice = (now: number) => {
  if (!playback) {
    return "Putar lagu di YouTube Music atau Spotify Web. Kalau lagunya sudah jalan, muat ulang tab-nya sekali.";
  }
  if (clock.stale(now)) return "Tab musiknya tidak terhubung. Muat ulang tab itu.";
  if (playback.ad) return "Iklan. Lirik lanjut setelah ini.";
  if (status === "loading") return "Mencari lirik…";
  if (status === "missing") return "Lirik berwaktu untuk versi lagu ini belum ada.";
  if (status === "failed") return "Lirik gagal diambil. Tekan R untuk mencoba lagi.";
  return "";
};

const drawLine = (line: LyricLine | null) => {
  drawnLine = line;
  view.current.replaceChildren(
    ...(line?.words ?? []).flatMap((word) => {
      const span = document.createElement("span");
      span.textContent = word.text;
      return word.joined ? [span] : [span, " "];
    })
  );
};

const draw = () => {
  const now = Date.now();
  const message = notice(now);
  const lines = message ? [] : (timeline?.lines ?? []);
  const position = clock.position(now);
  const time = position + offsetMs / 1000;
  const index = lineAt(lines, time);
  const line = lines[index] ?? null;

  if (line !== drawnLine) drawLine(line);
  const spans = view.current.children;
  line?.words.forEach((word, i) => spans[i].classList.toggle("sung", word.start <= time));

  setText(view.previous, lines[index - 1]?.text ?? "");
  setText(view.next, lines[index + 1]?.text ?? "");
  setText(view.notice, message);
  setText(view.title, playback?.title ?? "Motion Lyrics");
  setText(view.artist, playback?.artist ?? "");
  setText(
    view.precision,
    !message && timeline
      ? timeline.precision === "word"
        ? "Waktu per kata"
        : "Waktu per baris, kata diperkirakan"
      : ""
  );
  setText(view.offset, `${offsetMs > 0 ? "+" : ""}${offsetMs} ms`);
  setImage(view.cover, playback?.cover ?? "");
  setImage(view.backdrop, playback?.cover ?? "");
  const progress = playback?.duration ? Math.min(1, position / playback.duration) : 0;
  view.progress.style.transform = `scaleX(${progress})`;
  requestAnimationFrame(draw);
};

const shift = (step: number) => {
  offsetMs += step;
  localStorage.setItem(OFFSET_KEY, String(offsetMs));
};

const toggleFullscreen = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();

element("earlier").addEventListener("click", () => shift(-OFFSET_STEP_MS));
element("later").addEventListener("click", () => shift(OFFSET_STEP_MS));
element("fullscreen").addEventListener("click", () => void toggleFullscreen());
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key === "ArrowLeft") shift(-OFFSET_STEP_MS);
  if (event.key === "ArrowRight") shift(OFFSET_STEP_MS);
  if (event.key.toLowerCase() === "f") void toggleFullscreen();
  if (event.key.toLowerCase() === "r" && status === "failed" && playback) {
    void loadSong(playback, songKey);
  }
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.id === chrome.runtime.id && isPlaybackMessage(message)) {
    receive(message.state, sender.tab?.id);
  }
});

draw();

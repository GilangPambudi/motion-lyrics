import React, { useEffect, useLayoutEffect, useMemo, useReducer, useRef } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ThemeContext } from "../../src/engine/portrait/theme";
import { Card } from "./card.tsx";
import { PlaybackClock } from "./clock.ts";
import { findLyrics } from "./lyrics.ts";
import { DEFAULT_TINT, readTint, sharpestCover, themeFrom } from "./palette.ts";
import type { Tint } from "./palette.ts";
import { HIDE_OVERLAY, PORT_NAME } from "./playback.ts";
import type { PlaybackState } from "./playback.ts";
import { HEIGHT, WIDTH } from "./remotion.tsx";
import { Sequence } from "./sequence.tsx";
import { planShow, runAt } from "./show.ts";
import type { ShownSong } from "./show.ts";
import type { Lyrics } from "./timeline.ts";

type Status = "waiting" | "loading" | "ready" | "missing" | "failed" | "closed";

const OFFSET_KEY = "song-offset:";
const OFFSET_STEP_MS = 100;
const OFFSET_LIMIT_MS = 3000;
const RECONNECT_MS = 1500;
const SETTLE_MS = 350;
const CARD_FADE_SEC = 0.4;
const SHARP_COVER_PX = 300;
const IDLE_MS = 2200;

const clock = new PlaybackClock();
const params = new URLSearchParams(location.search);
const overlay = params.get("mode") === "overlay";
let hideOverlay = () => {};
const session = {
  offsetMs: 0,
  playback: null as PlaybackState | null,
  song: null as ShownSong | null,
  status: "waiting" as Status,
  lyrics: null as Lyrics | null,
  tint: DEFAULT_TINT as Tint,
  version: 0,
};

const songTime = () => clock.position(Date.now()) + session.offsetMs / 1000;

const find = (id: string) => document.getElementById(id)!;

const showLevel = () => {
  const level = session.lyrics?.precision;
  find("level").textContent =
    level === "word" ? "Waktu per kata" : level === "line" ? "Waktu per baris" : "";
};

const showShift = () => {
  const seconds = Math.abs(session.offsetMs / 1000).toLocaleString("id-ID", {
    minimumFractionDigits: 1,
  });
  find("shift").textContent = session.offsetMs
    ? `${session.offsetMs > 0 ? "+" : "−"}${seconds} dtk`
    : "Pas";
};

const loadSong = async (state: PlaybackState) => {
  const stillPlaying = () => session.playback?.key === state.key;
  session.lyrics = null;
  session.song = { ...state.song, cover: "" };
  showLevel();
  session.status = "loading";
  session.version++;
  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
  if (!stillPlaying()) return;
  const showCover = async (cover: string) => {
    const tint = await readTint(cover);
    if (!stillPlaying()) return;
    session.song = { ...state.song, cover };
    session.tint = tint;
    session.version++;
  };
  const sharpest = sharpestCover(session.playback!.song.covers);
  void sharpest.then(({ cover }) => showCover(cover));
  try {
    const found = await findLyrics(state.song);
    if (!stillPlaying()) return;
    session.lyrics = found;
    session.status = found ? "ready" : "missing";
    const spare = found?.cover;
    if (spare) {
      void sharpest.then(({ width }) => (width < SHARP_COVER_PX ? showCover(spare) : undefined));
    }
    showLevel();
  } catch (error) {
    console.error("Lyrics could not be loaded", error);
    if (stillPlaying()) session.status = "failed";
  }
  session.version++;
};

const receive = (state: PlaybackState | null) => {
  if (!state) return;
  const changed = state.key !== session.playback?.key || session.status === "closed";
  session.playback = state;
  clock.receive(state);
  if (!state.song.artists.length || !state.song.durationSec) return;
  if (!changed) return;
  session.offsetMs = Number(localStorage.getItem(OFFSET_KEY + state.key)) || 0;
  showShift();
  document.title = `${state.song.title} · Motion Lyrics`;
  void loadSong(state);
};

const connect = async () => {
  const tabId = overlay ? (await chrome.tabs.getCurrent())?.id : Number(params.get("tab"));
  if (!tabId) return;
  const port = chrome.tabs.connect(tabId, { name: PORT_NAME });
  hideOverlay = () => port.postMessage(HIDE_OVERLAY);
  port.onMessage.addListener((message) => receive(message as PlaybackState | null));
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    session.playback = null;
    session.status = "closed";
    session.version++;
    setTimeout(() => void connect(), RECONNECT_MS);
  });
};

const setOffset = (offset: number) => {
  session.offsetMs = Math.max(-OFFSET_LIMIT_MS, Math.min(OFFSET_LIMIT_MS, offset));
  showShift();
  if (!session.playback) return;
  const key = OFFSET_KEY + session.playback.key;
  if (session.offsetMs) localStorage.setItem(key, String(session.offsetMs));
  else localStorage.removeItem(key);
};

const shiftLyrics = (step: number) => setOffset(session.offsetMs + step);

const toggleFullscreen = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen().catch(() => undefined);

const close = () => (overlay ? hideOverlay() : window.close());

const cardDetail = (song: PlaybackState["song"]) => {
  if (session.status === "loading") return "Mencari lirik…";
  if (session.status === "missing") return "Lirik berwaktu untuk lagu ini belum ada.";
  if (session.status === "failed") return "Lirik gagal diambil. Tekan R untuk mencoba lagi.";
  return song.artists.join(", ");
};

const App: React.FC = () => {
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const canvas = useRef<HTMLDivElement>(null);
  const { lyrics, playback, song, status, tint } = session;
  const theme = useMemo(() => themeFrom(tint), [tint]);
  const runs = useMemo(
    () => (lyrics && song ? planShow(lyrics.lines, song, theme.accent) : []),
    [lyrics, song, theme]
  );

  useEffect(() => {
    let request = 0;
    let drawn = "";
    const tick = () => {
      request = requestAnimationFrame(tick);
      const next = `${songTime().toFixed(4)}|${session.version}|${session.offsetMs}`;
      if (next === drawn) return;
      drawn = next;
      flushSync(redraw);
    };
    tick();
    return () => cancelAnimationFrame(request);
  }, []);

  useLayoutEffect(() => {
    const fit = () => {
      const scale = Math.min(innerWidth / WIDTH, innerHeight / HEIGHT);
      canvas.current!.style.transform = `translate(-50%, -50%) scale(${scale})`;
    };
    fit();
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, []);

  const time = songTime();
  const run = playback ? runAt(runs, time) : null;
  const before = runs.filter((item) => item.end <= time).pop();
  const after = runs.find((item) => item.start > time);
  const edge = Math.min(
    before ? time - before.end : Infinity,
    after ? after.start - time : Infinity
  );

  return (
    <div id="canvas" ref={canvas}>
        <ThemeContext.Provider value={theme}>
          {run ? (
            <Sequence key={run.start} run={run} time={time} />
          ) : playback ? (
            <Card
              title={playback.song.title}
              detail={cardDetail(playback.song)}
              cover={song?.cover ?? ""}
              time={time}
              opacity={Math.max(0, Math.min(1, edge / CARD_FADE_SEC))}
            />
          ) : (
            <Card
              title={status === "closed" ? "Tab Spotify tertutup" : "Putar lagu di Spotify Web"}
              detail={
                status === "closed"
                  ? "Buka lagi open.spotify.com, lalu klik ikon Motion Lyrics."
                  : "Kalau lagunya sudah jalan, tutup jendela ini lalu buka lagi dari ikon Motion Lyrics."
              }
              cover=""
              time={0}
              opacity={1}
            />
          )}
        </ThemeContext.Provider>
    </div>
  );
};

let idle = 0;
const wake = () => {
  document.body.classList.add("show");
  clearTimeout(idle);
  idle = window.setTimeout(() => document.body.classList.remove("show"), IDLE_MS);
};

find("earlier").onclick = () => shiftLyrics(-OFFSET_STEP_MS);
find("later").onclick = () => shiftLyrics(OFFSET_STEP_MS);
find("shift").onclick = () => setOffset(0);
find("full").onclick = () => void toggleFullscreen();
find("close").onclick = close;
document.addEventListener("fullscreenchange", () => {
  find("full").textContent = document.fullscreenElement ? "Keluar layar penuh" : "Layar penuh";
});
document.addEventListener("dblclick", (event) => {
  if (!(event.target as Element).closest("#bar")) void toggleFullscreen();
});
document.addEventListener("mousemove", wake);
document.addEventListener("keydown", (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === "f") {
    void toggleFullscreen();
  } else if (key === "[" || key === "]" || key === "0") {
    if (key === "0") setOffset(0);
    else shiftLyrics(key === "]" ? OFFSET_STEP_MS : -OFFSET_STEP_MS);
    wake();
  } else if (key === "escape" && overlay && !document.fullscreenElement) {
    close();
  } else if (key === "r" && session.status === "failed" && session.playback) {
    void loadSong(session.playback);
  }
});

createRoot(find("root")).render(<App />);
wake();
void connect();

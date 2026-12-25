import React, { useEffect, useLayoutEffect, useMemo, useReducer, useRef } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { ThemeContext } from "../../src/engine/portrait/theme";
import { Card } from "./card.tsx";
import { PlaybackClock } from "./clock.ts";
import { findLyrics } from "./lyrics.ts";
import { DEFAULT_TINT, readTint, themeFrom } from "./palette.ts";
import type { Tint } from "./palette.ts";
import { PORT_NAME } from "./playback.ts";
import type { PlaybackState } from "./playback.ts";
import { HEIGHT, WIDTH } from "./remotion.tsx";
import { Sequence } from "./sequence.tsx";
import { planShow, runAt } from "./show.ts";
import type { Lyrics } from "./timeline.ts";

type Status = "waiting" | "loading" | "ready" | "missing" | "failed" | "closed";

const OFFSET_KEY = "song-offset:";
const OFFSET_STEP_MS = 100;
const OFFSET_LIMIT_MS = 3000;
const RECONNECT_MS = 1500;
const SETTLE_MS = 350;
const CARD_FADE_SEC = 0.4;

const clock = new PlaybackClock();
const tabId = Number(new URLSearchParams(location.search).get("tab"));
const session = {
  offsetMs: 0,
  playback: null as PlaybackState | null,
  status: "waiting" as Status,
  lyrics: null as Lyrics | null,
  tint: DEFAULT_TINT as Tint,
  version: 0,
};

const songTime = () => clock.position(Date.now()) + session.offsetMs / 1000;

const loadSong = async (state: PlaybackState) => {
  const stillPlaying = () => session.playback?.key === state.key;
  session.lyrics = null;
  session.status = "loading";
  session.version++;
  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));
  if (!stillPlaying()) return;
  void readTint(state.song.cover).then((found) => {
    if (!stillPlaying()) return;
    session.tint = found;
    session.version++;
  });
  try {
    const found = await findLyrics(state.song);
    if (!stillPlaying()) return;
    session.lyrics = found;
    session.status = found ? "ready" : "missing";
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
  void loadSong(state);
};

const connect = () => {
  if (!tabId) return;
  const port = chrome.tabs.connect(tabId, { name: PORT_NAME });
  port.onMessage.addListener((message) => receive(message as PlaybackState | null));
  port.onDisconnect.addListener(() => {
    void chrome.runtime.lastError;
    session.playback = null;
    session.status = "closed";
    session.version++;
    setTimeout(connect, RECONNECT_MS);
  });
};

const setOffset = (offset: number) => {
  session.offsetMs = Math.max(-OFFSET_LIMIT_MS, Math.min(OFFSET_LIMIT_MS, offset));
  if (!session.playback) return;
  const key = OFFSET_KEY + session.playback.key;
  if (session.offsetMs) localStorage.setItem(key, String(session.offsetMs));
  else localStorage.removeItem(key);
};

const shiftLyrics = (step: number) => setOffset(session.offsetMs + step);

const toggleFullscreen = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();

const cardDetail = (song: PlaybackState["song"]) => {
  if (session.status === "loading") return "Mencari lirik…";
  if (session.status === "missing") return "Lirik berwaktu untuk lagu ini belum ada.";
  if (session.status === "failed") return "Lirik gagal diambil. Tekan R untuk mencoba lagi.";
  return song.artists.join(", ");
};

const App: React.FC = () => {
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  const canvas = useRef<HTMLDivElement>(null);
  const { lyrics, playback, status, tint, offsetMs } = session;
  const song = playback?.song;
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
  const position = time - offsetMs / 1000;
  const run = playback ? runAt(runs, time) : null;
  const before = runs.filter((item) => item.end <= time).pop();
  const after = runs.find((item) => item.start > time);
  const edge = Math.min(
    before ? time - before.end : Infinity,
    after ? after.start - time : Infinity
  );

  return (
    <>
      <div id="canvas" ref={canvas}>
        <ThemeContext.Provider value={theme}>
          {run ? (
            <Sequence key={run.start} run={run} time={time} />
          ) : playback ? (
            <Card
              title={playback.song.title}
              detail={cardDetail(playback.song)}
              cover={playback.song.cover}
              time={time}
              opacity={Math.max(0, Math.min(1, edge / CARD_FADE_SEC))}
            />
          ) : (
            <Card
              title={status === "closed" ? "Tab Spotify tertutup" : "Putar lagu di Spotify Web"}
              detail={
                status === "closed"
                  ? "Buka lagi open.spotify.com, lalu klik ikon ekstensinya."
                  : "Kalau lagunya sudah jalan, tutup jendela ini lalu klik ikon ekstensinya lagi."
              }
              cover=""
              time={0}
              opacity={1}
            />
          )}
        </ThemeContext.Provider>
      </div>
      <div id="bar">
        <span id="clock" data-time={time} data-at={Date.now()}>
          {`v${chrome.runtime.getManifest().version} · Spotify ${Math.floor(position / 60)}:${(position % 60).toFixed(1).padStart(4, "0")} · posisi ${playback?.exact ? "milidetik" : "per detik"}`}
        </span>
        <span id="precision">
          {lyrics
            ? `${lyrics.precision === "word" ? "Waktu per kata" : "Waktu kata diperkirakan"} · ${lyrics.source}`
            : ""}
        </span>
        <button onClick={() => shiftLyrics(-OFFSET_STEP_MS)} title="Panah kiri">
          Lebih lambat
        </button>
        <button
          id="reset"
          disabled={offsetMs === 0}
          onClick={() => setOffset(0)}
          title="Kembali ke 0 (tombol 0)"
        >
          {offsetMs === 0
            ? "Pas"
            : `Reset (${offsetMs > 0 ? "+" : "−"}${Math.abs(offsetMs / 1000).toFixed(1)} dtk)`}
        </button>
        <button onClick={() => shiftLyrics(OFFSET_STEP_MS)} title="Panah kanan">
          Lebih cepat
        </button>
        <button onClick={() => void toggleFullscreen()} title="Tombol F">
          Layar penuh
        </button>
      </div>
    </>
  );
};

let idle = 0;
const wake = () => {
  document.body.classList.add("awake");
  clearTimeout(idle);
  idle = window.setTimeout(() => document.body.classList.remove("awake"), 2500);
};

document.addEventListener("mousemove", wake);
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === "arrowleft") shiftLyrics(-OFFSET_STEP_MS);
  if (key === "arrowright") shiftLyrics(OFFSET_STEP_MS);
  if (key === "0") setOffset(0);
  if (["arrowleft", "arrowright", "0"].includes(key)) wake();
  if (key === "f") void toggleFullscreen();
  if (key === "r" && session.status === "failed" && session.playback) void loadSong(session.playback);
});

createRoot(document.getElementById("root")!).render(<App />);
wake();
connect();

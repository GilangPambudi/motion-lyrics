import { largestArtwork, readClock, startReporting } from "./playback.ts";
import type { PlaybackState } from "./playback.ts";
import { TickClock } from "./tick-clock.ts";

const TICK_CHECK_MS = 40;
const players = new Set<HTMLMediaElement>();
const ticks = new TickClock();
const play = HTMLMediaElement.prototype.play;

HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
  if (!players.has(this)) {
    players.add(this);
    for (const event of ["play", "playing", "pause", "seeked", "waiting"]) {
      this.addEventListener(event, () => document.dispatchEvent(new Event(event)));
    }
  }
  return play.call(this);
};

const text = (testId: string) =>
  document.querySelector(`[data-testid="${testId}"]`)?.textContent?.trim() ?? "";

const matching = (second: number) =>
  [...players].find(
    (player) =>
      !player.loop &&
      player.currentTime > second - 0.7 &&
      player.currentTime < second + 1.7
  );

const watchSecond = () => {
  const second = readClock(text("playback-position"));
  if (second !== null) ticks.update(second, Date.now());
};

const read = (): PlaybackState | null => {
  const metadata = navigator.mediaSession.metadata;
  const title = metadata?.title || text("context-item-link");
  const second = readClock(text("playback-position"));
  if (!title || second === null) return null;

  const now = Date.now();
  ticks.update(second, now);
  const player = matching(second);
  const session = navigator.mediaSession.playbackState;
  const playing = player
    ? !player.paused && player.readyState > 2
    : session === "none"
      ? ticks.ticking(now)
      : session === "playing";
  const shown = text("playback-duration");
  const length = readClock(shown) ?? 0;
  const artist = metadata?.artist || text("context-item-info-artist");

  return {
    source: "spotify",
    trackId: `${title}|${artist}`,
    title,
    artist,
    album: metadata?.album ?? "",
    cover: largestArtwork(metadata),
    duration: shown.startsWith("-") ? length + second : length,
    position: player ? player.currentTime : ticks.position(now, playing),
    playing,
    rate: player?.playbackRate ?? 1,
    ad: document.querySelector('[data-testid="context-item-info-ad-subtitle"]') !== null,
    sentAt: now,
  };
};

setInterval(watchSecond, TICK_CHECK_MS);
startReporting(read);

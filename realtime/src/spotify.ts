import { largeCover, PING, PORT_NAME, readClock } from "./playback.ts";
import type { PlaybackState, Song } from "./playback.ts";

type Port = Parameters<Parameters<typeof chrome.runtime.onConnect.addListener>[0]>[0];
type MarkedWindow = Window & { motionLyricsAlive?: () => boolean };

const alive = () => {
  try {
    return Boolean(chrome.runtime?.id);
  } catch {
    return false;
  }
};

const start = () => {
  const ports = new Set<Port>();
  let key = "";
  let positionSec = 0;
  let measuredAt = 0;
  let playing = false;
  let exact = false;
  let playingIcon = "";
  let lastIcon = "";
  let current: PlaybackState | null = null;
  let sent = "";
  let watched: Element | null = null;

  const find = <T extends HTMLElement = HTMLElement>(id: string, root: ParentNode = document) =>
    root.querySelector<T>(`[data-testid="${id}"]`);

  const readPosition = (): number | null => {
    const value = find("playback-duration")?.dataset.testPosition;
    exact = Boolean(value) && Number.isFinite(Number(value));
    if (exact) return Number(value) / 1000;
    return readClock(find("playback-position")?.textContent);
  };

  const readSong = (): Song | null => {
    const bar = find("now-playing-bar");
    const title = bar && find("context-item-link", bar)?.textContent?.trim();
    if (!bar || !title) return null;
    const byline =
      bar.querySelector(
        '[data-testid^="now-playing-widget"][data-testid$="byline"]'
      ) ?? bar;
    const artists = [...byline.querySelectorAll('a[href*="/artist/"]')]
      .map((link) => link.textContent?.trim() ?? "")
      .filter(Boolean);
    const range = bar.querySelector<HTMLInputElement>(
      '[data-testid="playback-progressbar"] input[type="range"]'
    );
    return {
      title,
      artists: [...new Set(artists)],
      cover: largeCover(
        find<HTMLImageElement>("cover-art-image", bar)?.src ??
          bar.querySelector<HTMLImageElement>('img[src*="i.scdn.co"]')?.src ??
          ""
      ),
      durationSec:
        (Number(range?.max) || 0) / 1000 ||
        (readClock(find("playback-duration")?.textContent) ?? 0),
    };
  };

  const readPlaying = (advanced: boolean): boolean => {
    const icon =
      find("control-button-playpause")
        ?.querySelector("path")
        ?.getAttribute("d")
        ?.slice(0, 24) ?? "";
    if (advanced && icon && icon === lastIcon) playingIcon = icon;
    lastIcon = icon;
    return playingIcon ? icon === playingIcon : icon.startsWith("M2.7 1");
  };

  const update = () => {
    const now = Date.now();
    const song = readSong();
    const position = readPosition();
    if (!song || position === null) return;
    const nextKey = [song.title, song.artists.join(), Math.round(song.durationSec)].join("|");
    const step = position - positionSec;
    const elapsed = (now - measuredAt) / 1000;
    const advanced =
      nextKey === key && step > 0.7 && step < 1.4 && Math.abs(step - elapsed) < 0.2;
    const wasPlaying = playing;
    playing = readPlaying(advanced);
    if (step !== 0 || nextKey !== key || playing !== wasPlaying) {
      key = nextKey;
      positionSec = position;
      measuredAt = now;
    }
    current = { song, key, positionSec, exact, measuredAt, playing };
    const text = JSON.stringify(current);
    if (text === sent) return;
    sent = text;
    for (const port of ports) port.postMessage(current);
  };

  const observer = new MutationObserver(update);
  const attach = () => {
    const bar = find("now-playing-bar");
    if (bar && bar !== watched) {
      watched = bar;
      observer.disconnect();
      observer.observe(bar, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["data-test-position", "d", "max", "src"],
      });
    }
    update();
  };

  chrome.runtime.onMessage.addListener((message, _sender, reply) => {
    if (message !== PING) return;
    update();
    reply({ playing, song: current?.song.title ?? "" });
  });
  chrome.runtime.onConnect.addListener((port) => {
    if (port.name !== PORT_NAME) return;
    ports.add(port);
    port.onDisconnect.addListener(() => ports.delete(port));
    update();
    port.postMessage(current);
  });

  attach();
  const timer = setInterval(() => {
    if (alive()) {
      attach();
    } else {
      clearInterval(timer);
      observer.disconnect();
    }
  }, 1000);
};

const page = window as MarkedWindow;
if (!page.motionLyricsAlive?.()) {
  page.motionLyricsAlive = alive;
  start();
}

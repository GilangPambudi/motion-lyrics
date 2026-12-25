import { PING, SHOW_OVERLAY } from "./playback.ts";
import type { PlaybackState } from "./playback.ts";

const find = (id: string) => document.getElementById(id)!;

const ask = async (tabId: number, message: string): Promise<PlaybackState | null> => {
  try {
    return (await chrome.tabs.sendMessage(tabId, message)) as PlaybackState | null;
  } catch {
    await chrome.scripting.executeScript({ target: { tabId }, files: ["spotify.js"] });
    return (await chrome.tabs.sendMessage(tabId, message)) as PlaybackState | null;
  }
};

const openWindow = async (tabId: number) => {
  const contexts = await chrome.runtime.getContexts({ contextTypes: ["TAB"] });
  const open = contexts.find((context) => context.documentUrl?.includes(`tab=${tabId}`));
  if (open) {
    await chrome.windows.update(open.windowId, { focused: true });
  } else {
    await chrome.windows.create({
      url: `stage.html?tab=${tabId}`,
      type: "popup",
      width: 1280,
      height: 760,
    });
  }
  window.close();
};

const openOverlay = async (tabId: number, windowId: number) => {
  await ask(tabId, SHOW_OVERLAY);
  await chrome.tabs.update(tabId, { active: true });
  await chrome.windows.update(windowId, { focused: true });
  window.close();
};

const start = async () => {
  const tabs = await chrome.tabs.query({ url: "https://open.spotify.com/*" });
  const answers = await Promise.all(
    tabs.map(async ({ id, windowId }) => ({
      id: id!,
      windowId,
      state: await ask(id!, PING).catch(() => null),
    }))
  );
  const best =
    answers.find(({ state }) => state?.playing) ?? answers.find(({ state }) => state) ?? answers[0];

  if (!best) {
    find("note").textContent = "Spotify Web belum terbuka.";
    find("spotify").hidden = false;
    find("spotify").onclick = () => {
      void chrome.tabs.create({ url: "https://open.spotify.com/" });
      window.close();
    };
    return;
  }
  const song = best.state?.song;
  find("title").textContent = song?.title ?? "Motion Lyrics";
  find("note").textContent = song?.artists.join(", ") || "Putar lagu dulu di Spotify Web.";
  find("window").hidden = false;
  find("overlay").hidden = false;
  find("window").onclick = () => void openWindow(best.id);
  find("overlay").onclick = () => void openOverlay(best.id, best.windowId);
};

void start();

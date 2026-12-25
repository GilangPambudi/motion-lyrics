import { isPlaybackMessage } from "./playback.ts";

const forward = (event: MessageEvent) => {
  if (event.source !== window || !isPlaybackMessage(event.data)) return;
  if (!chrome.runtime?.id) {
    window.removeEventListener("message", forward);
    return;
  }
  chrome.runtime.sendMessage(event.data).catch(() => undefined);
};

window.addEventListener("message", forward);

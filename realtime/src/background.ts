import { PING } from "./playback.ts";

type Answer = { playing: boolean; song: string };

const ask = async (tabId: number): Promise<Answer | null> => {
  try {
    return (await chrome.tabs.sendMessage(tabId, PING)) as Answer;
  } catch {
    try {
      await chrome.scripting.executeScript({ target: { tabId }, files: ["spotify.js"] });
      return (await chrome.tabs.sendMessage(tabId, PING)) as Answer;
    } catch {
      return null;
    }
  }
};

chrome.action.onClicked.addListener(async () => {
  const tabs = await chrome.tabs.query({ url: "https://open.spotify.com/*" });
  const answers = await Promise.all(
    tabs.map(async ({ id }) => ({ id, answer: id === undefined ? null : await ask(id) }))
  );
  const chosen =
    answers.find(({ answer }) => answer?.playing) ??
    answers.find(({ answer }) => answer?.song) ??
    answers[0];
  const url = chrome.runtime.getURL(`stage.html?tab=${chosen?.id ?? ""}`);
  const contexts = await chrome.runtime.getContexts({ contextTypes: ["TAB"] });
  const open = contexts.find((context) => context.documentUrl === url);
  if (open) {
    await chrome.windows.update(open.windowId, { focused: true });
    return;
  }
  await chrome.windows.create({ url, type: "popup", width: 1280, height: 760 });
});

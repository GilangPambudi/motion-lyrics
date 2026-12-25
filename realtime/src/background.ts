chrome.action.onClicked.addListener(async () => {
  const url = chrome.runtime.getURL("stage.html");
  const contexts = await chrome.runtime.getContexts({ contextTypes: ["TAB"] });
  const open = contexts.find((context) => context.documentUrl === url);
  if (open) {
    await chrome.windows.update(open.windowId, { focused: true });
    return;
  }
  await chrome.windows.create({ url, type: "popup", width: 1280, height: 720 });
});

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fromRoot } from "./paths.mjs";

const installed = () =>
  [
    process.env.REMOTION_BROWSER,
    "/opt/pw-browsers/chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ...["PROGRAMFILES", "PROGRAMFILES(X86)", "LOCALAPPDATA"].map(
      (name) =>
        process.env[name] &&
        path.join(process.env[name], "Google", "Chrome", "Application", "chrome.exe")
    ),
    process.env["PROGRAMFILES(X86)"] &&
      path.join(process.env["PROGRAMFILES(X86)"], "Microsoft", "Edge", "Application", "msedge.exe"),
  ].find((file) => file && existsSync(file));

let choice;
export const browserOptions = () => {
  if (choice) return choice;
  const { status } = spawnSync(
    process.execPath,
    [fromRoot("node_modules", "@remotion", "cli", "remotion-cli.js"), "browser", "ensure"],
    { cwd: fromRoot(), stdio: ["ignore", "ignore", "ignore"] }
  );
  const browserExecutable = status === 0 ? undefined : installed();
  if (status !== 0 && !browserExecutable) {
    throw new Error(
      "No browser to draw the video with. Allow remotion.media in the network settings, or install Google Chrome."
    );
  }
  choice = browserExecutable ? { browserExecutable, chromeMode: "chrome-for-testing" } : {};
  return choice;
};

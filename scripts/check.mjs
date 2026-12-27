import { spawnSync } from "node:child_process";
import { existsSync, statfsSync } from "node:fs";
import os from "node:os";
import process from "node:process";
import { fromRoot } from "./lib/paths.mjs";

const lines = [];
const note = (state, name, detail) => lines.push(`${state.padEnd(5)} ${name}: ${detail}`);

const major = Number(process.versions.node.split(".")[0]);
if (major < 20) {
  console.error(`stop  Node.js ${process.versions.node} is too old. Install version 22 or newer from https://nodejs.org.`);
  process.exit(1);
}
note("ok", "Node.js", process.versions.node);

if (!existsSync(fromRoot("node_modules", "@remotion", "player"))) {
  console.error("Installing the parts of this project, once.");
  const { status } = spawnSync("npm", ["install", "--no-audit", "--no-fund"], {
    cwd: fromRoot(),
    stdio: ["ignore", 2, 2],
    shell: process.platform === "win32",
  });
  if (status !== 0) {
    console.error("stop  npm install failed. Read the message above.");
    process.exit(1);
  }
}
note("ok", "Project", "installed");

const { usesBundledFfmpeg } = await import("./lib/media.mjs");
note("ok", "ffmpeg", usesBundledFfmpeg() ? "the one inside Remotion, nothing to install" : "found on this computer");

const { browserOptions } = await import("./lib/browser.mjs");
try {
  const { browserExecutable } = browserOptions();
  note("ok", "Browser for drawing", browserExecutable ?? "downloaded");
} catch (error) {
  note("stop", "Browser for drawing", error.message);
}

const { bavail, bsize } = statfsSync(fromRoot());
const gigabytes = (bavail * bsize) / 1e9;
note(gigabytes < 3 ? "warn" : "ok", "Free disk space", `${gigabytes.toFixed(1)} GB${gigabytes < 3 ? ", free some up first" : ""}`);
const memory = os.totalmem() / 1e9;
note(
  memory < 6 || os.availableParallelism() < 4 ? "warn" : "ok",
  "Computer",
  `${os.availableParallelism()} CPU threads, ${memory.toFixed(0)} GB memory${memory < 6 || os.availableParallelism() < 4 ? ", so a render takes long" : ""}`
);

await import("./lib/net.mjs");
const SITES = {
  "lyrics and word times": "https://lrclib.net/api/search?q=hello",
  "word times": "https://api.lrcmux.dev/",
  "album covers": "https://itunes.apple.com/search?term=hello&limit=1",
  "the cover file": "https://is1-ssl.mzstatic.com/",
  "video details": "https://www.youtube.com/robots.txt",
  "channel photos": "https://yt3.ggpht.com/",
  "free Whisper": "https://huggingface.co/robots.txt",
};
await Promise.all(
  Object.entries(SITES).map(async ([use, address]) => {
    const reached = await fetch(address, { signal: globalThis.AbortSignal.timeout(15000) }).then(
      () => true,
      () => false
    );
    note(reached ? "ok" : "warn", new URL(address).host, reached ? use : `not reachable, used for ${use}`);
  })
);

console.log(lines.join("\n"));
console.log(
  lines.some((line) => line.startsWith("stop"))
    ? "Not ready. Fix the lines that say stop."
    : "Ready to make a video."
);

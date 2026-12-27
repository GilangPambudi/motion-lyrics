import { mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { browserOptions } from "./lib/browser.mjs";
import { durationOf, framesOf } from "./lib/media.mjs";
import { fromRoot, relative } from "./lib/paths.mjs";
import { contactSheet } from "./lib/png.mjs";

const args = process.argv.slice(2);
const draft = args.includes("--draft");
const [id] = args.filter((arg) => !arg.startsWith("--"));
if (!id) {
  console.error("Usage: node scripts/render.mjs <CompositionId> [--draft]");
  process.exit(1);
}

os.setPriority(os.constants.priority.PRIORITY_LOW);
const NAMES = { ios: "ios", oneui: "oneui", macos: "landscape", windows: "windows" };
const browser = browserOptions();
const serveUrl = await bundle({ entryPoint: fromRoot("src", "index.ts") });
const composition = await selectComposition({ serveUrl, id, ...browser });
const { slug, platform } = composition.props.project;

const out = fromRoot("out");
const archive = path.join(out, "archive");
mkdirSync(archive, { recursive: true });
const base = `${slug}-${NAMES[platform]}-${draft ? "draft" : "1080p"}`;
const versionOf = (name) =>
  name.startsWith(`${base}-v`) && name.endsWith(".mp4")
    ? Number(name.slice(base.length + 2, -4)) || 0
    : 0;
const older = readdirSync(out).filter(versionOf);
const version = Math.max(0, ...older.map(versionOf), ...readdirSync(archive).map(versionOf)) + 1;
const target = path.join(out, `${base}-v${version}.mp4`);
const partial = path.join(out, `${base}-v${version}.part.mp4`);

const spare = Math.floor(os.freemem() / 1.2e9);
const concurrency = Math.max(1, Math.min(4, spare, Math.floor(os.availableParallelism() / 2) || 1));
const began = Date.now();
let shown = -1;
try {
  await renderMedia({
    serveUrl,
    composition,
    codec: "h264",
    crf: draft ? 28 : 16,
    scale: draft ? 0.5 : 1,
    imageFormat: "jpeg",
    audioBitrate: "320k",
    concurrency,
    timeoutInMilliseconds: 300000,
    outputLocation: partial,
    logLevel: "error",
    onProgress: ({ progress }) => {
      const percent = Math.floor(progress * 100);
      if (percent >= shown + 10 && percent < 100) {
        shown = percent - (percent % 10);
        const left = Math.round(((Date.now() - began) / progress) * (1 - progress) / 1000);
        console.log(percent ? `${shown}% done, about ${left} s left` : "Rendering started");
      }
    },
    ...browser,
  });
} catch (error) {
  rmSync(partial, { force: true });
  console.error(`The render stopped: ${error.message}`);
  process.exit(1);
}

const wanted = composition.durationInFrames / composition.fps;
const length = durationOf(partial);
if (Math.abs(length - wanted) > 0.3) {
  console.error(`The video is ${length} s long instead of ${wanted} s. It stays at ${relative(partial)}.`);
  process.exit(1);
}
renameSync(partial, target);
for (const name of older) renameSync(path.join(out, name), path.join(archive, name));

const frames = mkdtempSync(path.join(os.tmpdir(), "motion-lyrics-"));
const sheet = path.join(out, "stills", id, "video.png");
try {
  const wide = composition.width > composition.height;
  mkdirSync(path.dirname(sheet), { recursive: true });
  writeFileSync(sheet, contactSheet(framesOf(target, frames), wide ? 5 : 8, wide ? 384 : 216));
} finally {
  rmSync(frames, { recursive: true, force: true });
}
console.log(`Finished: ${relative(target)} (${length.toFixed(1)} s, ${Math.round((Date.now() - began) / 1000)} s to render)\nCheck: ${relative(sheet)} (one picture per second of the video)`);

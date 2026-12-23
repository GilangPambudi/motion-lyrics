import { Buffer } from "node:buffer";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { ensureBrowser, openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const [id, ...requested] = process.argv.slice(2);
if (!id) {
  console.error("Usage: node scripts/stills.mjs <CompositionId> [frame ...]");
  process.exit(1);
}

os.setPriority(os.constants.priority.PRIORITY_LOW);
const root = fileURLToPath(new URL("..", import.meta.url));
const out = path.join(root, "out", "stills", id);
mkdirSync(out, { recursive: true });

await ensureBrowser();
const serveUrl = await bundle({ entryPoint: path.join(root, "src", "index.ts") });
const puppeteerInstance = await openBrowser("chrome");
const composition = await selectComposition({ serveUrl, id, puppeteerInstance });
const frames = requested.length
  ? requested.map(Number)
  : Array.from({ length: Math.floor(composition.durationInFrames / 30) }, (_, i) => i * 30 + 15);

const pictures = [];
for (const frame of frames) {
  const { buffer } = await renderStill({
    serveUrl,
    composition,
    frame,
    scale: 0.3,
    puppeteerInstance,
  });
  writeFileSync(path.join(out, `${String(frame).padStart(4, "0")}.png`), buffer);
  pictures.push(buffer);
}
await puppeteerInstance.close({ silent: true });

const columns = Math.min(composition.width > composition.height ? 5 : 10, frames.length);
const sheet = path.join(out, "sheet.png");
execFileSync(
  "ffmpeg",
  [
    "-v", "error", "-y", "-f", "image2pipe", "-c:v", "png", "-i", "-",
    "-vf", `scale=${composition.width > composition.height ? 360 : 190}:-1,tile=${columns}x${Math.ceil(frames.length / columns)}`,
    "-frames:v", "1", sheet,
  ],
  { input: Buffer.concat(pictures) }
);
console.log(`${frames.length} stills in ${out}\nContact sheet: ${sheet}\nFrames: ${frames.join(" ")}`);
process.exit(0);

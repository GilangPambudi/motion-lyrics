import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { browserOptions } from "./lib/browser.mjs";
import { fromRoot } from "./lib/paths.mjs";
import { contactSheet } from "./lib/png.mjs";

const [id, ...requested] = process.argv.slice(2);
if (!id) {
  console.error("Usage: node scripts/stills.mjs <CompositionId> [frame ...]");
  process.exit(1);
}

os.setPriority(os.constants.priority.PRIORITY_LOW);
const out = fromRoot("out", "stills", id);
mkdirSync(out, { recursive: true });

const browser = browserOptions();
const serveUrl = await bundle({ entryPoint: fromRoot("src", "index.ts") });
const composition = await selectComposition({ serveUrl, id, ...browser });
const frames = requested.length
  ? requested.map(Number)
  : Array.from({ length: Math.floor(composition.durationInFrames / 30) }, (_, i) => i * 30 + 15);
if (!requested.length) {
  for (const name of readdirSync(out)) {
    if (/^\d+\.png$/.test(name)) rmSync(path.join(out, name));
  }
}

const pictures = [];
const queue = frames.map((frame, i) => ({ frame, i }));
await Promise.all(
  Array.from({ length: Math.min(3, os.availableParallelism(), frames.length) }, async () => {
    const puppeteerInstance = await openBrowser("chrome", browser);
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { buffer } = await renderStill({
        serveUrl,
        composition,
        frame: job.frame,
        scale: 0.4,
        puppeteerInstance,
        timeoutInMilliseconds: 120000,
        ...browser,
      });
      writeFileSync(path.join(out, `${String(job.frame).padStart(4, "0")}.png`), buffer);
      pictures[job.i] = buffer;
    }
    await puppeteerInstance.close({ silent: true });
  })
);

const wide = composition.width > composition.height;
const columns = Math.min(wide ? 5 : 8, frames.length);
const sheet = path.join(out, requested.length ? "chosen.png" : "sheet.png");
writeFileSync(sheet, contactSheet(pictures, columns, wide ? 384 : 216));
console.log(`${frames.length} stills in ${out}\nContact sheet: ${sheet}\nFrames: ${frames.join(" ")}`);

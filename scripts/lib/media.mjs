import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import process from "node:process";
import { fromRoot } from "./paths.mjs";

const bundled = (name) => [
  process.execPath,
  [fromRoot("node_modules", "@remotion", "cli", "remotion-cli.js"), name],
];
const installed = (name) =>
  spawnSync(name, ["-version"], { stdio: "ignore" }).status === 0;
const commands = {};
const command = (name) =>
  (commands[name] ??= installed(name) ? [name, []] : bundled(name));

export const usesBundledFfmpeg = () => command("ffmpeg")[0] !== "ffmpeg";

const run = (name, args) => {
  const [file, prefix] = command(name);
  return execFileSync(file, [...prefix, ...args], {
    cwd: fromRoot(),
    maxBuffer: 1 << 28,
    stdio: ["ignore", "pipe", "pipe"],
  });
};
export const ffmpeg = (args) => run("ffmpeg", ["-v", "error", "-y", ...args]);

export const durationOf = (file) =>
  Number(
    run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path.resolve(file)])
      .toString()
      .trim()
      .split(/\s+/)
      .pop()
  );

export const framesOf = (file, folder) => {
  ffmpeg(["-i", path.resolve(file), "-r", "1", "-an", path.join(folder, "%04d.png")]);
  return readdirSync(folder)
    .filter((name) => name.endsWith(".png"))
    .sort()
    .map((name) => readFileSync(path.join(folder, name)));
};

export const cutAudio = (file, target, from = 0, length) =>
  ffmpeg([
    "-ss", String(from),
    "-i", path.resolve(file),
    ...(length ? ["-t", String(length)] : []),
    "-vn", "-c:a", "libmp3lame", "-b:a", "320k",
    path.resolve(target),
  ]);

export const samplesOf = (file, rate, from = 0, length) => {
  if (!existsSync(file)) throw new Error(`${file} does not exist.`);
  const folder = mkdtempSync(path.join(os.tmpdir(), "motion-lyrics-"));
  const wav = path.join(folder, "audio.wav");
  try {
    ffmpeg([
      "-ss", String(from),
      "-i", path.resolve(file),
      ...(length ? ["-t", String(length)] : []),
      "-vn", "-ac", "1", "-ar", String(rate), "-c:a", "pcm_s16le",
      wav,
    ]);
    const bytes = readFileSync(wav);
    const start = bytes.indexOf("data", 12, "latin1") + 8;
    const samples = new Float32Array(Math.floor((bytes.length - start) / 2));
    for (let i = 0; i < samples.length; i++) {
      samples[i] = bytes.readInt16LE(start + i * 2) / 32768;
    }
    return { samples, wav: bytes };
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

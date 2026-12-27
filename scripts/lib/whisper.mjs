import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { samplesOf } from "./media.mjs";
import { alignToVoice } from "./onsets.mjs";
import { TOOLS } from "./paths.mjs";

const VERSION = "4.3.2";
const MODEL = "onnx-community/whisper-large-v3-turbo_timestamped";
const folder = path.join(TOOLS, "whisper");
const library = path.join(folder, "node_modules", "@huggingface", "transformers");

const install = () => {
  if (existsSync(library)) return;
  console.error("Installing the free Whisper, once.");
  mkdirSync(folder, { recursive: true });
  writeFileSync(path.join(folder, "package.json"), '{"private":true}\n');
  const { status } = spawnSync(
    "npm",
    ["install", "--no-audit", "--no-fund", "--loglevel=error", `@huggingface/transformers@${VERSION}`],
    { cwd: folder, stdio: ["ignore", 2, 2], shell: process.platform === "win32" }
  );
  if (status !== 0) throw new Error("The free Whisper could not be installed.");
};

export const localWords = async (clip, language, from, length) => {
  install();
  const { env, pipeline } = await import(
    pathToFileURL(path.join(library, "dist", "transformers.node.mjs")).href
  );
  env.cacheDir = path.join(folder, "models");
  let shown = existsSync(path.join(env.cacheDir, MODEL)) ? 100 : -1;
  const transcribe = await pipeline("automatic-speech-recognition", MODEL, {
    dtype: { encoder_model: "q4", decoder_model_merged: "q4" },
    progress_callback: ({ status, progress }) => {
      const step = Math.floor((progress ?? 0) / 25) * 25;
      if (status === "progress_total" && step > shown) {
        shown = step;
        console.error(`Downloading the speech model (about 730 MB), once: ${step}%`);
      }
    },
  });
  const { samples } = samplesOf(clip, 16000, from, length);
  const { chunks } = await transcribe(samples, {
    language,
    task: "transcribe",
    return_timestamps: "word",
    chunk_length_s: 30,
    stride_length_s: 5,
  });
  const words = chunks.map(({ text, timestamp: [start, end] }) => ({
    word: text.trim(),
    start,
    end: end ?? start,
  }));
  return alignToVoice(words, samples);
};

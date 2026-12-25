import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import process from "node:process";

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const { status } = spawnSync(process.execPath, process.argv.slice(1), {
    stdio: "inherit",
    env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" },
  });
  process.exit(status ?? 1);
}

const [clip, language, lyricsFile, from = "0", length] = process.argv.slice(2);
if (!clip || !language) {
  console.error(
    "Usage: node scripts/transcribe.mjs <clip> <language> [lyrics.txt or -] [startSec] [lengthSec]"
  );
  process.exit(1);
}

const envFile = new URL("../.env", import.meta.url);
const saved = existsSync(envFile)
  ? /^GROQ_API_KEY=["']?([^"'\r\n]+)/m.exec(readFileSync(envFile, "utf8"))?.[1]
  : undefined;
const key = process.env.GROQ_API_KEY || saved?.trim();

const flac = execFileSync(
  "ffmpeg",
  [
    "-v", "error", "-ss", from, ...(length ? ["-t", length] : []), "-i", clip,
    "-vn", "-ac", "1", "-ar", "16000", "-f", "flac", "-",
  ],
  { maxBuffer: 1 << 28 }
);

const form = new FormData();
form.set("file", new Blob([flac], { type: "audio/flac" }), "clip.flac");
form.set("model", "whisper-large-v3");
form.set("response_format", "verbose_json");
form.set("temperature", "0");
form.set("timestamp_granularities[]", "word");
form.set("language", language);
if (lyricsFile && lyricsFile !== "-") {
  form.set("prompt", readFileSync(lyricsFile, "utf8").replace(/\s+/g, " ").trim());
}

const response = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
  method: "POST",
  headers: key ? { Authorization: `Bearer ${key}` } : {},
  body: form,
});
const result = await response.json();
if (!response.ok) {
  console.error(`Groq answered ${response.status}: ${result.error?.message ?? "unknown error"}`);
  process.exit(1);
}
for (const { word, start, end } of result.words ?? []) {
  const offset = Number(from);
  console.log(`${(start + offset).toFixed(2)}\t${(end + offset).toFixed(2)}\t${word}`);
}

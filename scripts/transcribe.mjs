import { Blob } from "node:buffer";
import { existsSync, readFileSync } from "node:fs";
import process from "node:process";
import "./lib/net.mjs";
import { samplesOf } from "./lib/media.mjs";
import { fromRoot } from "./lib/paths.mjs";
import { localWords } from "./lib/whisper.mjs";

const args = process.argv.slice(2);
const forced = args.includes("--local");
const [clip, language, lyricsFile, from = "0", length] = args.filter((arg) => arg !== "--local");
if (!clip || !language) {
  console.error(
    "Usage: node scripts/transcribe.mjs <clip> <language> [lyrics.txt or -] [startSec] [lengthSec] [--local]"
  );
  process.exit(1);
}

const saved = existsSync(fromRoot(".env"))
  ? /^GROQ_API_KEY=["']?([^"'\r\n]+)/m.exec(readFileSync(fromRoot(".env"), "utf8"))?.[1]
  : undefined;
const key = process.env.GROQ_API_KEY || saved?.trim();

const groqWords = async () => {
  const { wav } = samplesOf(clip, 16000, from, length);
  const form = new FormData();
  form.set("file", new Blob([wav], { type: "audio/wav" }), "clip.wav");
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
    throw new Error(`${response.status}: ${result.error?.message ?? "unknown error"}`);
  }
  return result.words ?? [];
};

let words;
if (!forced && (key || process.env.HTTPS_PROXY)) {
  words = await groqWords().catch((error) => {
    console.error(`Groq did not work (${error.message}). Using the free Whisper on this computer.`);
    return undefined;
  });
}
words ??= await localWords(clip, language, from, length);

for (const { word, start, end } of words) {
  const offset = Number(from);
  console.log(`${(start + offset).toFixed(2)}\t${(end + offset).toFixed(2)}\t${word}`);
}

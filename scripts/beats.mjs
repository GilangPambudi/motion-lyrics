import { execFileSync } from "node:child_process";
import process from "node:process";

const [clip] = process.argv.slice(2);
if (!clip) {
  console.error("Usage: node scripts/beats.mjs <clip>");
  process.exit(1);
}

const RATE = 8000;
const HOP = 80;
const WINDOW = 240;

const load = (filter) => {
  const raw = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", clip, "-vn", "-af", filter, "-ac", "1", "-ar", String(RATE), "-f", "f32le", "-"],
    { maxBuffer: 1 << 28 }
  );
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
};

const rises = (samples) => {
  const energy = [];
  for (let i = 0; i + WINDOW < samples.length; i += HOP) {
    let sum = 0;
    for (let j = 0; j < WINDOW; j++) {
      sum += samples[i + j] ** 2;
    }
    energy.push(Math.log(1e-5 + sum / WINDOW));
  }
  return energy.map((value, i) => Math.max(0, value - (energy[i - 3] ?? value)));
};

const peaks = (curve) => {
  const mean = curve.reduce((a, b) => a + b, 0) / curve.length;
  return curve
    .map((value, i) => ({ value, i }))
    .filter(
      ({ value, i }) =>
        value > 2.5 * mean && value === Math.max(...curve.slice(Math.max(0, i - 5), i + 6))
    )
    .map(({ i }) => ((i * HOP) / RATE).toFixed(2));
};

const bass = rises(load("lowpass=f=110,lowpass=f=110"));
let best = { score: 0, bpm: 0, first: 0 };
for (let bpm = 80; bpm <= 180; bpm += 0.25) {
  const period = (60 * RATE) / HOP / bpm;
  for (let offset = 0; offset < period; offset++) {
    let sum = 0;
    let count = 0;
    for (let at = offset; at < bass.length; at += period) {
      sum += bass[Math.round(at)] ?? 0;
      count++;
    }
    if (sum / count > best.score) {
      best = { score: sum / count, bpm, first: (offset * HOP) / RATE };
    }
  }
}

console.log(`bpm\t${best.bpm} (could also be half or double), first beat ${best.first.toFixed(2)} s`);
console.log(`bass\t${peaks(bass).join(" ")}`);
console.log(`voice\t${peaks(rises(load("highpass=f=900,lowpass=f=2600"))).join(" ")}`);

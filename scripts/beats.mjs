import process from "node:process";
import { samplesOf } from "./lib/media.mjs";

const [clip] = process.argv.slice(2);
if (!clip) {
  console.error("Usage: node scripts/beats.mjs <clip>");
  process.exit(1);
}

const RATE = 8000;
const HOP = 80;
const WINDOW = 240;

const { samples: song } = samplesOf(clip, RATE);

const filter = (samples, type, frequency) => {
  const w = (2 * Math.PI * frequency) / RATE;
  const alpha = Math.sin(w) / Math.SQRT2;
  const cos = Math.cos(w);
  const side = type === "low" ? (1 - cos) / 2 : (1 + cos) / 2;
  const middle = type === "low" ? 1 - cos : -(1 + cos);
  const scale = 1 + alpha;
  const out = new Float32Array(samples.length);
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  for (let i = 0; i < samples.length; i++) {
    const x = samples[i];
    const y = (side * x + middle * x1 + side * x2 + 2 * cos * y1 - (1 - alpha) * y2) / scale;
    [x2, x1, y2, y1] = [x1, x, y1, y];
    out[i] = y;
  }
  return out;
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

const bass = rises(filter(filter(song, "low", 110), "low", 110));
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
console.log(`voice\t${peaks(rises(filter(filter(song, "high", 900), "low", 2600))).join(" ")}`);

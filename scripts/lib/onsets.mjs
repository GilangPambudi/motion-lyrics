const SIZE = 512;
const HOP = 160;
const RATE = 16000;
const LOW = Math.round((300 * SIZE) / RATE);
const HIGH = Math.round((5000 * SIZE) / RATE);

const spectrum = (samples, at) => {
  const re = new Float64Array(SIZE);
  const im = new Float64Array(SIZE);
  for (let i = 0, j = 0; i < SIZE; i++) {
    re[j] = (samples[at + i] ?? 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / SIZE));
    let bit = SIZE >> 1;
    while (bit && j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j |= bit;
  }
  for (let span = 2; span <= SIZE; span <<= 1) {
    for (let k = 0; k < span / 2; k++) {
      const cos = Math.cos((-2 * Math.PI * k) / span);
      const sin = Math.sin((-2 * Math.PI * k) / span);
      for (let i = k; i < SIZE; i += span) {
        const j = i + span / 2;
        const x = re[j] * cos - im[j] * sin;
        const y = re[j] * sin + im[j] * cos;
        re[j] = re[i] - x;
        im[j] = im[i] - y;
        re[i] += x;
        im[i] += y;
      }
    }
  }
  return Array.from({ length: HIGH - LOW }, (_, i) =>
    Math.log1p(20 * Math.hypot(re[i + LOW], im[i + LOW]))
  );
};

const onsetCurve = (samples) => {
  const rows = [];
  for (let at = 0; at + SIZE < samples.length; at += HOP) rows.push(spectrum(samples, at));
  const curve = rows.map((row, i) =>
    i < 3 ? 0 : row.reduce((sum, value, k) => sum + Math.max(0, value - rows[i - 3][k]), 0) / row.length
  );
  return (seconds) => curve[Math.round((seconds * RATE - SIZE / 2) / HOP)] ?? 0;
};

const STEP = 0.02;
const BACK = 0.6;
const AHEAD = 0.1;
const LATE = 0.2;
const MIN_GAP = 0.08;

export const alignToVoice = (words, samples) => {
  if (!words.length) return words;
  const strength = onsetCurve(samples);
  const layers = [];
  for (const { start } of words) {
    const before = layers[layers.length - 1];
    const layer = [];
    for (let at = Math.max(0, start - BACK); at <= start + AHEAD; at += STEP) {
      let score = before ? -Infinity : 0;
      let from = -1;
      before?.forEach((option, i) => {
        if (option.at <= at - MIN_GAP && option.score > score) {
          score = option.score;
          from = i;
        }
      });
      if (score > -Infinity) {
        layer.push({ at, from, score: score + strength(at) - Math.abs(at - (start - LATE)) });
      }
    }
    if (!layer.length) return words;
    layers.push(layer);
  }
  let pick = layers[layers.length - 1].reduce((best, { score }, i, all) => (score > all[best].score ? i : best), 0);
  const starts = [];
  for (let i = layers.length - 1; i >= 0; i--) {
    starts[i] = layers[i][pick].at;
    pick = layers[i][pick].from;
  }
  return words.map((word, i) => ({ ...word, start: starts[i], end: Math.max(word.end, starts[i]) }));
};

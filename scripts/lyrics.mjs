import { spawnSync } from "node:child_process";
import process from "node:process";
import { setTimeout as wait } from "node:timers/promises";
import { URLSearchParams } from "node:url";

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const { status } = spawnSync(process.execPath, process.argv.slice(1), {
    stdio: "inherit",
    env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" },
  });
  process.exit(status ?? 1);
}

const toSeconds = (value) =>
  value.split(":").reduce((total, part) => total * 60 + Number(part), 0);

const [artists, title, length, from = "0", to] = process.argv.slice(2);
if (!artists || !title || !length) {
  console.error(
    'Usage: node scripts/lyrics.mjs "<artist; other artist>" "<title>" <length of the linked recording> [from] [to]',
  );
  process.exit(1);
}

const TOLERANCE_SEC = 2;
const names = artists.split(";").map((name) => name.trim());
const duration = toSeconds(length);
const start = toSeconds(from);
const end = to ? toSeconds(to) : duration;

const plain = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/\s*[([](feat|ft|with)\b[^)\]]*[)\]]/gi, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

const deezerLines = async () => {
  const response = await fetch(
    `https://api.lrcmux.dev/get?${new URLSearchParams({
      artist: names.join(", "),
      title,
      duration: String(duration),
      level: "word",
      format: "json",
    })}`,
  ).catch(() => null);
  const body = response?.ok ? await response.json().catch(() => null) : null;
  if (
    !body?.lines?.some((line) => line.words?.length) ||
    Math.abs(body.track.duration - duration) > TOLERANCE_SEC ||
    body.lines.some((line) => line.start / 1000 > duration)
  ) {
    return null;
  }
  return body.lines;
};

const words = await deezerLines();
if (words) {
  console.error(
    "Word times found for a recording of this length. Compare them with the audio before use.",
  );
  for (const line of words) {
    const at = line.start / 1000;
    if (at < start - 1.5 || at >= end - 0.3) continue;
    console.log(
      `${(at - start).toFixed(2)}\t${line.text ?? line.words.map(({ text }) => text.trim()).join(" ")}`,
    );
    for (const word of line.words ?? []) {
      console.log(
        `\t${(word.start / 1000 - start).toFixed(2)}\t${word.text.trim()}`,
      );
    }
  }
  process.exit(0);
}

const search = async (params) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(
      `https://lrclib.net/api/search?${new URLSearchParams(params)}`,
    ).catch(() => null);
    const body = await response?.json().catch(() => null);
    if (Array.isArray(body)) return body;
    await wait(1000 * (attempt + 1));
  }
  throw new Error("LRCLIB did not answer");
};

const answers = await Promise.all([
  search({ artist_name: names[0], track_name: title }),
  search({ q: [title, ...names].join(" ") }),
]);
const records = [
  ...new Map(answers.flat().map((record) => [record.id, record])).values(),
].filter(
  (record) => record.syncedLyrics && plain(record.trackName) === plain(title),
);
const credited = (record) =>
  names.filter((name) =>
    plain(record.artistName + record.trackName).includes(plain(name)),
  ).length;
const linesOf = (record) =>
  record.syncedLyrics.split("\n").flatMap((row) => {
    const [, minutes, seconds, text] =
      /^\[(\d+):([\d.]+)\]\s*(.*)$/.exec(row) ?? [];
    return text ? [{ at: Number(minutes) * 60 + Number(seconds), text }] : [];
  });
const fitting = records.filter(
  (record) =>
    linesOf(record).every(({ at }) => at <= duration) &&
    credited(record) === names.length &&
    Math.abs(record.duration - duration) <= TOLERANCE_SEC,
);

if (!fitting.length) {
  const lengths = [
    ...new Set(records.map(({ duration }) => Math.round(duration))),
  ];
  console.error(
    `No synced lyrics for a recording of ${duration} s by ${names.join(" and ")}. Other lengths found: ${lengths.join(", ") || "none"}. Their times do not fit this recording.`,
  );
  process.exit(1);
}

const inRange = (record) =>
  linesOf(record).filter(({ at }) => at >= start - 1.5 && at < end - 0.3);
const sameWords = (a, b) =>
  plain(
    inRange(a)
      .map(({ text }) => text)
      .join(" "),
  ) ===
  plain(
    inRange(b)
      .map(({ text }) => text)
      .join(" "),
  );

const ranked = fitting
  .map((record) => ({
    record,
    votes: fitting.filter((other) => sameWords(record, other)).length,
  }))
  .sort(
    (a, b) =>
      b.votes - a.votes ||
      Math.abs(a.record.duration - duration) -
        Math.abs(b.record.duration - duration),
  );
const { record, votes } = ranked[0];

console.error(
  `LRCLIB ${record.id}: ${record.artistName} - ${record.trackName}, ${record.duration} s. ${votes} of ${fitting.length} records of this length have the same words in this range. Compare them with the audio before use.`,
);
for (const { at, text } of inRange(record)) {
  console.log(`${(at - start).toFixed(2)}\t${text}`);
}

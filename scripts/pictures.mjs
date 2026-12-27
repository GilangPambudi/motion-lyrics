import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { setTimeout as wait } from "node:timers/promises";
import { URLSearchParams } from "node:url";
import { plain, toClock, toSeconds } from "./lib/net.mjs";
import { checkSlug, fromRoot, relative } from "./lib/paths.mjs";

const [slug, artist, title, length, videoId] = process.argv.slice(2);
if (!slug || !artist || !title) {
  console.error(
    'Usage: node scripts/pictures.mjs <slug> "<artist>" "<title>" [length of the full song] [YouTube video id]'
  );
  process.exit(1);
}
checkSlug(slug);

const folder = fromRoot("public", "projects", slug);
mkdirSync(folder, { recursive: true });
const get = async (address, options) => {
  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await fetch(address, options).catch(() => null);
    if (response?.ok) return response;
    await wait(1000 * (attempt + 1));
  }
  throw new Error(`${new URL(address).host} did not answer`);
};
const save = async (address, name) => {
  const file = path.join(folder, name);
  writeFileSync(file, new Uint8Array(await (await get(address)).arrayBuffer()));
  return relative(file);
};

const songsIn = async (country) => {
  const address = `https://itunes.apple.com/search?${new URLSearchParams({
    media: "music",
    entity: "song",
    limit: "25",
    country,
    term: `${artist} ${title}`,
  })}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const answer = await (await get(address)).json().catch(() => null);
    if (answer) return answer.results;
    await wait(1500 * (attempt + 1));
  }
  return [];
};

const cover = async () => {
  const wanted = length ? toSeconds(length) : undefined;
  const distance = ({ trackTimeMillis }) =>
    wanted ? Math.abs(trackTimeMillis / 1000 - wanted) : 0;
  for (const country of ["US", "ID", "GB", "JP", "KR"]) {
    const [match] = (await songsIn(country))
      .filter(
        ({ artistName, trackName }) =>
          plain(artistName).includes(plain(artist)) && plain(trackName) === plain(title)
      )
      .sort((a, b) => Math.round(distance(a) / 3) - Math.round(distance(b) / 3));
    if (match) {
      const file = await save(match.artworkUrl100.replace("100x100", "1000x1000"), "cover.jpg");
      return {
        file,
        album: match.collectionName,
        released: match.releaseDate.slice(0, 10),
        length: match.trackTimeMillis / 1000,
      };
    }
  }
  throw new Error("no song by this artist with this title");
};

const pageData = async (address) => {
  const html = await (
    await get(address, { headers: { "accept-language": "en-US", cookie: "SOCS=CAI" } })
  ).text();
  const data = /var ytInitialData = (\{.*?\});<\/script>/s.exec(html)?.[1];
  if (!data) throw new Error("YouTube did not show the page");
  return { html, data: JSON.parse(data) };
};
const textOf = (value) =>
  value?.simpleText ?? value?.content ?? value?.runs?.map(({ text }) => text).join("");
const findAll = (value, key, found = []) => {
  if (value && typeof value === "object") {
    if (key in value) found.push(value[key]);
    for (const inner of Object.values(value)) findAll(inner, key, found);
  }
  return found;
};

const AGE = { y: "yr", mo: "mo", w: "wk", d: "days", h: "hr" };
const short = (value) => {
  if (!value || /[KMB]$/i.test(value)) return value;
  const count = Number(String(value).replace(/\D/g, ""));
  const [size, unit] = [[1e9, "B"], [1e6, "M"], [1e3, "K"]].find(([limit]) => count >= limit) ?? [1, ""];
  const amount = count / size;
  return `${amount < 10 ? Math.floor(amount * 10) / 10 : Math.floor(amount)}${unit}`;
};

const video = async () => {
  let id = videoId;
  let found;
  if (!id) {
    const { data } = await pageData(
      `https://www.youtube.com/results?${new URLSearchParams({ search_query: `${artist} ${title} official video` })}`
    );
    const candidates = findAll(data, "videoRenderer")
      .slice(0, 8)
      .map((item) => ({
        id: item.videoId,
        title: textOf(item.title),
        channel: textOf(item.ownerText),
        length: textOf(item.lengthText),
        views: textOf(item.shortViewCountText),
      }));
    found = candidates.find(({ channel }) => plain(channel ?? "").startsWith(plain(artist)));
    id = found?.id;
    if (!id) return { candidates, note: "No official channel found. Pick one and run again with its id." };
  }
  const { html, data } = await pageData(`https://www.youtube.com/watch?v=${id}`);
  const seconds = Number(/"lengthSeconds":"(\d+)"/.exec(html)?.[1]);
  const likes = /"accessibilityText":"[^"]*?([\d,]+) other people"/.exec(html)?.[1] ?? /"likeCount":"?(\d+)/.exec(html)?.[1];
  const comments = findAll(data, "commentsEntryPointHeaderRenderer").map(({ commentCount }) => textOf(commentCount))[0];
  const [owner] = findAll(data, "videoOwnerRenderer");
  const [info] = findAll(data, "videoPrimaryInfoRenderer");
  const photo = owner?.thumbnail?.thumbnails?.at(-1)?.url;
  return {
    id,
    title: textOf(info?.title),
    views: textOf(findAll(info, "shortViewCount")[0]),
    length: Number.isFinite(seconds) ? toClock(seconds) : found?.length,
    likes: short(likes),
    comments: short(comments),
    published: textOf(info?.relativeDateText)?.replace(/^(\d+)\s*(yr?|mo|w|d|h)\w*\.? ago$/, (_, count, unit) => `${count} ${AGE[unit[0] === "m" ? "mo" : unit[0]]} ago`),
    channel: textOf(owner?.title),
    handle: findAll(owner, "canonicalBaseUrl").find((address) => address.startsWith("/@"))?.slice(1),
    subscribers: textOf(owner?.subscriberCountText),
    photo: photo ? await save(photo.replace(/=s\d+/, "=s800"), "channel.jpg") : undefined,
  };
};

const answer = async (task) => task().catch((error) => ({ missing: error.message }));
console.log(JSON.stringify({ cover: await answer(cover), video: await answer(video) }, null, 2));

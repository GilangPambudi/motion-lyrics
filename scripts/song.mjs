import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { toClock, toSeconds } from "./lib/net.mjs";
import { cutAudio, durationOf } from "./lib/media.mjs";
import { checkSlug, fromRoot, relative, TOOLS } from "./lib/paths.mjs";

const [source, slug, from, to] = process.argv.slice(2);
if (!source || !slug) {
  console.error(
    'Usage: node scripts/song.mjs "<file or link>" <slug> [from] [to]\nWithout a range it only fetches the song and prints its length.'
  );
  process.exit(1);
}

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const downloader = async () => {
  if (spawnSync("yt-dlp", ["--version"], { stdio: "ignore" }).status === 0) return "yt-dlp";
  const name = {
    win32: "yt-dlp.exe",
    darwin: "yt-dlp_macos",
    linux: process.arch === "arm64" ? "yt-dlp_linux_aarch64" : "yt-dlp_linux",
  }[process.platform];
  const file = path.join(TOOLS, name);
  if (!existsSync(file)) {
    console.error("Downloading yt-dlp, once.");
    const response = await fetch(`https://github.com/yt-dlp/yt-dlp/releases/latest/download/${name}`);
    if (!response.ok) throw new Error(`yt-dlp could not be downloaded (${response.status}).`);
    mkdirSync(TOOLS, { recursive: true });
    writeFileSync(`${file}.part`, new Uint8Array(await response.arrayBuffer()));
    chmodSync(`${file}.part`, 0o755);
    renameSync(`${file}.part`, file);
  }
  return file;
};

const download = async (link, folder) => {
  const known = readdirSync(folder).find((name) => name.startsWith("song."));
  if (known) return path.join(folder, known);
  const video = /[?&]v=([\w-]{11})/.exec(link)?.[1];
  const output = execFileSync(
    await downloader(),
    [
      "--no-playlist", "--no-warnings", "--no-simulate", "--quiet",
      "--js-runtimes", `node:${process.execPath}`,
      "-f", "bestaudio[ext=m4a]/bestaudio/best",
      "-o", path.join(folder, "song.%(ext)s"),
      "--print", "after_move:%(title)s\t%(artist,channel)s\t%(filepath)s",
      video ? `https://www.youtube.com/watch?v=${video}` : link,
    ],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
  );
  const [title, artist, file] = output.trim().split("\n").pop().split("\t");
  console.log(`title\t${title}\nartist\t${artist}`);
  return file;
};

try {
  checkSlug(slug);
  const folder = fromRoot("tmp", slug);
  mkdirSync(folder, { recursive: true });
  const isLink = /^https?:\/\//.test(source);
  if (!isLink && !existsSync(source)) fail(`The file ${source} does not exist.`);
  const song = isLink ? await download(source, folder) : path.resolve(source);
  const length = durationOf(song);
  if (!(length > 0)) fail("This file has no sound that can be read.");
  console.log(`file\t${song.startsWith(fromRoot()) ? relative(song) : song}\nlength\t${length.toFixed(2)} (${toClock(length)})`);

  if (from !== undefined) {
    const start = toSeconds(from);
    const end = to === undefined ? length : Math.min(toSeconds(to), length);
    if (!(start >= 0 && end > start)) fail(`The range ${from} to ${to ?? "the end"} does not fit this song.`);
    const target = fromRoot("public", "projects", slug, "audio.mp3");
    mkdirSync(path.dirname(target), { recursive: true });
    cutAudio(song, target, start, end - start);
    console.log(`clip\t${relative(target)}\nclip length\t${durationOf(target).toFixed(2)}`);
  }
} catch (error) {
  const reason = String(error.stderr ?? "").trim().split("\n").pop() || error.message;
  fail(`The song could not be fetched: ${reason}\nAsk the user for the song file instead.`);
}

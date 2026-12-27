import { spawnSync } from "node:child_process";
import process from "node:process";

if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
  const { status } = spawnSync(process.execPath, process.argv.slice(1), {
    stdio: "inherit",
    env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" },
  });
  process.exit(status ?? 1);
}

export const toSeconds = (value) =>
  String(value)
    .split(":")
    .reduce((total, part) => total * 60 + Number(part), 0);

export const toClock = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

export const plain = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/\s*[([](feat|ft|with)\b[^)\]]*[)\]]/gi, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "");

import { spawn } from "node:child_process";
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import process from "node:process";
import { build } from "esbuild";
import { checkSlug, fromRoot, relative } from "./lib/paths.mjs";

const args = process.argv.slice(2);
const quiet = args.includes("--no-open");
const [slug] = args.filter((arg) => !arg.startsWith("--"));
const data = slug && fromRoot("projects", checkSlug(slug), "data.ts");
if (!data || !existsSync(data)) {
  console.error("Usage: node scripts/editor.mjs <slug> [--no-open]");
  process.exit(1);
}
const timingFile = path.join(path.dirname(data), "timing.json");
const readTiming = () =>
  existsSync(timingFile) ? JSON.parse(readFileSync(timingFile, "utf8")) : {};

const { outputFiles } = await build({
  stdin: {
    contents: `
      import React from "react";
      import { createRoot } from "react-dom/client";
      import { Editor } from "./src/editor/Editor";
      import "./src/editor/editor.css";
      import * as songs from ${JSON.stringify(`./projects/${slug}/data`)};
      const saved = await (await fetch("/api/timing")).json();
      createRoot(document.getElementById("root")).render(
        <Editor projects={Object.values(songs)} saved={saved} />
      );`,
    loader: "tsx",
    resolveDir: fromRoot(),
  },
  bundle: true,
  write: false,
  outdir: "editor",
  format: "esm",
  jsx: "automatic",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "error",
});
const built = Object.fromEntries(
  outputFiles.map(({ path: name, contents }) => [path.extname(name), contents])
);
const page = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>motion-lyrics</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/editor.css"></head><body><div id="root"></div><script type="module" src="/editor.js"></script></body></html>`;

const TYPES = {
  ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".ogg": "audio/ogg", ".wav": "audio/wav",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf",
};
const PUBLIC = fromRoot("public");

const sendFile = (request, response, file) => {
  const { size } = statSync(file);
  const [, first, last] = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "") ?? [];
  const start = first ? Number(first) : 0;
  const end = last ? Math.min(Number(last), size - 1) : size - 1;
  if (start > end) return response.writeHead(416, { "content-range": `bytes */${size}` }).end();
  response.writeHead(first ? 206 : 200, {
    "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
    "content-length": end - start + 1,
    "accept-ranges": "bytes",
    ...(first && { "content-range": `bytes ${start}-${end}/${size}` }),
  });
  createReadStream(file, { start, end }).pipe(response);
};

const readBody = async (request) => {
  let body = "";
  for await (const part of request) {
    body += part;
    if (body.length > 1e6) throw new Error("too large");
  }
  return JSON.parse(body);
};

let render = { running: false, line: "" };
const startRender = (id) => {
  render = { running: true, line: "" };
  const child = spawn(process.execPath, [fromRoot("scripts", "render.mjs"), id], { cwd: fromRoot() });
  let problem = "";
  child.stdout.on("data", (text) => {
    for (const line of String(text).split("\n")) {
      if (/^\d+% done/.test(line)) render.line = line;
      const file = /^Finished: (\S+)/.exec(line)?.[1];
      if (file) render.file = file;
    }
  });
  child.stderr.on("data", (text) => {
    problem = String(text).trim().split("\n").pop() || problem;
  });
  child.on("close", (code) => {
    render = { ...render, running: false, ...(code !== 0 && { failed: true, line: problem }) };
    console.log(code === 0 ? `Video made: ${render.file}` : `The render failed: ${problem}`);
  });
};

const server = createServer(async (request, response) => {
  const json = (status, value) =>
    response.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(value));
  try {
    const { host, origin } = request.headers;
    if (!/^(localhost|127\.0\.0\.1):\d+$/.test(host ?? "") || (origin && origin !== `http://${host}`)) {
      return json(403, { error: "This page only works on this computer." });
    }
    const { pathname } = new URL(request.url, `http://${host}`);
    if (request.method === "POST") {
      const body = await readBody(request);
      if (pathname === "/api/timing") {
        if (!Object.values(body).every(Number.isFinite)) return json(400, { error: "bad times" });
        writeFileSync(timingFile, `${JSON.stringify(body, null, 2)}\n`);
        console.log(`Times saved: ${relative(timingFile)} (${Object.keys(body).length} changed)`);
        return json(200, {});
      }
      if (pathname === "/api/render" && /^[\w-]+$/.test(body.id)) {
        if (!render.running) startRender(body.id);
        return json(202, render);
      }
      return json(404, {});
    }
    if (pathname === "/api/timing") return json(200, readTiming());
    if (pathname === "/api/render") return json(200, render);
    if (pathname === "/") return response.writeHead(200, { "content-type": "text/html" }).end(page);
    if (pathname === "/editor.js") return response.writeHead(200, { "content-type": "text/javascript" }).end(built[".js"]);
    if (pathname === "/editor.css") return response.writeHead(200, { "content-type": "text/css" }).end(built[".css"]);
    const file = path.join(PUBLIC, decodeURIComponent(pathname));
    if (!file.startsWith(PUBLIC + path.sep) || !existsSync(file) || !statSync(file).isFile()) return json(404, {});
    sendFile(request, response, file);
  } catch (error) {
    json(400, { error: error.message });
  }
});

const listen = (port) => {
  server.once("error", (error) => {
    if (error.code !== "EADDRINUSE" || port > 4330) throw error;
    listen(port + 1);
  });
  server.listen(port, "127.0.0.1", () => {
    server.removeAllListeners("error");
    const address = `http://localhost:${port}`;
    console.log(`The preview page is open at ${address}\nKeep this running while the page is in use. Stop it with Ctrl+C.`);
    if (quiet) return;
    const [opener, rest] = {
      win32: ["cmd", ["/c", "start", "", address]],
      darwin: ["open", [address]],
    }[process.platform] ?? ["xdg-open", [address]];
    spawn(opener, rest, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  });
};
listen(4321);

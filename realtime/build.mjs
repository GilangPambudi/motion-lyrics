import { copyFileSync, cpSync, mkdirSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const path = (name) => fileURLToPath(new URL(name, import.meta.url));
const ASSETS = ["fonts/selawik", "icons/windows11", "icons/whatsapp"];

rmSync(path("dist"), { recursive: true, force: true });
mkdirSync(path("dist"));
await build({
  entryPoints: ["spotify.ts", "popup.ts", "stage.tsx"].map((name) => path(`src/${name}`)),
  outdir: path("dist"),
  bundle: true,
  minify: true,
  format: "iife",
  target: "chrome120",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "warning",
  plugins: [
    {
      name: "live-remotion",
      setup: ({ onResolve }) => {
        onResolve({ filter: /^remotion$/ }, () => ({ path: path("src/remotion.tsx") }));
      },
    },
  ],
});
copyFileSync(path("manifest.json"), path("dist/manifest.json"));
for (const name of ["stage.html", "stage.css", "popup.html", "ui.css", "fonts.css"]) {
  copyFileSync(path(`src/${name}`), path(`dist/${name}`));
}
for (const name of ["icons", "fonts"]) {
  cpSync(path(name), path(`dist/${name}`), { recursive: true });
}
for (const name of ASSETS) {
  cpSync(path(`../public/assets/${name}`), path(`dist/assets/${name}`), { recursive: true });
}
console.log(`Extension ready in ${path("dist")}`);

import { copyFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const path = (name) => fileURLToPath(new URL(name, import.meta.url));

mkdirSync(path("dist"), { recursive: true });
await build({
  entryPoints: ["youtube-music", "spotify", "relay", "background", "stage"].map((name) =>
    path(`src/${name}.ts`)
  ),
  outdir: path("dist"),
  bundle: true,
  format: "iife",
  target: "chrome120",
  logLevel: "warning",
});
copyFileSync(path("manifest.json"), path("dist/manifest.json"));
for (const name of ["stage.html", "stage.css"]) {
  copyFileSync(path(`src/${name}`), path(`dist/${name}`));
}
console.log(`Extension ready in ${path("dist")}`);

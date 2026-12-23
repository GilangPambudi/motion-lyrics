# motion-lyrics

Reusable Remotion v4 multi-UI kinetic lyric video engine, agent skill specification, and multi-song project workspace with a **Dual-Platform Architecture**.

The visual language escalates through seven synchronized digital-to-analog scenes—**Notes -> Google Search + Push Notification -> OLED iMessage -> Streaming Music Player -> 3D Ruled Notebook Paper -> 2026 YouTube Glass-Pill Search-to-Player -> Kinetic Typography Finale**—at `30fps` across two native **iOS 27 / macOS 27 Liquid Glass** OS targets:

- **Portrait 9:16 (`1080x1920`, `platform: "ios"`)**: A full iPhone in 3D with full-screen apps, a swipe between Notes and Safari, a system-width notification banner, handwritten YouTube lyrics, overlapping camera moves and half-frame motion blur. `iconStyle: "os27" | "neutral"` picks the notification icon. See [`docs/PORTRAIT-ENGINE.md`](docs/PORTRAIT-ENGINE.md).
- **Landscape 16:9 (`1920x1080`, `platform: "macos"`)**: A macOS desktop in 3D with floating Notes and Safari windows, menu bar and dock, a top-right notification banner and YouTube in a browser window. It shares the camera, motion rules, blur and remaining scenes with portrait.

> **Pre-Build & Pre-Render Platform Gate:** Always confirm before building or rendering whether the target is **Portrait 9:16 (iOS)**, **Landscape 16:9 (macOS/iPadOS)**, or **Both**.

---

## Example Output

*Love Me Not* by Ravyn Lenae, 35 seconds, the same song in both formats:

| iOS, portrait 9:16 | macOS, landscape 16:9 |
|---|---|
| <img src="docs/examples/love-me-not-ios.jpg" alt="Portrait version: YouTube on an iPhone with handwritten lyrics" height="400"> | <img src="docs/examples/love-me-not-macos.jpg" alt="Landscape version: YouTube in a browser window with handwritten lyrics" width="600"> |
| [Video, 1080x1920](https://github.com/GilangPambudi/motion-lyrics/releases/download/example-love-me-not/love-me-not-ios-portrait.mp4) | [Video, 1920x1080](https://github.com/GilangPambudi/motion-lyrics/releases/download/example-love-me-not/love-me-not-macos-landscape.mp4) |

The videos are in the [`example-love-me-not`](https://github.com/GilangPambudi/motion-lyrics/releases/tag/example-love-me-not) release, so a clone stays small. Open the links while signed in to a GitHub account with access to this repository.

---

## Quick Start

You need Node.js 20 or newer, `ffmpeg`, a Groq API key, and any AI agent that can read files and run commands.

1. Clone the repository and run `npm install`.
2. Create `.env` with `GROQ_API_KEY=<your key>`.
3. Open your agent in the folder and give it a clip of 30 to 45 seconds and the lyrics:
   - **Claude Code**: type `/lyric-video` followed by the lyrics and the path of the clip.
   - **Any other agent**: "Read `AGENTS.md`, then follow `.agents/skills/lyric-video/SKILL.md` for this clip: `<path>`. Lyrics: ..."
4. Answer its questions. The agent finds the cover and channel photo, times the words, builds the video and renders it to `out/`.
5. Check the timing by ear. Agents cannot hear the song.

It should run on Windows, macOS and Linux, but only Windows has been tested. The first picture or render downloads a browser of about 130 MB, once. Without a Groq key, the agent asks you for the start second of each line. Other fallbacks are listed under When something is missing in [`AGENTS.md`](AGENTS.md).

For an example to follow, see [`projects/astaga-bercanda/`](projects/astaga-bercanda/): its README shows which lyric goes in which scene, and `data.ts` holds every word time.

Several agents can work here together. The rules are under Working together in [`AGENTS.md`](AGENTS.md).

Icons and wallpapers are included. The audio and pictures of the installed songs are not, so those songs render only after you add your own files to `public/projects/<song-slug>/`.

> **Keep this repository private.** It holds Apple's icons and wallpapers, and the release holds a copyrighted song. Before making it public, delete the release and remove `public/assets/` and `docs/examples/` from the git history.

---

## Repository Structure

```text
motion-lyrics/
├── AGENTS.md                    # Start here (every agent): decisions, teamwork, rendering, status
├── .agents/skills/lyric-video/  # Steps for a new song from a clip and its lyrics, for every agent
├── .claude/skills/lyric-video/  # /lyric-video in Claude Code; points to the file above
├── scripts/                     # transcribe.mjs (word times), beats.mjs (tempo), stills.mjs (contact sheet)
├── docs/                        # Modular handoff & architecture documentation
│   ├── README.md                # Reading order index & locked guardrails
│   ├── examples/                # Preview pictures for this README
│   ├── ARCHITECTURE.md          # Engine map, CameraRig math, prop contracts, determinism
│   ├── MOTION-AND-HIGHLIGHTS.md # 30 FPS forensic camera-vs-object & 6 highlight systems
│   ├── PORTRAIT-ENGINE.md       # Current engine for both formats: camera, motion rules, motion blur
│   ├── UI-AND-DESIGN-TOKENS.md  # iOS 27 / macOS 27 Liquid Glass, fonts, status bar, YouTube
│   └── WORKFLOW-AND-GOTCHAS.md  # Low-resource protocol, adding songs, resolved gotchas, status
├── public/
│   ├── assets/
│   │   ├── icons/os27/          # OS 27 PNG icon pack (neutral fallback built in)
│   │   └── wallpapers/ios27/    # iOS 27 wallpapers used by the portrait songs (source in docs/PORTRAIT-ENGINE.md)
│   └── projects/
│       └── <song-slug>/         # Audio, album cover and channel photo (audio.*, cover.*, channel.*; gitignored, supply your own)
├── projects/
│   ├── registry.ts              # Central Remotion composition registry
│   └── love-me-not/             # Song project: "Love Me Not" — Ravyn Lenae
│       ├── README.md            # Song metadata, audio trim notes, composition IDs
│       ├── storyboard.md        # Frame-accurate 7-scene storyboard (0–1050)
│       └── data.ts              # Typed lyric timings, UI copy, and scene cues
│   └── risalah-hati/            # Song project: "Risalah Hati" — Yura Yunita, Dewa 19 (portrait only)
│   └── negoro-angin/            # Song project: "Negoro Angin" — Muslih Fvnky (portrait only)
│   └── astaga-bercanda-vio/     # Song project: "Astaga Bercanda (Thailand Edit)" — Akbar Chalay & Mingse (Vio, portrait)
│   └── astaga-bercanda/         # Song project: "Astaga Bercanda" — Akbar Chalay & Mingse (portrait only)
├── skills/
│   └── os-kinetic-lyric/
│       └── SKILL.md             # Outdated, first engine: motion design, palette, easing, and sync spec
├── src/
│   ├── engine/                  # Shared UI pieces + first engine (unregistered)
│   │   └── portrait/            # Current scenes for both formats, camera and motion blur
│   ├── Root.tsx                 # Registers compositions from projects/registry.ts
│   └── index.ts                 # Remotion entry point
├── eslint.config.mjs            # Flat ESLint 9 config (TS + React Hooks)
├── remotion.config.ts           # JPEG frame format, H.264 codec, concurrency=1
├── tsconfig.json                # Strict TypeScript config with @engine/@projects paths
└── package.json                 # Dependencies & scripts
```

Agents start with [`AGENTS.md`](AGENTS.md): decisions, render workflow and status. See [`docs/README.md`](docs/README.md) for a modular engineering and motion-design breakdown of the repository.

---

## Installed Projects

| Slug | Song & Artist | Aspect Ratio & Platform | Resolution | Duration | FPS | Composition ID |
|---|---|---|---|---|---|---|
| `love-me-not` | Love Me Not — Ravyn Lenae | Portrait 9:16 (`platform: "ios"`) | `1080x1920` | `35.0s` (`1050` frames) | `30` | `LoveMeNotPortrait` |
| `love-me-not` | Love Me Not — Ravyn Lenae | Landscape 16:9 (`platform: "macos"`) | `1920x1080` | `35.0s` (`1050` frames) | `30` | `LoveMeNotLandscape` |
| `risalah-hati` | Risalah Hati — Yura Yunita, Dewa 19 | Portrait 9:16 (`platform: "ios"`) | `1080x1920` | `41.0s` (`1230` frames) | `30` | `RisalahHatiPortrait` |
| `negoro-angin` | Negoro Angin — Muslih Fvnky | Portrait 9:16 (`platform: "ios"`) | `1080x1920` | `38.0s` (`1140` frames) | `30` | `NegoroAnginPortrait` |
| `astaga-bercanda-vio` | Astaga Bercanda (Thailand Edit) — Akbar Chalay & Mingse | Portrait 9:16 (`platform: "ios"`) | `1080x1920` | `38.0s` (`1140` frames) | `30` | `AstagaBercandaVioPortrait` |
| `astaga-bercanda` | Astaga Bercanda (Thailand Edit) — Akbar Chalay & Mingse | Portrait 9:16 (`platform: "ios"`) | `1080x1920` | `38.0s` (`1140` frames) | `30` | `AstagaBercandaPortrait` |

---

## Adding a New Song

With an agent, see [Quick Start](#quick-start). The steps in [`.agents/skills/lyric-video/SKILL.md`](.agents/skills/lyric-video/SKILL.md) ask for the orientation, find the cover and channel photo, time the words and build the project.

To do it by hand:

1. **Confirm Target Platform First**:
   - Decide (or ask the user) whether to build **Portrait 9:16 (iOS)**, **Landscape 16:9 (macOS/iPadOS)**, or **Both**.
2. **Add Audio Asset**:
   - Place the song clip at `public/projects/<song-slug>/audio.ogg` (or `.mp3`/`.wav`, referenced via `staticFile("projects/<song-slug>/audio.ogg")`).
3. **Create Project Folder**:
   - Create `projects/<song-slug>/README.md` with track metadata, BPM, exact duration, fade-out window, confirmed platform/aspect ratio(s), and composition ID(s).
   - Create `projects/<song-slug>/storyboard.md` mapping all lyric lines across the 7 scenes with exact seconds, frame numbers (`30fps`), word/phrase timestamps, transition overlaps, and dual-platform summary.
   - Create `projects/<song-slug>/data.ts` exporting typed `LyricProjectConfig` configs (setting `platform: "ios"` for Portrait 9:16 and/or `platform: "macos"` for Landscape 16:9).
4. **Verify Sung Lyrics Against Audio**:
   - Listen to the exact trimmed audio clip and confirm every sung word, omission of un-sung ad-libs, downbeat transitions, and tail fade timing before finalizing `data.ts`.
   - Word times can come from Groq's `whisper-large-v3` with word timestamps. Keep the key as `GROQ_API_KEY` in `.env` (gitignored). Check the result by ear.
   - For portrait, set `portraitTheme` with colours from the album cover (see [`docs/PORTRAIT-ENGINE.md`](docs/PORTRAIT-ENGINE.md)).
5. **Register the Compositions**:
   - Import the Portrait (iOS) and/or Landscape (macOS) `LyricProjectConfig` exports in `projects/registry.ts` and add them to `SONG_PROJECTS` so `src/Root.tsx` exposes each `<Composition />`.

---

## Credits & References

- Optical Liquid Glass Snell's-law SVG edge-refraction approach (`src/engine/LiquidGlassSurface.tsx` and `src/engine/liquidGlass.ts`) adapted from [`subh05sus/apple-glass-skill`](https://github.com/subh05sus/apple-glass-skill) (MIT License).
- Apple UI sizing, menu bar hierarchy, and dark-glass audit checklist informed by [`roshanjm/apple-hig-skill`](https://github.com/roshanjm/apple-hig-skill) (MIT License).
- OS 27 system icon PNGs (`public/assets/icons/os27/`, property of Apple) can be toggled against built-in neutral vector icons via `iconStyle: "os27" | "neutral"`.

---

## Verification & Low-Resource Rendering

All configuration defaults (`remotion.config.ts`) cap rendering to `--concurrency=1` and H.264/JPEG intermediates to stay gentle on CPU and memory.

### 1. Typecheck & Lint (Run Before Rendering)

```bash
npm run typecheck
npm run lint
```

### 2. Fast Draft Renders (`50%` Scale, `--concurrency=1`, `--crf=28`)

Portrait 9:16 (iOS) draft (`out/love-me-not-ios-portrait-draft.mp4`):

```bash
npm run render:love-me-not:portrait:draft
```

Landscape 16:9 (macOS/iPadOS) draft (`out/love-me-not-macos-landscape-draft.mp4`):

```bash
npm run render:love-me-not:landscape:draft
```

### 3. Full-Resolution Renders (`30fps`, `--concurrency=1`)

Portrait 9:16 (iOS, `1080x1920` -> `out/love-me-not-ios-portrait.mp4`):

```bash
npm run render:love-me-not:portrait
```

Landscape 16:9 (macOS/iPadOS, `1920x1080` -> `out/love-me-not-macos-landscape.mp4`):

```bash
npm run render:love-me-not:landscape
```

### 4. Still Preview & Interactive Remotion Studio (Optional)

```bash
npm run still:love-me-not
npm run studio
```

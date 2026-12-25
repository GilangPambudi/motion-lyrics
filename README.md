# motion-lyrics

Reusable Remotion v4 multi-UI kinetic lyric video engine, agent skill specification, and multi-song project workspace with a **Multi-Platform Architecture**.

The visual language escalates through seven synchronized digital-to-analog scenes—**Notes/Notepad -> Google Search + Push Notification -> iMessage/WhatsApp -> Streaming Music Player -> 3D Ruled Notebook Paper -> YouTube Search-to-Player -> Kinetic Typography Finale**—at `30fps` across four OS targets:

- **Portrait 9:16 (`1080x1920`, `platform: "ios"`)**: A full iPhone in 3D with full-screen apps, a swipe between Notes and Safari, a system-width notification banner, iMessage, handwritten YouTube lyrics, overlapping camera moves and half-frame motion blur. `iconStyle: "os27" | "neutral"` picks the notification icon. See [`docs/PORTRAIT-ENGINE.md`](docs/PORTRAIT-ENGINE.md).
- **Landscape 16:9 (`1920x1080`, `platform: "macos"`)**: A macOS desktop in 3D with floating Notes and Safari windows, menu bar and dock, a top-right notification banner, iMessage, and YouTube in a browser window.
- **Landscape 16:9 (`1920x1080`, `platform: "windows"`)**: A Windows 11 25H2/26H2 desktop (Fluent 2, 125% DPI, Segoe UI or Selawik + `CascadiaMono`) with 3-layer Mica Alt Notepad (`lyrics.txt` tab with concave flares & unsaved dot, formatting + Copilot, live `Ln/Col/characters`), Microsoft Edge (Profile, Tab Search, Copilot, Favorites star, rounded viewport bezel), taskbar Weather pill + WinUI Search + active indicators + Quick Settings pill + equal-weight clock/numeric date + accent bell when unread, bottom-right opaque Toast (no inline reply, attribution header with `•••`/`×` + circular sender avatar), WhatsApp WebView2 (`#161717` / `#144D37`, doodle PNG, single floating pill composer), and YouTube in an Edge window with Windows caption buttons.
- **Portrait 9:16 (`1080x1920`, `platform: "oneui"`)**: An Android One UI 9 / 8.5 phone (Galaxy S26 Ultra, `GoogleSans`) in an Armor Aluminum 2 frame (`SCREEN_RADIUS = 98`, earpiece slit, right-edge buttons, `56px` center punch-hole, `316×9` slim gesture bar) with One UI 9 status bar (`Wi-Fi → Signal → Battery Pill` + live music Now Bar pill), Samsung Notes dark mode (floating chrome, Reading mode/Attach/`⋮`, active S Pen `#387AFF`, Highlighter, Eraser, Undo/Redo), Samsung Internet v29+ split floating bottom pills (Galaxy AI sparkle, `[3]` tabs, `≡`), opaque notification card with squircle WhatsApp icon + pure-SVG Edge Lighting sweep, WhatsApp Android (`#0A1014` / `#144D37`, doodle PNG, `#21C063` Mic FAB), and YouTube Android 2026 (Material `←`, thin red→magenta progress bar, one-line title, meta line, icon-only actions, comments card).

> **Pre-Build & Pre-Render Platform Gate:** Always confirm before building or rendering whether the target is **iOS Portrait 9:16**, **macOS Landscape 16:9**, **Windows 11 Landscape 16:9**, **Android One UI Portrait 9:16**, or a combination.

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

The repository holds one example, [`projects/love-me-not/`](projects/love-me-not/), in both formats: `data.ts` shows which lyric goes in which scene and holds every word time. Songs you add stay on your computer. Git ignores their folders, so back them up yourself.

Several agents can work here together. The rules are under Working together in [`AGENTS.md`](AGENTS.md).

Icons and wallpapers are included. The audio and pictures of the example are not, so it renders only after you add your own files to `public/projects/love-me-not/`.

> **Keep this repository private.** It holds Apple's icons and wallpapers, and the release holds a copyrighted song. Before making it public, delete the release and remove `public/assets/` and `docs/examples/` from the git history.

---

## Realtime

[`realtime/`](realtime/README.md) is a Chrome and Edge extension that plays the seven scenes live, in time with the song on Spotify Web. It uses the scene components of the video engine and fills them with the lyrics of the song by itself.

---

## Repository Structure

```text
motion-lyrics/
├── AGENTS.md                    # Start here (every agent): decisions, teamwork, rendering, status
├── .agents/skills/lyric-video/  # Steps for a new song from a clip and its lyrics, for every agent
├── .claude/skills/lyric-video/  # /lyric-video in Claude Code; points to the file above
├── realtime/                    # Browser extension: the seven scenes, live with Spotify Web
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
│   ├── registry.ts              # Finds every <song-slug>/data.ts by itself; no list to edit
│   ├── love-me-not/             # The example: "Love Me Not" — Ravyn Lenae
│   │   ├── README.md            # Song metadata, audio trim notes, composition IDs
│   │   ├── storyboard.md        # Frame-accurate 7-scene storyboard (0–1050)
│   │   └── data.ts              # Typed lyric timings, UI copy, and scene cues
│   └── <song-slug>/             # Your songs (gitignored, only on your computer)
├── skills/
│   └── os-kinetic-lyric/
│       └── SKILL.md             # Outdated, first engine: motion design, palette, easing, and sync spec
├── src/
│   ├── engine/                  # Shared UI pieces + first engine (unregistered)
│   │   └── portrait/            # Current scenes for both formats, camera and motion blur
│   ├── Root.tsx                 # Registers compositions from projects/registry.ts
│   └── index.ts                 # Remotion entry point
├── out/                         # Finished videos, archive/ and stills/ (gitignored)
├── tmp/<song-slug>/             # Scratch files of agents, deleted when the song is done (gitignored)
├── eslint.config.mjs            # Flat ESLint 9 config (TS + React Hooks)
├── remotion.config.ts           # JPEG frame format, H.264 codec, concurrency=1
├── tsconfig.json                # Strict TypeScript config with @engine/@projects paths
└── package.json                 # Dependencies & scripts
```

Agents start with [`AGENTS.md`](AGENTS.md): decisions, render workflow and status. See [`docs/README.md`](docs/README.md) for a modular engineering and motion-design breakdown of the repository.

---

## Included Example

| Slug | Song & Artist | Aspect Ratio & Platform | Resolution | Duration | FPS | Composition ID |
|---|---|---|---|---|---|---|
| `love-me-not` | Love Me Not — Ravyn Lenae | Portrait 9:16 (`platform: "ios"`) | `1080x1920` | `35.0s` (`1050` frames) | `30` | `LoveMeNotPortrait` |
| `love-me-not` | Love Me Not — Ravyn Lenae | Landscape 16:9 (`platform: "macos"`) | `1920x1080` | `35.0s` (`1050` frames) | `30` | `LoveMeNotLandscape` |
| `love-me-not` | Love Me Not — Ravyn Lenae | Landscape 16:9 (`platform: "windows"`) | `1920x1080` | `35.0s` (`1050` frames) | `30` | `LoveMeNotWindows` |
| `love-me-not` | Love Me Not — Ravyn Lenae | Portrait 9:16 (`platform: "oneui"`) | `1080x1920` | `35.0s` (`1050` frames) | `30` | `LoveMeNotOneUI` |

`npx remotion compositions src/index.ts` lists every composition on your computer, your own songs included.

---

## Adding a New Song

With an agent, see [Quick Start](#quick-start). The steps in [`.agents/skills/lyric-video/SKILL.md`](.agents/skills/lyric-video/SKILL.md) ask for the platform mode(s) (`iOS`, `macOS`, `Windows 11`, or `Android One UI 9`), find the cover and channel photo, time the words and build the project.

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
5. **No Registration Needed**:
   - `projects/registry.ts` finds every `projects/<song-slug>/data.ts` and turns each export into a `<Composition />`. Export only `LyricProjectConfig` objects from `data.ts`, each with its own `id`.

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

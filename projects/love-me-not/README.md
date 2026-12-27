# Love Me Not — Ravyn Lenae

Project configuration and motion specification for **"Love Me Not"** by **Ravyn Lenae**, rendered in the 7-scene `os-kinetic-lyric` multi-UI escalation style across both **Portrait 9:16 (iOS)** and **Landscape 16:9 (macOS/iPadOS)** compositions.

---

## Song & Source Clip Metadata

| Field | Value |
|---|---|
| **Title** | Love Me Not |
| **Artist** | Ravyn Lenae |
| **Tempo** | ~110 BPM |
| **Edited Duration** | `35.0s` (`1050` frames @ `30fps`) |
| **Audio Path** | `public/projects/love-me-not/audio.ogg` |
| **Album Cover** | `public/projects/love-me-not/cover.jpg` (gitignored; music scene. Remove `albumCoverSrc` from `data.ts` to use the plain label) |
| **Channel Photo** | `public/projects/love-me-not/channel.jpg` (gitignored; https://www.youtube.com/@RavynLenae). Title, length, views, likes and subscribers come from the official music video as seen on 2026-12-24 |
| **Audio Tail Fade** | Smooth fade-out from `33.4s` to `35.0s` (`frames 1002–1050`) |
| **Visual Tail Fade** | Global fade to `#000000` from `34.2s` to `34.85s` (`frames 1026–1046`), holding `#000000` through `35.0s` (`frame 1050`) |

---

## Registered Compositions

| Composition ID | Aspect Ratio | Resolution | `platform` | UI Chrome |
|---|---|---|---|---|
| `LoveMeNotPortrait` | Portrait `9:16` | `1080 x 1920` | `"ios"` | Authentic iOS 27 Liquid Glass UI: centered Dynamic Island, borderless 2:1 battery + 3-piece Wi-Fi + 4-bar signal status bar, smooth red gradient wallpaper, `Search` glass pill + 4-icon Liquid Glass dock, floating smoked-glass Notes/Messages/Music chrome, compact bottom Safari glass bar, System Liquid Glass notification with macro camera + DOF focus, 2026 YouTube Glass-Pill player, bottom Home Indicator (NO macOS traffic lights). |
| `LoveMeNotLandscape` | Landscape `16:9` | `1920 x 1080` | `"macos"` | macOS desktop with menu bar, dock and the same red gradient wallpaper; the Notes window spins while Safari swings open; notification banner at the top right; YouTube in a browser window. Same fonts, colours, word times and album cover as portrait. |
| `LoveMeNotWindows` | Landscape `16:9` | `1920 x 1080` | `"windows"` | Windows 11 desktop, Notepad, Edge and WhatsApp. |
| `LoveMeNotOneUI` | Portrait `9:16` | `1080 x 1920` | `"oneui"` | Samsung phone with One UI and WhatsApp. |

Scene 5 (3D Ruled Notebook Paper) and Scene 7 (Kinetic Typo Finale) are full-bleed unified canvases across both compositions.

---

## Shared Visual & Render Specification

| Setting | Value |
|---|---|
| **Frame Rate** | `30 fps` (`1050` total frames, `0–1050`) |
| **Typography** | `Inter` (`UI_FONT_FAMILY`) for all OS chrome & UI scenes (`tabular-nums` clocks/timestamps); `Bebas Neue` for the paper and the finale; `Nothing You Could Do` for the YouTube lyrics |
| **Icon Pack Mode** | `iconStyle: "os27"` (15 OS 27 PNGs in `public/assets/icons/os27/`) with built-in `"neutral"` vector fallback |
| **Visual Style** | 30 FPS unified 4-world 3D camera + 6 highlight systems across 7 scenes (`Notes` -> `Google Search + System Notification` -> `iMessage` -> `Music Player` -> `3D Ruled Notebook` -> `2026 YouTube Glass-Pill Player` -> `Kinetic Typo Finale`) |
| **Watermark** | None |
| **Lyric Sync Policy** | Ad-lib omitted in Scene 5 (`"And, oh, it's hard to see you, but I wish you were right here"`) for strict audio-visual sync |

---

## Render Commands

`npm run render -- LoveMeNotPortrait`, or `LoveMeNotLandscape`, `LoveMeNotWindows`, `LoveMeNotOneUI`. Add `--draft` for a small one.

---

## Files in This Project

- [`storyboard.md`](storyboard.md) — Complete frame-accurate (`0–1050`) 7-scene timeline, exact word/phrase timestamps, and 3D camera choreography.
- `data.ts` — Typed `LyricProjectConfig` consumed by `projects/registry.ts` and `src/engine/`.

# Current Engine (`src/engine/portrait/`)

Every project, portrait and landscape, renders through `PortraitComposition`. The folder is named after the format it was first built for. The older `LyricComposition` and `src/engine/scenes/` are no longer registered.

The motion comes from a new frame-by-frame measurement of the reference video. Where the other documents disagree with this file, this file wins.

## Portrait and landscape

| Scene | `platform: "ios"` (portrait 9:16) | `platform: "macos"` (landscape 16:9) | `platform: "windows"` (landscape 16:9) | `platform: "oneui"` (portrait 9:16) |
|---|---|---|---|---|
| Notes, Google, notification | `PhoneWorld`: swipe between apps, banner from the top | `DesktopWorld`: the Notes window spins once while Safari swings open, banner from the right | `WindowsDesktopWorld`: Windows 11 25H2/26H2 (Fluent 2, 125% DPI) 3-layer Mica Alt Notepad (`lyrics.txt` tab with concave flares & unsaved dot), Edge + Google, opaque bottom-right Toast (no inline reply) above taskbar | `OneUIWorld`: One UI 9 / 8.5 (Galaxy S26 Ultra) Armor Aluminum 2 frame, live Now Bar status bar, Samsung Notes dark mode, Samsung Internet v29+ split floating bottom pills + Google, opaque notification card with pure-SVG Edge Lighting sweep |
| YouTube | `YouTubeWorld`: phone app | `BrowserWorld`: browser window (macOS traffic lights) | `BrowserWorld`: Edge dark tab with mandatory rounded viewport bezel & Windows caption buttons | `YouTubeWorld`: YouTube Android 2026 (Material `←`, thin red→magenta progress bar, one-line title, meta line, icon-only actions, comments card) |
| Chat | iMessage | iMessage | WhatsApp WebView2 (`#161717` / `#144D37`, doodle lines from a transparent PNG, single floating pill composer) | WhatsApp Android (`#0A1014` / `#144D37`, doodle lines from a transparent PNG, `#21C063` mic button inside the full-width composer) |
| Music, paper, finale | shared | shared, with wider framing when the frame is wider than it is tall | shared (Segoe UI or Selawik, `12px` cover radius), wider framing | shared (`GoogleSans`, `28px` cover radius) |

For `platform: "macos" | "windows"`, the Notes spin is timed from `google.typingStartSec`, so `notes.transitionOutSec` is not used. `MessagesWorld` switches to WhatsApp dark themes for `windows` and `oneui` (defaulting to iMessage for `ios` and `macos`).

### Finalized 2026 Platform Specs

- **Windows 11 (25H2/26H2, Fluent 2, 125% DPI, `platform: "windows"`, `1920x1080`):**
  - Fonts & metrics: the installed Segoe UI, or the bundled Selawik (`public/assets/fonts/selawik/`, OFL) where Segoe UI is missing, + `CascadiaMono` Notepad with dynamic font scaling and `"mono"` width estimation in `motion.ts` (`"windows"` width face for UI).
  - Notepad: 3-layer Mica Alt shell, `lyrics.txt` tab with concave flares and unsaved dot, formatting icons + Copilot button, live `Ln/Col/characters` status bar.
  - Edge: Profile, Tab Search, Copilot, Favorites star, and mandatory rounded viewport bezel in both Scene 2 (`WindowsDesktopWorld`) and Scene 6 (`BrowserWorld`).
  - Taskbar: Weather pill, WinUI Search, active/running indicators, Quick Settings pill, equal-weight clock/numeric date, bell, filled in the accent colour when unread.
  - Toast notification: bottom-right opaque Toast **without** inline reply, attribution header with `•••`/`×`, and circular sender avatar.
  - WhatsApp WebView2: `#161717` canvas / `#144D37` outgoing bubble, transparent doodle PNG, single floating pill composer.
- **Android One UI 9 / 8.5 (Galaxy S26 Ultra, `platform: "oneui"`, `1080x1920`):**
  - Font & frame: `GoogleSans`, Armor Aluminum 2 chassis (`SCREEN_RADIUS = 98`, earpiece slit, right-edge buttons, `56px` center punch-hole, `316×9` slim gesture bar).
  - Status bar: `Wi-Fi → Signal → Battery Pill` (62×42, measured) plus live music Now Bar pill next to the clock.
  - Samsung Notes dark mode: floating chrome, Reading mode/Attach/`⋮`, active S Pen (`#387AFF`), Highlighter, Eraser, Undo/Redo.
  - Samsung Internet v29+: split floating bottom pills with Galaxy AI Browsing Assist sparkle, `[3]` tabs, and `≡` menu.
  - Notification & Edge Lighting: opaque notification card with squircle WhatsApp icon and pure-SVG Edge Lighting sweep.
  - WhatsApp Android: `#0A1014` canvas / `#144D37` outgoing bubble, transparent doodle PNG, `#21C063` mic button with `#0A1014` icon inside the composer. All sizes are in `ONEUI_CHAT`, measured on a 1080 px wide Samsung screenshot (2026-12-27): the composer is as wide as the screen and always wider than a bubble; a bubble is at most 784 of 1080 px and longer text wraps; the time drops to its own row when it does not fit; only the first bubble has a tail.
  - YouTube Android 2026: measured from a screenshot of the app: Roboto, one-line Roboto Condensed title, meta line, icon-only actions, comments card with page dots, thin red→magenta progress bar.

## Rules

1. **Moves overlap.** Position, scale, yaw and pitch are separate tracks with their own start frames. A new move starts before the old one ends.
2. **No springs and no expo-out starts.** Curves have a real ease-in and a long tail. They live in `motion.ts`.
3. **Tilt is perspective.** Use `rotateY` and `rotateX` with a strong lens (760 to 1300 px), not `rotateZ`. The yaw changes side between moves.
4. **Words are invisible until sung.** They fade in linearly. Only music words rise. Letters in the YouTube search field appear at once, one by one, like real typing.
5. **Blur is a half-frame shutter.** `ShutterBlur` averages sub-frame copies of the whole picture, so fast objects smear and still ones stay sharp. It is on only in the ranges listed in `PortraitComposition`; depth 3 is 8 copies, 4 is 16, 5 is 32. More copies mean slower renders.
6. **Everything must accept fractional frames.** `ShutterBlur` asks for times between frames, so never round `useCurrentFrame()`.
7. **`ShutterBlur` performance rules:**
   - Zero `backdrop-filter: blur(...)` in OS shells and overlays (every live blur multiplies cost across sub-frame copies).
   - No heavy `40–72px` box-shadows on 3D windows; cap soft shadows (e.g. `<= 20px` blur on `MusicWorld` covers).
   - Use one transparent PNG in `<Img>` for chat doodles, not a CSS background: Remotion waits for `<Img>` but not for CSS backgrounds.
   - Render One UI Edge Lighting sweeps with pure SVG strokes/gradients without Gaussian blur filters.

## Files

| File | Content |
|---|---|
| `motion.ts` | Curves, `path()` (overlapping moves to absolute targets), `ramp()`, text width estimates (`"ui"`, `"display"`, `"mono"`, `"oneui"`, `"windows"`) for camera aims |
| `theme.ts` | Default colours and the theme context |
| `shared.tsx` | Shared portrait/device types (`NowPlayingInfo`, `DeviceWorldProps`), `GOOGLE_LETTERS`, `Stroke`, and `Wallpaper` |
| `platforms.ts` | Platform configuration tokens and defaults for `ios`, `macos`, `windows`, and `oneui` |
| `Stage.tsx` | Camera: puts a world point at a screen point, with scale, depth and rotation |
| `ShutterBlur.tsx` | Motion blur |
| `Phone.tsx` | iPhone body, status bar, Dynamic Island, home indicator |
| `PhoneWorld.tsx` | Notes, swipe to Safari, search, notification banner, vertical whip |
| `OneUIPhone.tsx` | Galaxy S26 Ultra / One UI 9 Armor Aluminum 2 body (`SCREEN_RADIUS = 98`), `56px` center punch-hole, status bar with Now Bar pill, `316×9` gesture bar |
| `OneUIWorld.tsx` | Samsung Notes dark mode, Samsung Internet v29+ split floating bottom pills + Google, opaque notification card with pure-SVG Edge Lighting sweep |
| `DesktopWorld.tsx` | macOS desktop, Notes and Safari windows, notification banner |
| `WindowsIcons.tsx` | Windows 11 caption buttons and shell icons |
| `WindowsDesktopWorld.tsx` | Windows 11 25H2/26H2 desktop, 3-layer Mica Alt Notepad (`lyrics.txt`), Edge + Google with rounded viewport bezel, opaque bottom-right toast |
| `BrowserWorld.tsx` | YouTube in a browser window, for landscape, with macOS traffic lights or Windows Edge tab chrome & rounded viewport bezel |
| `YouTubeIcon.tsx` | Icons of the desktop YouTube page |
| `TrafficLights.tsx` | macOS window buttons |
| `MessagesWorld.tsx` | iMessage bubbles (`ios`/`macos`), WhatsApp WebView2 (`windows`), or WhatsApp Android (`oneui`) rising from behind the composer |
| `MusicWorld.tsx` | Lyric lines at different depths, dolly, pan, spin out, platform-aware UI font, width estimation & cover radius |
| `PaperWorld.tsx` | Spin in, ruled paper, phrase pairs rolling as one prism |
| `YouTubeWorld.tsx` | Search, player (iOS & YouTube Android 2026), handwritten lyrics. Progress bar and clock run in real time from `timestampDisplay` |
| `FinaleWorld.tsx` | Large type, 180 degree roll, closing pan, fade |

## Theme per song

`portraitTheme` in `data.ts` overrides any value in `theme.ts`: backdrops, lyric colours, phone wallpaper, video background and avatar colour. Sample the colours from the album cover. `wallpaperGradient` replaces the waves with one smooth diagonal gradient through the four wallpaper colours, so list them from light to dark; it is off by default. `phoneWallpaperSrc` puts a picture inside the phone screen, visible between the two apps during the swipe; without it the screen repeats the backdrop. The iOS 27 wallpapers (`public/assets/wallpapers/ios27/default.png` and `pink.png`, 1320x2868) are in the repo. They come from https://9to5mac.com/2026/06/10/download-the-new-ios-27-and-ipados-27-wallpapers-here/ (`iOS27_Default_Light.png` and `iOS27_Pink.png`). The eleven `.jpg` colours come from https://www.idownloadblog.com/2026/06/10/ios-27-wallpapers/ (1320x2868; `red`, `purple` and `teal` 1206x2622). `oneUIWallpaperSrc` sets the wallpaper of the Samsung phone (default `s26/silver.jpg`); One UI ignores `phoneWallpaperSrc`. The six S26 files come from https://wallpapercg.com/samsung-galaxy-s26-ultra-wallpapers, cropped to the phone.

`sway` (0 to 1) adds a slow continuous drift to the phone, message, music and YouTube cameras and a slow pull-out to the finale. Use it for slow songs, where long notes would leave the camera still. The default is 0. *Love Me Not* uses 0.35, enough to keep the camera from stopping between moves.

When music continues long after the last word, set `closingPulse` (first beat and seconds per beat) and `closingPans` (camera moves to a closing word, by index) in `scenes.finale`. The last line then pulses on the beat and the camera travels over it until the fade. Both are off by default. When the first line of the finale is held for long before the roll, set `flipLinePans`, of the same form, with words counted from the first word of the finale. It replaces the single slow move over that line, which would reach the last word too late. Off by default.

In the One UI YouTube scene, `publishedLabel` (such as `2 yr ago`), `commentsLabel` and `channelHandle` hold the real age, comment count and handle. Without `channelHandle` the handle is the channel name without spaces. Views, likes and comments are shown in lower case, as in the app.

## Fonts

Inter for `ios`/`macos` UI, Segoe UI (Selawik where it is missing) + `CascadiaMono` Notepad for `windows`, `GoogleSans` for `oneui`, Bebas Neue for paper and finale, and Nothing You Could Do for the YouTube handwritten lyrics.

## Known limits

- Camera aims use estimated text widths. Check a still of each scene when adding a song.
- `PaperWorld` expects at least three phrases: two that share the first prism, and the rest, whose first two lines form the second.
- Word times for *Love Me Not* were kept from the first version and have not been checked against the vocal.

## Moved words

`projects/<slug>/timing.json` holds the times that were moved on the preview page (`npm run editor -- <slug>`), as `{ "notes.words.1.startSec": 2.12 }`. `projects/registry.ts` applies it to every export of that song through `applyTiming` in `src/engine/wordTiming.ts`. Moving the first word of a scene moves the start of the scene with it. Without the file nothing changes.

`estimateWidth` counts Korean, Japanese and Chinese letters as full width.

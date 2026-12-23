# Storyboard: Love Me Not — Ravyn Lenae

> Word times apply to both formats. Camera, layout and transition notes describe the first engine. For the current one see [`docs/PORTRAIT-ENGINE.md`](../../docs/PORTRAIT-ENGINE.md).

- **Compositions**: `LoveMeNotPortrait` (`1080x1920`, Portrait 9:16, `platform: "ios"`) & `LoveMeNotLandscape` (`1920x1080`, Landscape 16:9, `platform: "macos"`)
- **Frame Rate / Duration**: `30fps` | `35.0s` (`frames 0–1050`)
- **Tempo**: ~110 BPM
- **Visual Style**: 7-scene `os-kinetic-lyric` multi-UI escalation, `Poppins` typography, no watermark, Scene 5 ad-lib omitted for strict vocal synchronization.

---

## Dual-Platform Composition Summary

Both compositions share the exact same `0–1050` frame timing, lyric timestamps, easing curves, and camera choreography, while rendering native OS chrome per target:

- **`LoveMeNotPortrait` (`1080x1920`, `platform: "ios"`)**: Native modern iOS UI chrome across OS scenes — centered Dynamic Island, iOS status bar, 4-icon Home Screen dock, bottom Home Indicator, yellow `#FFD60A` Notes toolbar (no traffic lights), mobile Safari bottom URL bar, iOS Messages navigation header, and thin-bezel iPhone YouTube mobile app frame.
- **`LoveMeNotLandscape` (`1920x1080`, `platform: "macos"`)**: Native macOS / iPadOS desktop UI chrome — left time+date status bar, wide 8-icon frosted dock, floating Notes and browser windows with red/yellow/green traffic lights, top `google.com` URL bar, clean OLED iMessage thread, and angled macOS desktop YouTube window.
- **Unified Scenes**: Scene 5 (`3D Ruled Notebook Paper`) and Scene 7 (`Kinetic Typo Finale`) are full-bleed canvases shared across both platforms.

---

## Master Timeline Table

| Scene | Time (`s`) | Frames (`30fps`) | Lyric Line | UI Metaphor | Transition Out |
|---|---|---|---|---|---|
| **1** | `0.0s–4.6s` | `0–138` | "You gotta say that you're sorry at the end of the night" | Dark Notes over water desktop (`iOS` yellow toolbar / `macOS` traffic lights + `Aa` pill) inside unified World A camera | `4.05s–4.75s`: Camera zooms back to desktop `1.0x` while Notes performs a local 3D `rotateY` flip and stays planted left as Safari opens on the right |
| **2** | `4.6s–8.8s` | `138–264` | "Wake up in the morning, everything's alright" | Google Search (`iOS` mobile Safari / `macOS` dark browser) + Indigo Push Notification (`#4A45F6`) | `7.4s–8.5s`: Camera swings onto sharp Notification with DOF blur/dim behind it; `8.5s–8.8s` (`f255–264`): Vertical whip-pan upward into OLED pitch black |
| **3** | `8.8s–13.2s` | `264–396` | "At the end of the story, you're holdin' me tight" | OLED Dark iMessage (`#000000`) with rising `#0A84FF` blue bubbles (`iOS` nav + Home Indicator / `macOS` clean thread) | `12.85s–13.2s` (`f385–396`): Lateral whip-pan left-to-right into crimson Music Player |
| **4** | `13.2s–16.0s` | `396–480` | "I don't need to worry, am I out of my mind?" | Deep crimson radial Music Player Lyrics (`#5C1718` -> `#160506`) | `15.65s–16.0s` (`f470–480`): Clockwise Dutch-roll spin + hard match-rotation cut directly into Notebook Paper (no flash cut) |
| **5** | `16.0s–20.6s` | `480–618` | "And, oh, it's hard to see you, but I wish you were right here" | Warm ivory 3D ruled notebook paper (`#F7F5EE`), crimson `Poppins 900` caps (unified) | `20.25s–20.6s` (`f608–618`): Paper drifts slightly left and dims rapidly (`brightness: 1 -> 0.06`, `opacity: 1 -> 0`) as YouTube slides over from the right |
| **6** | `20.6s–28.8s` | `618–864` | Line 6: "Oh, it's hard to leave you when I get you everywhere"<br>Line 7: "All this time I'm thinking / I'm strong enough to sink it" | 2026 YouTube Glass-Pill Video Player (`iOS` Dynamic Island mobile app / `macOS` browser window, `#0F0F0F` header, sunset player) | `28.5s–28.8s` (`f855–864`): Rapid upward camera whip-pan streaking YouTube downward over shared crimson studio backdrop into Finale |
| **7** | `28.8s–35.0s` | `864–1050` | "Oh, no, I don't need you, but I miss you, come here" | Full-bleed dark-crimson radial Kinetic Typo Finale (`#3E0F11 -> #1C0607 -> #0E0304`, unified) | `34.2s–34.85s` (`f1026–1046`): Global fade to `#000000` (held to `35.0s` / `f1050`) + audio fade `33.4s–35.0s` |

---

## Scene-by-Scene Breakdown & Exact Timestamps

### Scene 1: Dark Notes (`0.0s–4.6s` | `frames 0–138`)

- **Environment**: Layered teal water ripples (`#1B5E7E`, `#3E8FB0`, `#BEE8F2` highlights); **iOS (`9:16`)** renders iOS status bar + Dynamic Island + 4-icon Home Screen dock + Home Indicator; **macOS (`16:9`)** renders left time+date status bar + wide 8-icon frosted dock.
- **Window**: Dark Notes (`#1E1E20`, `Poppins` 500/600 `#FFFFFF`) — **iOS** uses yellow `#FFD60A` `< Notes` back button + Share/`...` + bottom yellow toolbar (no traffic lights); **macOS** uses traffic lights + `Aa` pill toolbar (`#2B2B2E` / `#3F3F44`).
- **Camera**: Unified World A `<CameraRig>` holds `1.0x` (`0.0s–0.16s`), pushes smoothly into Notes macro (`1.76x -> 1.84x` iOS / `2.15x -> 2.28x` macOS) tracking Line 1 down to Line 3, then zooms back out to `1.0x` (`4.05s–4.75s`).
- **Word-by-Word Reveal** (opacity `0.25 -> 1.0` + blur `4px -> 0px`):

| Time (`s`) | Frame | Word |
|---|---|---|
| `0.30s` | `9` | `You` |
| `0.60s` | `18` | `gotta` |
| `0.90s` | `27` | `say` |
| `1.30s` | `39` | `that` |
| `1.55s` | `47` | `you're` |
| `1.80s` | `54` | `sorry` |
| `2.60s` | `78` | `at` |
| `2.80s` | `84` | `the` |
| `3.00s` | `90` | `end` |
| `3.25s` | `98` | `of` |
| `3.45s` | `104` | `the` |
| `3.70s` | `111` | `night` |

- **Transition Out (`4.05s–4.75s`)**: Notes performs a local 3D `rotateY` card flip and stays planted on the left side of the desktop while Scene 2's Safari/browser window rotates open on the right.

---

### Scene 2: Google Search + Push Notification Hook (`4.6s–8.8s` | `frames 138–264`)

- **Environment**: Water desktop + platform dock behind the browser displaying `google.com` on a pure white Google Search canvas (`#FFFFFF`, 4-color wordmark `#4285F4` / `#EA4335` / `#FBBC05` / `#34A853`): **iOS (`9:16`)** uses mobile Safari (no traffic lights, bottom `google.com` lock pill + navigation icons + Home Indicator) with the notification dropping below the Dynamic Island; **macOS (`16:9`)** uses a dark-framed browser window (`#222326`) with traffic lights + top URL bar.
- **Camera**: Unified World A `<CameraRig>` pushes into the typing search bar (`1.66x -> 1.74x` iOS / `1.98x -> 2.08x` macOS with Notes visibly peeking left), then at `7.4s–7.78s` swings up-left onto the `<DesktopNotificationBanner>` (`1.98x` iOS / `2.42x` macOS) while applying subtle DOF blur (`4.2px`) and dim (`-26%`) to the desktop, Notes, and Google backdrop behind it.
- **Lyric Action (`Wake up in the morning, everything's alright`)**:
  - `4.6s–7.3s` (`frames 138–219`): Search bar (`#1F1F1F` query text) types `"Wake up in the morning, everything's"` character-by-character with a crisp blinking caret.
  - `7.4s` (`frame 222`): Right on the vocal onset of `"alright"`, the **Indigo Push Notification Banner (`#4A45F6`)** drops cleanly from the top bezel (`spring`), displaying sender `???`, green Messages badge (`#34C759`), and `"alright"` razor-sharp above the blurred backdrop.
- **Transition Out (`8.5s–8.8s` | `frames 255–264`)**: Downward vertical camera whip-pan (`Easing.bezier(0.65, 0, 0.35, 1)`) with directional vertical motion blur (`28px`) into OLED pitch black.

---

### Scene 3: OLED Dark iMessage (`8.8s–13.2s` | `frames 264–396`)

- **Environment**: Pure OLED pitch-black (`#000000`), centered timestamp `Today 23.42` (`#8E8E93`), bottom dark pill input bar (`#1C1C1E` / `#2C2C2E`); **iOS (`9:16`)** adds compact top navigation (`<` chevron + `?` avatar + `???`) beneath the Dynamic Island and a bottom Home Indicator, while **macOS (`16:9`)** keeps a clean OLED thread.
- **Camera**: `-3deg` Dutch angle tilt with deterministic handheld micro-drift.
- **Rising Blue Bubbles (`#0A84FF`, all-lowercase `Poppins` 500 `#FFFFFF`, bottom-right tails)**:
  - `8.8s` (`frame 264`): Bubble 1 springs upward (`stiffness 320, damping 26`) with fast left-to-right text reveal: `"at the end"`
  - `9.75s` (`frame 293`): Bubble 2 springs upward pushing Bubble 1 up: `"of the story"`
  - `10.7s` (`frame 321`): Bubble 3 springs upward: `"you're holdin' me tight"`
- **Transition Out (`12.85s–13.2s` | `frames 385–396`)**: Lateral whip-pan left-to-right (`Easing.bezier(0.65, 0, 0.35, 1)`) with horizontal blur into Scene 4.

---

### Scene 4: Streaming Music Player Lyrics (`13.2s–16.0s` | `frames 396–480`)

- **Environment**: Deep crimson radial gradient (`#5C1718` -> `#3A0E0F` -> `#160506`), custom crimson typographic album cover tile (`#CC3424`, `Love Me Not` / `Ravyn Lenae`), 5-line vertical lyric stack (`rgba(255, 235, 235, 0.48)` dimmed context, `#FFFFFF` active `Poppins` 700); **iOS (`9:16`)** clears the Dynamic Island and includes a subtle bottom Home Indicator.
- **Camera**: Continuous dolly-in + subtle tracking pan keeping the active line centered.
- **Word-by-Word Baseline Lift (`translateY: 10px -> 0` over `180ms` / ~5–6 frames)**:

| Time (`s`) | Frame | Word |
|---|---|---|
| `13.20s` | `396` | `I` |
| `13.40s` | `402` | `don't` |
| `13.65s` | `410` | `need` |
| `13.95s` | `419` | `to` |
| `14.20s` | `426` | `worry,` |
| `14.90s` | `447` | `am` |
| `15.10s` | `453` | `I` |
| `15.30s` | `459` | `out` |
| `15.50s` | `465` | `of` |
| `15.70s` | `471` | `my` |
| `15.90s` | `477` | `mind?` |

- **Transition Out (`15.65s–16.0s` | `frames 470–480`)**: Clockwise Dutch-roll spin + hard match-rotation cut directly into the `16.0s` (`frame 480`) Notebook Paper chorus explosion (no white flash overlay).

---

### Scene 5: 3D Ruled Notebook Paper (`16.0s–20.6s` | `frames 480–618`)

- **Environment**: Oversized warm ivory ruled notebook paper (`#F7F5EE`, crisp `#DCD9CE` horizontal lines, `2600x3200` portrait / `3200x2600` landscape) preventing corner exposure at any angle.
- **Typography**: Deep crimson (`#BA161B`) `Poppins` 900 uppercase, `scaleX(0.88)` (switching to `Poppins` 900 Italic on the response couplet), crisp left-to-right word opacity reveal (`0.10 -> 1.0` over `0.16s`, no blur).
- **Camera**: Hard clockwise spin entry continuing Scene 4's rotation (`-142deg -> -36deg` over `0.65s` with `9px -> 0px` rotational entry blur, drifting `-36deg -> +10deg`), paired with continuous macro zoom-out (`1.85x -> 1.32x -> 0.94x`) and gentle downward focal tracking.
- **Stacked Zero-Collision 3D `rotateX` Seam Folds (`Easing.bezier(0.33, 1, 0.68, 1)`)**:
  - `16.0s–16.82s` (`frames 480–505`): `"AND, OH,"` slams in flat, then hinges backward into Z-depth around its bottom seam (`transformOrigin: "50% 100%"`, `rotateX: 0deg -> 82deg`, `opacity: 1 -> 0.85`), remaining visible as a crisp foreshortened top flap.
  - `16.90s–18.22s` (`frames 507–547`): `"IT'S HARD / TO SEE YOU"` appears directly below Phrase 0's bottom seam, then hinges backward around its bottom seam (`transformOrigin: "50% 100%"`, `rotateX: 0deg -> 83deg`, `opacity: 1 -> 0.85`).
  - `18.30s–20.25s` (`frames 549–608`): `Poppins` 900 Italic `"BUT I WISH YOU / WERE RIGHT HERE"` unfolds forward (`rotateX: -72deg -> 0deg`, `transformOrigin: "50% 0%"`) directly beneath Phrase 1's foreshortened seam with zero collision.
- **Transition Out (`20.25s–20.6s` | `frames 608–618`)**: Ruled paper drifts slightly left (`x: 0 -> -140px`) while rapidly dimming out (`brightness: 1.0 -> 0.06`, `opacity: 1 -> 0`) as Scene 6's YouTube frame slides over it from the right.

---

### Scene 6: YouTube Search-to-Player (`20.6s–28.8s` | `frames 618–864`)

- **Environment**: Stationary dark-crimson studio backdrop (`#3E0F11 -> #1C0607 -> #0E0304`, fading in over the dimming paper) framing the sliding 3D 2026 Glass-Pill YouTube container (`iOS` Dynamic Island mobile app / `macOS` browser window, `#0F0F0F` header, `#121212` search pill with `×` + `#222222` cap + mic, sunset player with `#FF0033 -> #FF2777` scrub bar and frosted glass-pill controls).
- **Phase A — Macro Search Ghost-Text + Baseline Pop (`20.6s–24.7s` | `frames 618–741`)**:
  - Macro lock (`1.72x` iOS / `1.78x` macOS) onto the `#121212` search bar + red YouTube play icon (no caret).
  - Pre-rendered dim ghost query (`rgba(255, 255, 255, 0.28)`) illuminates character-by-character to `#FFFFFF` with a crisp per-character vertical baseline pop (`+5.5px -> 0px`) while scrolling smoothly to keep the active character centered.
- **Phase B — 3D Perspective Zoom-Out & Sunset Player (`24.7s–28.8s` | `frames 741–864`)**:
  - On the `"All"` downbeat at `24.7s` (`frame 741`), smooth dolly zoom-out (`macroScale -> 1.0 -> 0.95`, `Easing.bezier(0.25, 1, 0.5, 1)`) into 3D perspective (`rotateY: -1deg -> -6.5deg` iOS / `-11deg` macOS, `rotateX: 0.5deg -> 2.5deg`) reveals the embedded sunset-sky 2026 Glass-Pill Video Player (`#1B67B9 -> #6A9ACE -> #E6B587`).
  - Centered `Poppins` 600 Italic white subtitles reveal left-to-right (`0% -> 100%` `#FFFFFF`) against the sunset gradient:
    - `24.7s–26.6s` (`frames 741–798`): `"All this time I'm thinking"`
    - `26.7s–28.5s` (`frames 801–855`): `"I'm strong enough to sink it"`
- **Transition Out (`28.5s–28.8s` | `frames 855–864`)**: High-velocity upward camera whip-pan streaking the YouTube window downward (`0 -> height * 1.15`, `blurY: 26px`) over the shared crimson studio backdrop into Scene 7.

---

### Scene 7: Kinetic Typo Finale (`28.8s–35.0s` | `frames 864–1050`)

- **Environment**: Shared dark-crimson radial vignette backdrop (`#3E0F11 -> #1C0607 -> #0E0304`), synchronized upward whip-in (`28.5s–28.95s`).
- **Typography**: Monumental uppercase `Poppins` 900 (`132px` portrait / `186px` landscape, `scaleX(0.84)`, `lineHeight: 0.94`), pre-rendered as `0.24` ghost text and snapping crisply to `#FFFFFF` over 4–5 frames per word on beat (no blur, no per-word bounce).
- **Choreography (True 180° 3D Camera Z-Roll + `rotateY(-8deg)` Perspective Stage)**:
  - `28.8s` (`frame 864`): `"OH, NO,"` illuminates above `"I DON'T NEED YOU"` as camera pushes `0.94x -> 1.10x` with subtle horizontal tracking.
  - `29.6s–30.65s` (`frames 888–920`): `"I DON'T NEED YOU"` illuminates word-by-word (`I`, `DON'T`, `NEED`, `YOU`) centered in frame.
  - `30.65s–31.10s` (`frames 920–933`): True 180-degree 3D camera Z-roll (`rotateZ: 0deg -> 180deg` outside the `rotateY(-8deg)` 3D stage, with `9px` rotational blur) flips the entire camera view upside-down, parking `"I DON'T NEED YOU"` inverted (`opacity: 0.32`) above center while `"BUT I MISS YOU / COME HERE"` (pre-rotated `180deg` in world space) appears right-side-up directly beneath it.
  - `31.1s–33.4s` (`frames 933–1002`): `"BUT I MISS YOU"` then `"COME HERE"` illuminate cleanly from `0.24` ghost grey to `#FFFFFF` while the camera tracks horizontally (`+38px -> -34px`) and pushes `1.06x -> 1.14x`.
  - `33.4s–34.2s` (`frames 1002–1026`): Sustained hold with subtle scale pulse synced to the `33.9s` (`frame 1017`) clap hit.
- **Fade Out (`33.4s–35.0s` | `frames 1002–1050`)**:
  - Audio fades smoothly to `0` from `33.4s` to `35.0s` (`frames 1002–1050`).
  - Visuals fade globally to `#000000` from `34.2s` to `34.85s` (`frames 1026–1046`), holding pure `#000000` through `35.0s` (`frame 1050`).

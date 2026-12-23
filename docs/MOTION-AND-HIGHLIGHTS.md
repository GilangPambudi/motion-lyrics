# 30 FPS Forensic Motion & Highlight System

> Describes the first engine, which is no longer registered. Both formats now follow [`PORTRAIT-ENGINE.md`](PORTRAIT-ENGINE.md). A later measurement found several claims about the reference below to be wrong, including ghost text, springs, `rotateZ` tilt and the fold timing.

This document captures the verified 30 FPS, 1,059-frame forensic analysis of the reference video (`C:\Users\ASUS\Desktop\lirik.mp4`, `35.317s`, `828x576`, `30 fps`) and how the `motion-lyrics` engine implements every camera move, transition, and highlight mechanic for both `platform: "ios"` (`1080x1920`) and `platform: "macos"` (`1920x1080`).

## 1. Core Principle: Virtual 3D Camera vs. Independent Objects

The reference video does **not** move polite wide `1.0x` windows around a static screen. Its kinetic impact comes from **four unified 3D worlds** driven by an aggressive **Virtual 3D Camera (`1.0x` establishing <-> `1.54x–2.42x` macro focal framing)**, with local object animations occurring only at specific physical beats:

| Unified 3D World | Scenes | Virtual 3D Camera Motion | Independent Local Object Motion |
|---|---|---|---|
| **World A — OS Desktop** | `S1 Notes` + `S2 Google & Notification` | Establish `1.0x` -> macro push onto Notes -> zoom out `1.0x` -> macro push onto Google -> **active up-left swing + macro lock onto Notification** -> downward vertical whip-pan. | 1. Notes local `-360deg` `rotateY` flip + slide to left desktop edge (stays planted!). 2. Safari local `88deg -> 0deg` `rotateY` open on right overlapping Notes. 3. Notification spring drop into World A. |
| **World B — Dark Stage** | `S3 iMessage` -> `S4 Apple Music` | Macro `-2.8deg` framing on iMessage -> direct horizontal whip-pan left-to-right -> macro zoom + rightward word-chase across ONE static Apple Music canvas -> rapid clockwise spin `0deg -> +82deg`. | 1. iMessage bubbles spring up pre-sized with left-to-right letter illumination. 2. Apple Music active words lift individually from dropped/blurred below baseline to crisp `#FFFFFF`. |
| **World C — Ruled Paper** | `S5 Notebook Paper` | Hard match-rotation cut from S4 continuing clockwise spin (`-142deg -> -36deg -> 0deg -> +10deg`) + continuous zoom-out (`1.85x -> 1.32x -> 0.94x`) + downward focal tracking over stationary paper. | 1. Stacked 3D `rotateX` hinged paper flaps folding backward (`82deg`/`83deg`) into permanent thin seams while the next italic phrase unfolds forward (`-72deg -> 0deg`). |
| **World D — Crimson Studio** | `S6 YouTube` + `S7 Kinetic Finale` | Macro search lock (`1.72x`/`1.78x`) -> 3D projective dolly zoom-out (`rotateY`) -> upward vertical whip-pan directly into Finale -> horizontal word tracking -> **180-degree 3D camera Z-roll** inverting left/right foreshortening on both lines. | 1. YouTube window slides physically in from right over dimming S5 paper. 2. S6 search bar per-char ghost-to-white vertical pop & sunset player subtitle reveal. 3. S7 ghost-to-white word illumination & inverted top-line dim to `0.32`. |

## 2. World A Camera Keyframes (`LyricComposition.tsx`)

Resting world geometry (offsets relative to canvas center):
1. **iOS 27 (`1080x1920`)**:
   - Notes card: `840x1020`, `baseX = 0`, `baseY = 0` -> parks at `x = -310, y = +20` after flip.
   - Safari/Google card: `840x1040`, rests at `baseX = +115, baseY = +30`.
   - `DesktopNotificationBanner`: `490x98`, `top: 290`, centered (`ox = 0, oy = -621`).
2. **macOS 27 (`1920x1080`)**:
   - Notes card: `1040x610`, `baseX = -100`, `baseY = -8` -> parks at `x = -430, y = +18` after flip.
   - Safari/Google card: `1120x640`, rests at `baseX = +250, baseY = +12` (left edge `ox = -310` so Notes peeks visibly on the far left during macro Google).
   - `DesktopNotificationBanner`: `560x98`, `top: 175`, `marginLeft: +40` (`ox = +40, oy = -316`).

Exact World A camera sequence (using *Love Me Not* timing as baseline):

| Phase | Time (`love-me-not`) | iOS 27 (`scale`, `x`, `y`, `rotZ`) | macOS 27 (`scale`, `x`, `y`, `rotZ`) |
|---|---|---|---|
| **1. Establish Hold** | `0.00s–0.16s` | `1.0`, `0`, `0`, `0deg` | `1.0`, `0`, `0`, `0deg` |
| **2. Notes Macro Push-In** | `0.16s–0.68s` (`EASE_EXPO_OUT`) | `1.0 -> 1.56`, `0 -> +112`, `0 -> +285`, `0 -> +1.2deg` | `1.0 -> 2.15`, `0 -> +450`, `0 -> +210`, `0 -> +1.4deg` |
| **3. Notes Creep & Line Track** | `0.68s–4.05s` | `1.56 -> 1.62`, `+112 -> +130`, `+285 -> +115`, `+1.2 -> -2.4deg` | `2.15 -> 2.28`, `+450 -> +390`, `+210 -> +50`, `+1.4 -> -2.8deg` |
| **4. Zoom-Out Dual-Window Flip** | `4.05s–4.75s` (`EASE_EXPO_OUT`) | `1.62 -> 1.0`, `+130 -> 0`, `+115 -> 0`, `-2.4 -> 0deg` | `2.28 -> 1.0`, `+390 -> 0`, `+50 -> 0`, `-2.8 -> 0deg` |
| **5. Google Macro Push-In** | `4.75s–5.35s` (`EASE_EXPO_OUT`) | `1.0 -> 1.66`, `0 -> -110`, `0 -> -10`, `0 -> -2.6deg` | `1.0 -> 1.98`, `0 -> -210`, `0 -> -40`, `0 -> -2.8deg` |
| **6. Google Typing Creep** | `5.35s–7.40s` | `1.66 -> 1.74`, `-110 -> -205`, `-10 -> -30`, `-2.6deg` | `1.98 -> 2.08`, `-210 -> -290`, `-40 -> -60`, `-2.8deg` |
| **7. Notification Highlight Lock** | `7.40s–7.78s` (hold to `8.50s`) | `1.74 -> 1.88`, `-205 -> +58`, `-30 -> +810`, `-2.6 -> -3.0deg` | `2.08 -> 2.42`, `-290 -> -72`, `-60 -> +570`, `-2.8 -> -3.1deg` |
| **8. Vertical Whip-Pan Exit** | `8.50s–8.80s` (`EASE_WHIP`) | `whipY: 0 -> -height * 1.05`, `blurY: peak 28px` | `whipY: 0 -> -height * 1.05`, `blurY: peak 28px` |

During Phase 7 (`notifFocusP` `0 -> 1`), the desktop/Notes/Google wrapper behind `DesktopNotificationBanner` smoothly ramps `filter: blur(4.2px) brightness(0.74)` (approved by Master) while the Notification stays razor-sharp at ~71–85% viewport width.

## 3. All 6 Scene-by-Scene Highlight Mechanics

1. **Scene 1 — Notes (`NotesScene.tsx`)**:
   - No blinking caret. All words pre-render as crisp dim grey ghost text (`rgba(255, 255, 255, 0.24)`).
   - On each word's `startSec`, it illuminates over 5 frames (`EASE_EXPO_OUT`) to pure `#FFFFFF` with a subtle `4px -> 0px` upward micro-lift; completed earlier lines settle softly to `0.92` opacity so the active line leads.
2. **Scene 2 — Google Search + System Notification (`GoogleSearchScene.tsx`)**:
   - Search query sits on one clean `whiteSpace: "nowrap"` line inside the rounded pill; characters activate smoothly from `#9CA3AF` (`opacity: 0.35`, `translateY: 2px`) to crisp `#111111` (`opacity: 1`, `0px`) with no blinking cursor block.
   - Notification (`DesktopNotificationBanner`): springs down (`SPRING_NOTIFICATION`) inside World A while the camera swings up-left & zooms onto it + subtle DOF blur/dim on Google behind.
3. **Scene 3 — OLED iMessage (`IMessageScene.tsx`)**:
   - Macro zoom (`1.58 -> 1.68` iOS / `1.88 -> 2.02` macOS), `-2.8deg` Dutch tilt, anchored vertically (`baseCamY: -305` iOS / `-190` macOS) so 1–3 giant blue bubbles + Liquid Glass composer rim own the frame.
   - Bubbles render all characters inline (`whiteSpace: "nowrap"`) so every pill is **pre-sized to its full phrase width** from frame 1 (zero layout jitter or wrapping overflow), while individual characters fade smoothly `0 -> 0.45 -> 1.0` over 3 frames left-to-right.
   - Newest bubble renders at `brightness(1.04)` and `opacity: 1`; previous bubbles settle to `0.78` opacity.
4. **Scene 4 — Apple Music (`MusicPlayerScene.tsx`)**:
   - One locked static canvas (album art, title, artist, and all 5 lyric lines move and scale together).
   - Inactive surrounding lines render muted dusty rose-grey (`rgba(255, 220, 220, 0.40)`) with gentle `blur(0.6px)`.
   - Unreached words in active lines stay **crisp** (zero blur) at `rgba(255, 220, 220, 0.34)` on baseline. Right at `wordStart`, each active word lifts over 6 frames (`EASE_LIFT`) from `+14px` drop + `blur(4px)` -> `0px` + `blur(0px)` + `#FFFFFF`.
   - Camera zooms `1.05 -> 1.54` (iOS) / `2.05` (macOS) and smoothly pans horizontally across each active line (`+115 -> -35` / `+120 -> -20` iOS; `+220 -> -180` / `+200 -> -200` macOS) while shifting `y` from `+40` to `-45` on line 2.
5. **Scene 5 — 3D Ruled Notebook Paper (`NotebookPaperScene.tsx`)**:
   - Words reveal cleanly left-to-right via pure opacity ramp (`0.10 -> 1.0` over `0.16s`, zero blur, zero vertical drop) in bold condensed crimson (`#BA161B`, `Poppins 900`, `scaleX(0.88)`).
   - Phrases sit in a centered vertical 3D seam column (`transformStyle: "preserve-3d"`, `perspective: 1200`) with zero coordinate overlap: completed phrases hinge backward `0deg -> 82deg`/`83deg` around their bottom edge (`50% 100%`) and remain visible (`opacity: 0.85`) as foreshortened 3D seams while the next italic phrase unfolds forward (`-72deg -> 0deg`) around `50% 0%`.
6. **Scene 6 — 2026 YouTube (`YouTubeScene.tsx`)**:
   - **Phase A (Search Macro)**: Camera locks at `1.72x` (iOS) / `1.78x` (macOS) onto the `#121212` search pill. Entire query pre-renders as dim grey ghost text (`rgba(255, 255, 255, 0.28)`). As `exactPos` sweeps `0 -> query.length + 2.0`, each active character illuminates to `#FFFFFF` with a crisp `Math.sin(t * Math.PI) * 5.5` downward-to-baseline vertical pop (clamped flat to `0` at `typingEndFrame`). Smooth `searchScrollX` keeps active letters centered.
   - **Phase B (Player Zoom-Out)**: Smooth `EASE_DOLLY` zoom-out (`macroScale -> 1.0 -> 0.95`) with 3D perspective (`rotateY: -6.5deg` iOS / `-11deg` macOS, `rotateX: 2.5deg`), revealing the sunset-sky player with crisp white italic subtitles revealing left-to-right (`0% -> 100%`, no ghost text).
7. **Scene 7 — Kinetic Finale (`KineticFinaleScene.tsx`)**:
   - Monumental condensed uppercase `Poppins 900` (`132px` iOS / `186px` macOS, `scaleX(0.84)`).
   - Upcoming words sit as crisp dim ghost text (`0.24`), illuminating to `#FFFFFF` over 4.5 frames on each vocal beat (no static blur, no per-word bounce).
   - **True 180-Degree Camera Z-Roll**: Outer `<CameraRig>` rolls `0deg -> 180deg` (`EASE_WHIP`, `9px` peak blur) OUTSIDE an inner `rotateY(-8deg)` 3D perspective stage. Pre-roll, left is closer/larger; post-roll, right is closer/larger on **both** the upside-down top line (dimmed `1.0 -> 0.32`) and the right-side-up bottom line (`closingGroups`, pre-rotated `180deg` in world space). Subtle horizontal pan tracks words across the closing clause, punctuated by `beatPulseScale` (`33.9s`) and global fade to `#000000`.

## 4. Transition Seam Map

| Boundary | Mechanism | Overlap Window | Notes |
|---|---|---|---|
| `S1 -> S2` | Camera zooms out `1.0x` + Notes local `-360deg` `rotateY` flip/park left + Safari `88deg -> 0deg` `rotateY` open right | `4.05s–4.85s` | Notes never unmounts; remains planted left through `8.80s`. |
| `S2 -> S3` | Downward vertical camera whip-pan (World A streaks upward off-screen) | `8.50s–8.80s` | `blurY` peak `28px`; iMessage whips in upward over `8.80s–9.10s`. |
| `S3 -> S4` | Simultaneous horizontal whip-pan left-to-right across shared dark canvas | `12.85s–13.25s` | Both scenes visible simultaneously during cross-pan (`blurX` peak `30px`). |
| `S4 -> S5` | Rapid clockwise camera spin (`0 -> +82deg`) into **hard match-rotation cut** (NO white flash!) | Cut at `16.00s` (`f480`) | S5 picks up clockwise momentum at `-142deg` (`218deg`) -> `0deg` -> `+10deg`. |
| `S5 -> S6` | Dark angled YouTube slides physically from right (`-6deg -> 0deg`) over dimming paper | `20.25s–20.65s` | Paper dims `brightness: 1.0 -> 0.06` and `opacity: 1 -> 0` behind YouTube. |
| `S6 -> S7` | Upward camera whip-pan on shared dark-crimson radial vignette backdrop | `28.50s–28.85s` | YouTube streaks down (`+height * 1.15`) as Finale drops in from directly above. |

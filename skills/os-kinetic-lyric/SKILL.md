---
name: os-kinetic-lyric
description: OUTDATED, kept as history of the first engine. To make a video use the lyric-video skill in .agents/skills/lyric-video instead. Production-grade dual-platform motion-graphic lyric video architecture in Remotion v4, React, TypeScript, and CSS 3D. Distilled from the 7-scene OS/web-to-kinetic-typography escalation of lirik.mp4 (35.317s, 828x576, 30fps) and adapted for Portrait 9:16 iOS (1080x1920, platform "ios") and Landscape 16:9 macOS/iPadOS (1920x1080, platform "macos").
---

# OS Kinetic Lyric Video Skill (`os-kinetic-lyric`)

> **Outdated.** This describes the first engine, whose motion was rejected as stiff. To make a video, follow [`.agents/skills/lyric-video/SKILL.md`](../../.agents/skills/lyric-video/SKILL.md).

This skill defines the visual grammar, dual-platform OS UI chrome, motion mathematics, UI palette specifications, typography hierarchy, audio-visual synchronization workflow, and multi-song repository architecture for building deterministic multi-UI kinetic lyric videos in Remotion v4 + React + TypeScript + CSS 3D.

> **MANDATORY PRE-BUILD & PRE-RENDER PLATFORM GATE**
>
> **ALWAYS ask the user before building or rendering** which target format they want:
> 1. **Portrait 9:16 (`1080x1920`, `platform: "ios"`)** — authentic modern **iOS 27 Liquid Glass** UI (thin-bezel iPhone 17 Pro aesthetics, centered Dynamic Island, sculptural pearl/champagne/taupe satin ribbon wallpaper, Liquid Glass squircle icons + `Search` pill + 4-icon `[Phone, Safari, Messages, Music]` dock, floating Liquid Glass Safari bar, bottom Home Indicator, **NO macOS traffic lights**).
> 2. **Landscape 16:9 (`1920x1080`, `platform: "macos"`)** — authentic **macOS 27 Liquid Glass** desktop UI (top macOS menu bar `[Apple | Finder File Edit View Go Window Help ...]`, sculptural pearl/champagne/taupe satin ribbon wallpaper, floating Liquid Glass windows with red/yellow/green traffic lights, Liquid Glass dock with `Finder–Settings | Downloads & Trash`, and the 2026 YouTube Glass-Pill Video Player).
> 3. **Both** — register and/or render both `Portrait` (iOS 27) and `Landscape` (macOS 27) compositions.
>
> Never assume a single target or trigger a build/render before the user confirms Portrait (iOS), Landscape (macOS/iPadOS), or Both.

---

## 1. Concept & Emotional Arc

The `os-kinetic-lyric` pattern turns a 30–40 second musical arc (typically verse/pre-chorus build into chorus climax and outro release) into a 7-scene escalation from private digital intimacy to full-bleed kinetic typography.

```
[1. Notes] -> [2. Google Search + Notification] -> [3. iMessage] -> [4. Music Player] -> [5. 3D Notebook Paper] -> [6. YouTube Search-to-Player] -> [7. Kinetic Typo Finale]
```

### Narrative Progression
1. **Scene 1 — Notes (Private Thought)**: An unsent thought in dark-mode Notes sitting inside a unified 3D desktop world (`WaterDesktop`). Camera holds `1.0x` briefly, then rapidly pushes in to **`2.4x` macro** onto the active text while upcoming words sit as dim grey ghost text and illuminate cleanly word-by-word into `#FFFFFF`.
2. **Scene 2 — Google Search + Notification Hook (Questioning + Interruption)**: Camera pulls back to `1.0x` desktop as Notes performs an independent 3D `rotateY` flip and **stays planted on the left side of the desktop**, while Safari/Google rotates open around `rotateY` on the right overlapping Notes' edge. Camera pushes back in to **`2.2x` macro** on the Google search bar typing letter-by-letter; then on the hook lyric, a System Liquid Glass notification drops into the 3D desktop world and the **camera actively swings up-left + pushes in (`~2.45x`) onto the notification** so it spans ~85% of the frame width while Google recedes down-right.
3. **Scene 3 — iMessage (Direct Confession)**: Fast downward vertical camera whip-pan streaking Notification, Google, Notes, and Dock upward into OLED pitch-black iMessage at **`~2.3x–2.5x` macro**. Giant blue bubbles (~85% viewport width) spring up above the composer rim, pre-sized for each phrase while letters illuminate left-to-right inside each bubble.
4. **Scene 4 — Streaming Music Lyrics (Pre-Chorus Lift)**: Direct horizontal whip-pan left-to-right across a shared dark canvas into a **single static Apple Music UI canvas** (no independent lyric scrolling). Camera pushes from `1.0x -> ~2.4x` macro while panning horizontally right to chase every active word as it lifts from dropped/blurred/dim below the baseline into crisp `#FFFFFF` on baseline.
5. **Scene 5 — 3D Ruled Notebook Paper (Physical Chorus Explosion)**: Camera spins clockwise (`0deg -> +80deg`) into a **hard match-rotation cut (NO white flash)** onto stationary warm ivory ruled paper continuing the exact same clockwise spin (`218deg -> 360deg/0deg`) while zooming out continuously (`~5 -> ~17` ruled lines visible). Bold condensed crimson caps reveal word-by-word and perform true 3D `rotateX` hinge-folds along shared top/bottom edges, staying visible as razor-thin folded seams.
6. **Scene 6 — 2026 YouTube Search-to-Player (Reflective Reframing)**: The angled dark YouTube window slides over the notebook paper as the paper dims out into a dark crimson studio void. Camera locks at **`~1.65x` macro** onto the `#121212` search bar where upcoming words sit as dim grey ghost text (`~30%` opacity) and activate left-to-right with per-character vertical pop-up into `#FFFFFF`; on the downbeat, camera zooms out in 3D projective perspective to reveal the full 2026 Glass-Pill Video Player with centered sunset-sky subtitles.
7. **Scene 7 — Kinetic Typo Finale (Emotional Climax & Release)**: Upward vertical whip-pan on the **exact same dark-crimson 3D world** directly above the YouTube window into monumental condensed uppercase typography (`~27–29%` viewport height). Upcoming words pre-render as dim grey ghost text and illuminate to `#FFFFFF` while the camera whip-pans right across each word; at the pivot beat, the **3D camera itself rolls 180° around its Z-axis** (inverting perspective on both lines) so the opening clause hangs upside-down dimmed to `~30–35%` above the closing white line, then fades cleanly with the audio tail into `#000000`.

---

## 2. Complete Anatomy of All 7 Scenes, 30 FPS Camera-vs-Object Architecture & Highlight System

Every scene specification below reflects the **verified 30 FPS 1,059-frame forensic breakdown of `lirik.mp4` (`35.317s`, `828x576`, `30fps`)** combined with native **iOS 27 (`platform: "ios"`, `1080x1920`)** and **macOS 27 (`platform: "macos"`, `1920x1080`)** Liquid Glass UI chrome.

### Core Motion Law: Virtual 3D Camera vs. Independent Objects (Verified 30 FPS)
Never confuse camera motion with window motion. `lirik.mp4` achieves its tactile energy through **four unified 3D stages** driven by an aggressive **Virtual 3D Camera (`1.0x` wide establishing <-> `1.65x–2.5x` macro focal zoom)**, with objects moving independently ONLY at specific physical beats:

| Unified 3D World | Scenes | What Moves via Virtual 3D Camera | What Moves Independently (Object Local Motion) |
|---|---|---|---|
| **World A — Unified OS Desktop** | `S1 Notes` + `S2 Google & Notification` | Wallpaper, Status/Menu Bar, Dock, Notes, Safari, and Notification all move/zoom/roll together (`1.0x` desktop -> `2.4x` Notes macro -> `1.0x` flip reveal -> `2.2x` Google macro -> `2.45x` up-left Notification focus -> downward vertical whip-pan). | 1. Notes local `rotateY` 360° flip during `S1->S2` (returns front-facing and **remains planted on the left side**). 2. Safari local `rotateY` open (`90deg -> 0deg`) on the right overlapping Notes. 3. Notification local slide-in from top into the 3D world. |
| **World B — Shared Dark Canvas** | `S3 iMessage` -> `S4 Apple Music` | Direct horizontal whip-pan left-to-right across one dark backdrop (`#000000 -> #2b0509`). In `S4`, album art, title, and all 5 lyric lines stay **rigidly locked** on one static canvas while the camera zooms `1.0x -> 2.4x` and pans horizontally right chasing each active word, then rolls clockwise `0deg -> +80deg`. | 1. `S3` bubbles spring upward from composer rim while letters illuminate inside pre-sized bubbles. 2. `S4` active words lift individually from dropped/blurred below baseline into crisp `#FFFFFF`. |
| **World C — Ruled Paper Plane** | `S5 Notebook Paper` | Hard match-rotation cut from `S4` (`+80deg` -> `218deg -> 360deg/0deg -> +12deg`) while zooming continuously OUT (`~5` ruled lines tall -> `~17` ruled lines tall) over a stationary ruled sheet. | 1. Two true 3D `rotateX` hinged paper flaps that fold `90deg` backward into Z-depth along shared edges and stay visible as foreshortened seams (`WHAT HAPPENED` above `TO YOU`; `WHY YOU'RE OUT` beneath `ON YOUR OWN`). |
| **World D — Crimson Studio Stage** | `S6 YouTube` + `S7 Kinetic Finale` | Stationary 3D YouTube plane + `S7` typography placed **directly above YouTube** on the same dark-crimson vignette void. Camera locks at `~1.65x` macro search -> zooms out in 3D perspective to full player -> whip-pans **UPWARD** into `S7` -> pans right across words -> **camera itself rolls 180° around Z-axis** (inverting projective foreshortening on BOTH lines). | 1. YouTube window initial slide-in over dimming `S5` paper. 2. `S6` per-character ghost-to-white vertical pop-up in search bar & cursive/italic reveal in video player. 3. `S7` ghost-to-white word illumination & upside-down top-line dim to `~30–35%`. |

### Universal Highlight System Across All 7 Scenes
Active lyrics must NEVER look flat or dwarfed by UI chrome. Every scene combines **macro camera framing** with a scene-specific **contrast/kinetic highlight**:
1. **S1 Notes**: `~2.2x–2.4x` macro push-in onto active text + **pre-rendered dim grey ghost text (`~30–35%` opacity)** illuminating word-by-word into **100% pure `#FFFFFF`** (no typing caret).
2. **S2 Google Search**: `~2.0x–2.2x` macro push-in onto the search bar (Notes edge stays visible on left!) + smooth letter-by-letter grey-to-black activation inside the search pill.
3. **S2 Notification Hook (CRITICAL HIGHLIGHT)**: The System Liquid Glass notification lives inside the 3D desktop world at macro scale (~85% screen width), AND the **camera actively swings UP-LEFT and pushes IN (`~2.2x -> ~2.45x`) straight onto the notification** (pushing Google down-right) + optional subtle depth-of-field backdrop blur/dim on Google so the Liquid Glass notification pops with total visual priority.
4. **S3 iMessage**: `~2.3x–2.5x` macro crop showing 1–2 giant `#0091FF` bubbles (~85% width) above the composer rim + pre-sized bubbles with smooth **left-to-right letter illumination** (`~45% -> 100%` white) and camera drift re-centering each bubble.
5. **S4 Music Player**: Inactive surrounding lines muted to `~45%` dusty rose-grey + active words entering **dropped below baseline (`+14px`), softly blurred (`4px`), and dim (`~30%`)** before snapping crisp `#FFFFFF` on baseline while the camera zooms **`1.0x -> ~2.4x`** and pans horizontally right chasing each illuminated word.
6. **S5 Notebook Paper**: High-contrast crimson caps on bright ivory paper + sequential left-to-right word opacity reveal (`10% -> 100%`) + active phrase seizing focus while the previous phrase folds `90deg` back along a shared 3D `rotateX` seam (never overlapping the next phrase cleanly).
7. **S6 YouTube**: Phase A locks **`~1.65x` macro** onto the search bar with **dim grey ghost text (`~30%`)** activating per-character with a **subtle downward-to-baseline vertical pop (`+6px -> 0px`) into `#FFFFFF`**; Phase B snaps out in 3D perspective so crisp white italic subtitles pop cleanly against the deep sunset sky.
8. **S7 Kinetic Finale**: Monumental **`~27–29%` viewport height** condensed uppercase type + **dim grey-mauve ghost text (`~25–35%`)** illuminating cleanly to **100% `#FFFFFF`** on beat + horizontal camera whip-pan tracking every word + **180° camera Z-roll** dimming the inverted top clause to `~30–35%` so the bottom active clause owns 100% visual focus.

### Shared Desktop (`WaterDesktop` — World A: Scenes 1 & 2, iOS 27 & macOS 27 Liquid Glass)
- **Backdrop**: Sculptural pearl / champagne / taupe satin ribbon wallpaper layered with soft optical depth highlights (evolving the classic `WaterDesktop` environment into the **iOS 27 & macOS 27 Liquid Glass** visual standard).
- **iOS 27 (`9:16`, `platform: "ios"`)**: Modern iOS 27 status bar (time left, 4 ascending rounded signal bars + 3-piece Apple Wi-Fi + borderless 2:1 solid two-tone pill battery right) + centered Dynamic Island + Liquid Glass squircle app icons + frosted `Search` glass pill + 4-icon Liquid Glass dock `[Phone, Safari, Messages, Music]` + bottom Home Indicator. Notes and Safari float as angled cards over the unified iOS 27 home screen world so the `1.0x` desktop <-> `2.2x–2.45x` macro camera choreography works cleanly in `9:16`.
- **macOS 27 (`16:9`, `platform: "macos"`)**: Transparent top macOS 27 menu bar switching dynamically with the active window (`Notes` -> `Safari`, right side: borderless battery, 3-piece Wi-Fi, Spotlight, Control Center outline+fill glyph, `Fri Oct 23  23:42`) + floating Liquid Glass windows (Notes stays planted left after flip; Safari overlaps right) + 15-icon Liquid Glass dock `[Finder–Settings | Downloads & Trash]`.

### Scene 1: Dark Notes over Liquid Glass Desktop
- **Role**: Opening verse / private draft.
- **Backdrop / Environment**: Unified `WaterDesktop` (`iOS 27` / `macOS 27` Liquid Glass).
- **Platform UI Chrome**:
  - **iOS 27 (`9:16`)**: Floating dark Notes card (`#1E1E20`) with circular smoked Liquid Glass `<` back button + Share/`...` capsule + bottom floating Liquid Glass toolbar pill & trailing compose circle (NO macOS traffic lights).
  - **macOS 27 (`16:9`)**: Floating dark Notes window (`#1E1E20`) on left-center of desktop with Liquid Glass specular border (`1px solid rgba(255,255,255,0.18)`), red/yellow/green traffic lights + `Aa` pill toolbar (`#2B2B2E`, `#3F3F44`).
- **Typography Role**: `Inter` `700` (`UI_FONT_FAMILY`), left-aligned; upcoming words pre-rendered in dim grey (`rgba(255,255,255,0.32)`), active words illuminated to `#FFFFFF`.
- **Reveal & Camera Mechanics**: Hold `1.0x` desktop briefly (`~4–6` frames), then fast expo-out camera push-in to **`2.2x–2.4x` macro** onto top-left Notes text with gentle roll drift (`+2deg -> 0deg -> -4deg`) as words illuminate cleanly from ghost grey to pure `#FFFFFF`.
- **Transition Out (Both Platforms)**: Camera zooms out to `1.0x` desktop while Notes independently rotates around its Y-axis (`rotateY` flip) and settles back front-facing on the **left side of the desktop** as Scene 2's browser rotates open around `rotateY` on the right overlapping Notes' right edge.

### Scene 2: Google Search + System Liquid Glass Notification Hook
- **Role**: Inquiry + sudden high-priority external interruption.
- **Backdrop / Environment**: Same unified `WaterDesktop` world with Notes remaining visibly planted on the left behind Safari/Google's left edge.
- **Platform UI Chrome**:
  - **iOS 27 (`9:16`)**: Floating Mobile Safari card (**NO traffic lights**), white Google search canvas (`#FFFFFF`), compact floating Liquid Glass bottom Safari bar (`<` + `google.com` lock URL pill + `...`).
  - **macOS 27 (`16:9`)**: Liquid Glass dark-chrome desktop Safari window (`#222326`) + macOS traffic lights + `google.com` URL bar above white Google Search (`#FFFFFF`).
  - **Shared Google & System Notification Elements**: 4-color Google wordmark (`#4285F4`, `#EA4335`, `#FBBC05`, `#34A853`), rounded search input bar with `#1F1F1F` text, and an authentic **System Liquid Glass Notification Banner** (`<LiquidGlassSurface>` smoked dark glass with real edge refraction, `#30D158` green Messages badge, `?` avatar, `???` sender, `now` timestamp, and bold hook lyric — **NEVER solid purple**).
- **Typography Role**: `Inter` `500` `#1F1F1F` for search query; `Inter` `600` sender + `Inter` `500/600` body `#FFFFFF` in the System Liquid Glass notification.
- **Reveal & Camera Mechanics**: Camera pushes smoothly from `1.0x -> ~2.1x–2.2x` macro onto the Google search bar (`-3deg` roll, Notes edge peeking on far left) while query letters activate smoothly letter-by-letter (`grey -> black`, no harsh caret). On the notification hook beat, the System Liquid Glass banner slides into the 3D desktop world AND the **camera actively swings UP-LEFT and pushes IN (`~2.2x -> ~2.45x`) directly onto the notification** (pushing Google down-right, with optional subtle DOF blur/dim on Google behind it).
- **Transition Out**: Fast downward camera whip-pan (`cubic-bezier(0.65, 0, 0.35, 1)`) streaking Notification, Google, Notes, and Dock upward with strong vertical directional blur across a brief dark void into OLED iMessage.

### Scene 3: OLED Dark iMessage
- **Role**: Direct message / emotional closeness.
- **Backdrop / Environment**: Pure OLED pitch black (`#000000`) full-bleed canvas.
- **Platform UI Chrome**:
  - **iOS 27 (`9:16`)**: Full iOS 27 Messages layout (`#0091FF` bubbles with top specular rim, floating smoked glass `+` & `iMessage` composer pill, top floating header), framed by the virtual camera at **`~2.2x–2.4x` macro** onto the active bottom bubbles + composer rim (so status bar & top header sit above the macro crop while 1–2 massive bubbles dominate ~85% of viewport width).
  - **macOS 27 (`16:9`)**: Clean OLED thread framed at **`~2.3x–2.5x` macro** on `Today 23.42` + 1–2 huge `#0A84FF` bubbles above the composer rim.
- **Typography Role**: All-lowercase `Inter` `500` (`#FFFFFF`) inside blue bubbles.
- **Reveal & Camera Mechanics**: Each bubble springs upward from the composer bar (`spring` stiffness `320`, damping `26`) **already pre-sized to its full phrase width**, while characters inside illuminate smoothly left-to-right (`~45% -> 100%` white). Camera holds a `-2.5deg` to `-3deg` Dutch tilt, smoothly panning/re-centering horizontally as wider bubbles land.
- **Transition Out**: Direct horizontal whip-pan left-to-right across the shared dark canvas (`#000000 -> #2b0509`) with horizontal directional blur — iMessage bubbles exit left in the exact same frames Apple Music enters right (no cut, no flash).

### Scene 4: Streaming Music Player Lyrics
- **Role**: Pre-chorus tension build.
- **Backdrop / Environment**: Deep crimson radial gradient (`#5C1718` center/top-left -> `#3A0E0F` mid -> `#160506` outer vignette) — unified across both platforms.
- **Platform UI Chrome**:
  - **Both Platforms**: Compact square crimson album art tile (`#CC3424`) + track title + artist header rigidly locked above a 5-line lyric stack on **ONE static UI canvas** (lines do NOT scroll independently; header and all lines scale and pan together!).
  - **iOS 27 (`9:16`)**: Top-right floating crimson-smoked Liquid Glass `...` button, bottom progress bar + floating Liquid Glass mini transport capsule visible during the opening `1.0x` settle before the macro camera pushes in.
- **Typography Role**: `Inter` `700`, `#FFFFFF` for illuminated active words; inactive surrounding lines and unreached words dimmed to `rgba(255, 220, 220, 0.45)`.
- **Reveal & Camera Mechanics**: Each active word starts **dropped below baseline (`+14px`), softly blurred (`4px`), and dim (`~30%`)**, lifting crisply onto the baseline (`translateY -> 0`, `blur -> 0`, `opacity -> 1`) over `5–8` frames. Simultaneously, the virtual camera pushes from **`1.0x -> ~2.2x–2.4x` macro** and **pans rightward horizontally** chasing every newly illuminated word across the viewport so active words stay large inside `x ≈ 45–82%`.
- **Transition Out**: Rapid clockwise camera roll (`0deg -> +80deg`) with rotational motion blur -> **HARD MATCH-ROTATION CUT (NO white flash, NO cross-dissolve)** directly onto Scene 5's ruled paper continuing the exact same clockwise rotational momentum!

### Scene 5: 3D Ruled Notebook Paper
- **Role**: Chorus impact / analog contrast reset.
- **Platform Adaptation**: Analog full-bleed ruled paper — **unified across both iOS (9:16) and macOS (16:9)** (no OS window chrome).
- **Backdrop / Environment**: Stationary warm ivory ruled notebook paper (`#F7F5EE`) with evenly spaced `#DCD9CE` lines over a dark crimson void (`#160506`).
- **Typography Role**: Deep crimson (`#BA161B`) monumental uppercase `Poppins` `900` (and `Poppins` `900 Italic` on the response phrase), horizontally condensed (`scaleX(0.9)`).
- **Reveal Mechanics (Verified Dual-Direction 3D Hinge-Folds)**:
  - Words reveal cleanly left-to-right via pure opacity ramp (`10% -> 100%`, no blur/drop).
  - **Fold 1 (Phrase A -> Phrase B)**: Phrase A sits flat, then hinges **`90deg` backward into Z-depth (`rotateX`) along its BOTTOM edge** (shared with the TOP edge of Phrase B) into a permanent razor-thin foreshortened top seam above Phrase B — it never vanishes, and Phrase B stays upright above the fold for the remainder of the scene.
  - **Fold 2 (Phrase C -> Phrase D)**: Phrase C enters upright beneath Phrase B; then italic Phrase D unfolds **forward/upward toward the camera** from Phrase C's top edge while Phrase C folds **`90deg` backward/downward** into a hairline seam directly beneath Phrase D. Ensure strict timing separation so adjacent phrases never collide mid-fold.
- **3D Camera Choreography**: Starts in extreme macro (`~5` ruled lines tall) continuing the clockwise spin from `S4` (`218deg -> 360deg/0deg -> +12deg`) while smoothly **zooming OUT** continuously (`~5 -> ~8 -> ~14 -> ~17` ruled lines tall) and shifting focal anchor downward onto each new phrase.
- **Transition Out**: Scene 6's dark angled YouTube browser frame physically slides in from the right edge OVER the paper while the paper beneath dims rapidly (`#F7F5EE -> #120d0e -> #080203`) into the dark crimson studio void.

### Scene 6: 2026 YouTube Search-to-Player (Glass-Pill Player UI)
- **Role**: Post-chorus shift / reflective playback.
- **Backdrop / Environment**: Stationary 3D YouTube plane floating on the **exact same dark crimson studio stage** (`#0E0304 -> #3E0F11`) that holds Scene 7 directly above it.
- **Platform UI Chrome**:
  - **iOS 27 (`9:16`)**: Angled thin-bezel iPhone 17 Pro / iOS 27 viewport with Liquid Glass specular rim, NO macOS traffic lights, `#0F0F0F` 2026 YouTube header + `#121212` search capsule + sunset-sky 2026 Glass-Pill Video Player + Subscribe/action chips + Home Indicator.
  - **macOS 27 (`16:9`)**: Angled 3D Liquid Glass macOS 27 browser window (`#1C1E22` chrome with traffic lights) + `#0F0F0F` 2026 YouTube header (`≡`, `#FF0033` play icon, `YouTube`, centered `#121212` search capsule with `×` & `#222222` cap + mic pill, `+ Create`, Bell with `#FF0033` badge, channel avatar) + 2026 Glass-Pill Video Player.
  - **Shared 2026 Glass-Pill Player Content**: 16:9 sunset-sky gradient (`#1B67B9 -> #6A9ACE -> #E6B587`), bottom legibility scrim, full-width `5px` progress scrub bar (`#FF0033 -> #FF2777` gradient fill with `14px` `#FF2777` thumb), and floating dark-glass pill controls (`[||] [vol] [timestamp]` left + `[autoplay | CC | gear+HD | theater | fullscreen]` right).
- **Typography Role**:
  - Phase A (Search): `Inter` `500` inside `#121212` search pill; upcoming words pre-rendered as **dim grey ghost text (`rgba(255,255,255,0.30)`)**, illuminated per-character into `#FFFFFF`.
  - Phase B (Player Subtitle): `Inter` `600 Italic` `#FFFFFF`, centered in the sunset sky frame.
- **Reveal & Camera Mechanics**:
  - **Phase A**: Camera levels out (`-7deg -> 0deg`) and locks at **`~1.65x` macro** onto the YouTube icon + search pill (with only the top edge of the blue video player peeking below). As each vocal cue hits, a left-to-right text-animator sweep activates ghosted characters to `#FFFFFF` with a crisp **per-character vertical baseline pop (`translateY: +6px -> 0px`)**.
  - **Phase B**: On the musical downbeat, camera snaps smoothly OUT (`~1.65x -> 1.0x -> 0.95x`) into a **3D angled projective perspective** (`rotateY` foreshortening), revealing the entire player while italic sky subtitles reveal cleanly left-to-right (`0% -> 100%` white, no ghost text).
- **Transition Out**: High-velocity **upward camera whip-pan** (`cubic-bezier(0.65, 0, 0.35, 1)`) with heavy vertical directional blur streaking the YouTube window downward off the bottom edge while revealing Scene 7's opening word already waiting directly above it on the same dark crimson stage.

### Scene 7: Kinetic Typo Finale
- **Role**: Final hook, visual punchline, and fade-out.
- **Platform Adaptation**: Full-bleed crimson-to-black typography — **unified across both iOS (9:16) and macOS (16:9)** (no OS window chrome).
- **Backdrop / Environment**: Continuation of the exact same diagonal dark-crimson studio void (`#080202 -> #2A090A -> #521315`).
- **Typography Role**: Monumental uppercase `Poppins` `900`, condensed (`scaleX(0.88)`), sized to **`~27–29%` of viewport height** so active word chunks span `~85–95%` of screen width.
- **Reveal & Camera Mechanics**:
  - Upcoming words sit ahead of cue as **dim grey-mauve ghost text (`~25–35%` opacity)** and illuminate crisply to **100% `#FFFFFF`** on their exact vocal beat (no per-word scale pop or blur).
  - Camera **whip-pans horizontally right** along each line (with directional blur during fast pans) to frame each newly illuminated word center-stage.
  - At the pivot beat, the **3D camera itself rolls 180° clockwise around its Z-axis** (`~39` frames with peak rotational blur at `90deg`), inverting left/right perspective foreshortening across BOTH lines! The opening line now hangs upside-down above center and dims progressively to **`~30–35%` muted grey** as a clean echo, while the closing line lights up word-by-word in pure `#FFFFFF` beneath it as the camera pans horizontally right across the final words.
- **Transition Out**: Brief crisp hold on the final line, then smooth global fade to `#000000` paired with an aligned audio fade-out, holding pure black for the final `6–8` frames.

---

## 3. Exact Easing Curves, Motion Blur Rules, and Determinism Rules

### Verified Easing Curves (Remotion `Easing.bezier`)
Use Remotion's `Easing.bezier(...)` and `spring(...)` exclusively. Never approximate complex snaps with linear ramps.

| Motion Role | Curve / Physics | Parameters |
|---|---|---|
| Window entry & 3D zoom-in | Expo-out | `Easing.bezier(0.16, 1, 0.3, 1)` |
| Whip-pan transitions (X & Y) | Fast S-curve whip | `Easing.bezier(0.65, 0, 0.35, 1)` |
| Bubble rise / Word lift | Spring or fast ease-out | `spring({ stiffness: 320, damping: 26, mass: 1 })` or `Easing.bezier(0.22, 1, 0.36, 1)` |
| 3D Notebook `rotateX` hinge | Smooth cubic-out | `Easing.bezier(0.33, 1, 0.68, 1)` |
| YouTube macro dolly zoom-out | Smooth decel | `Easing.bezier(0.25, 1, 0.5, 1)` |

### Motion Blur Rules
1. **Directional Whip-Pan & Rotational Blur**: During whip-pans (`9–12` frames) and fast camera rolls (`S4->S5`, `S7` 180° roll), apply directional blur proportional to instantaneous velocity via SVG `<feGaussianBlur stdDeviation="dx,dy" />` or controlled CSS `blur(...)` only on the camera stage wrapper.
2. **Word Entry Softness**: In Scene 4 Apple Music, active words lift from `blur(4px)` + `+14px` drop + `0.30` opacity to crisp `#FFFFFF` on baseline over `5–8` frames. Scenes 1, 5, 6, and 7 use crisp ghost-text (`~30%`) -> `#FFFFFF` opacity ramps (plus vertical letter pop in S6 Search) without artificial static blur.
3. **Zero Static Blur**: Never leave residual sub-pixel blur (`0.2px`) on settled typography. Clamp blur cleanly to `0` once `progress >= 1`.

### Determinism Rules (Mandatory for Remotion)
1. **Frame-Driven Math Only**: Every transform, opacity, typed character count, cursor blink, scrub bar width, and camera angle MUST be computed from `useCurrentFrame()` and `useVideoConfig()` (`fps`).
2. **Forbidden APIs**:
   - NEVER use CSS `transition` or CSS `@keyframes` / `animation`.
   - NEVER use `Math.random()`, `Date.now()`, or `requestAnimationFrame`.
   - NEVER use `setTimeout` / `setInterval`.
3. **Deterministic Pseudo-Randomness**: If subtle flicker or organic offset is needed, use Remotion's seeded `random("seed-key")` or pure trigonometric combinations (`Math.sin(frame * k)`).
4. **Clamping**: Always pass `{ extrapolateLeft: "clamp", extrapolateRight: "clamp" }` to `interpolate(...)` unless intentional continuous extrapolation is explicitly desired.

---

## 4. Dual-Platform Aspect & Safe-Zone Framing Rules + Poppins Hierarchy

### Dual-Platform & Dual-Aspect Framing (Portrait 9:16 iOS & Landscape 16:9 macOS/iPadOS)

| Aspect & Platform Variant | `platform` | Resolution | FPS | Safe Zone Padding | UI Chrome & Layout Adaptation |
|---|---|---|---|---|---|
| **Portrait 9:16 (iOS 27)** | `"ios"` | `1080 x 1920` | `30` | Top `220px`, Bottom `280px`, Sides `72px` | Modern **iOS 27 Liquid Glass** iPhone 17 Pro aesthetics: centered Dynamic Island, sculptural pearl/champagne/taupe satin ribbon wallpaper, Liquid Glass squircle icons + `Search` glass pill + 4-icon `[Phone, Safari, Messages, Music]` dock, floating Liquid Glass Safari bar, 2026 YouTube Glass-Pill player, bottom Home Indicator, NO macOS traffic lights; keep critical lyrics inside `y: 280..1580`. |
| **Landscape 16:9 (macOS 27)** | `"macos"` | `1920 x 1080` | `30` | Top `84px`, Bottom `96px`, Sides `140px` | Authentic **macOS 27 Liquid Glass** desktop UI: translucent top menu bar (`[Apple \| Finder File Edit View Go Window Help ...]`), sculptural satin ribbon wallpaper, floating Liquid Glass windows (`1140px–1360px` wide) with specular glass borders & traffic lights, Liquid Glass dock (`Finder–Settings \| Downloads & Trash`), and 2026 YouTube Glass-Pill player (`[||] [vol] [timestamp]` + `[autoplay \| CC \| gear+HD \| theater \| fullscreen]`). |

### Safe-Zone & Platform Implementation Rule
Pass `width`, `height`, and `platform: "ios" | "macos"` from `LyricProjectConfig` / engine context into every scene component so window chrome, status bars, docks, Home Indicators, font scale factors, and camera pan distances render natively for the chosen platform without clipping or mixing macOS traffic lights into iOS frames.

### iOS 27 / macOS 27 Official Asset & Liquid Glass Measurement Spec

#### Official OS 27 Icon Assets (`public/assets/icons/os27/*.png`)
1. Store authentic Apple OS 27 squircle PNG icons in `public/assets/icons/os27/*.png` and map them via `OS27_ICON_PATHS` in `src/engine/liquidGlass.ts`:
   - `finder`, `apps`, `safari`, `mail`, `maps`, `photos`, `facetime`, `calendar`, `reminders`, `notes`, `music`, `messages`, `phone`, `app-store`, `settings`.
2. Render every icon deterministically in Remotion via `<Img src={staticFile(OS27_ICON_PATHS.<key>)} />` rather than hand-drawn placeholder SVGs.

#### Measured Liquid Glass Tokens (`src/engine/liquidGlass.ts`)
| Token | Surface Fill | Backdrop Filter | Specular Rim & Shadow |
|---|---|---|---|
| **Light `.regular` (`LIQUID_GLASS_LIGHT`)** | `rgba(255, 255, 255, 0.74)` | `blur(20px) saturate(190%)` | `inset 0 1px 0.5px rgba(255, 255, 255, 0.95), 0 0 0 0.5px rgba(0, 0, 0, 0.09), 0 10px 30px rgba(0, 0, 0, 0.10)` |
| **Dark Smoked (`LIQUID_GLASS_DARK`)** | `rgba(38, 38, 42, 0.74)` | `blur(20px) saturate(180%)` | `inset 0 1px 0.5px rgba(255, 255, 255, 0.24), 0 0 0 0.5px rgba(166, 166, 166, 0.28), 0 12px 32px rgba(0, 0, 0, 0.42)` |
| **Dock (`LIQUID_GLASS_DOCK`)** | `rgba(255, 255, 255, 0.24)` | `blur(26px) saturate(185%)` | `inset 0 1px 0.5px rgba(255, 255, 255, 0.65), inset 0 -1px 0.5px rgba(255, 255, 255, 0.22), 0 0 0 0.5px rgba(0, 0, 0, 0.14), 0 18px 46px rgba(14, 10, 8, 0.34)` |
| **Search Pill (`LIQUID_GLASS_SEARCH_PILL`)** | `rgba(255, 255, 255, 0.22)` | `blur(20px) saturate(180%)` | `inset 0 1px 0.5px rgba(255, 255, 255, 0.55), 0 0 0 0.5px rgba(0, 0, 0, 0.14), 0 8px 20px rgba(14, 10, 8, 0.22)` |

#### Authentic iOS 27 UI Patterns & Wallpaper
1. **Sculptural Satin Ribbon Wallpaper (`WaterDesktop`)**: Unified pearl, champagne, and warm taupe sculptural satin ribbon backdrop with soft optical highlights across both iOS 27 and macOS 27.
2. **Floating Circular `<` Back Buttons**: Always use floating `borderRadius: 999` glass circles with a clean chevron icon (`<`) instead of legacy `< AppName` text back buttons.
3. **Notes (iOS 27)**: Floating smoked glass bottom pill toolbar paired with a separated trailing circular compose glass button.
4. **Safari (iOS 27)**: Compact floating bottom glass bar (`<` circular glass back button + `google.com` URL pill + `...` circular glass button).
5. **Messages (iOS 27)**: Floating smoked Liquid Glass top header (`64x64` `<` circle + `64px`-tall contact capsule with `44x44` `#3A3A3C` `?` avatar & `???` & muted `>` + `64x64` FaceTime circle), `#0091FF` (`OS27_COLORS.blueDark`) bubbles with top specular rim, and floating smoked glass `+` circle + `iMessage` composer pill.
6. **Apple Music (iOS 27)**: Top-right `58x58` crimson-smoked Liquid Glass `...` button, `4pt` (`6px` scaled) determinate progress bar, and floating `68px`-tall crimson-smoked Liquid Glass playback transport capsule (`Prev`, `Pause ||`, `Next`) above the white Home Indicator.

### Dual Font Hierarchy (`Inter` for OS UI + `Poppins` for Kinetic Typography)
Load both `@remotion/google-fonts/Inter` (`UI_FONT_FAMILY`) and `@remotion/google-fonts/Poppins` (`POPPINS_FONT_FAMILY`) once in `src/engine/fonts.ts`:
- **`Inter` (`UI_FONT_FAMILY`)**: Used across all OS chrome and app interfaces (iOS 27 status bar, macOS 27 menu bar, Notes, Google/Safari, System Liquid Glass Notification, Messages, Apple Music, and YouTube), with `tabular-nums` on clocks, dates, and playback timestamps.
- **`Poppins` (`POPPINS_FONT_FAMILY`)**: Reserved for expressive monumental kinetic typography in **Scene 5 (3D Ruled Notebook Paper)** and **Scene 7 (Kinetic Typo Finale)**.

### Real SVG Edge-Refraction Liquid Glass & Status Bar Standard
- **Refraction Component**: Use `<LiquidGlassSurface>` (`src/engine/LiquidGlassSurface.tsx`, optics adapted from MIT-licensed `subh05sus/apple-glass-skill`) with configurable `LiquidGlassConfig` tokens (`blur`, `tint`, `refraction`, `rimLight`, `saturation`, `luma`, `chroma` in `src/engine/liquidGlass.ts`) — never hardcode glass values inside scenes and never use solid purple for system notifications.
- **Status Bar Accuracy (`src/engine/StatusBarIcons.tsx`)**:
  - **iOS 27**: Borderless 2:1 solid two-tone battery pill (white charged left, translucent uncharged right, tiny translucent right nub with gap), 3-piece Apple Wi-Fi (2 arcs + rounded bottom wedge), 4 ascending rounded signal bars, centered Dynamic Island.
  - **macOS 27**: Transparent top menu bar with dynamic active app menus (`Notes` -> `Safari`), right-side order: borderless solid battery -> 3-piece Wi-Fi -> Spotlight magnifying glass -> Control Center (top outlined capsule with right knob, bottom filled white capsule with left cutout knob) -> `Fri Oct 23  23:42`.
- **Dual Icon Mode (`iconStyle: "os27" | "neutral"`)**: `AppIconTile.tsx` supports local official OS 27 PNGs (`public/assets/icons/os27/`) and built-in original neutral vector icons.

| Scene | Font & Weight | Portrait `1080x1920` Size | Landscape `1920x1080` Size | Tracking (`letterSpacing`) | `scaleX` |
|---|---|---|---|---|---|
| **S1 Notes** | `Inter` `700` Normal | `62px` | `52px` | `-0.02em` | `1.0` |
| **S2 Google Query** | `Inter` `500` Normal | `32px–34px` | `27px–28px` | `-0.01em` | `1.0` |
| **S2 System Notification** | `Inter` `600` Title / `500` Body | `25px` / `27px` | `19px` / `20px` | `-0.01em` | `1.0` |
| **S3 iMessage Bubbles** | `Inter` `500` Normal (lowercase) | `44px` | `36px` | `-0.015em` | `1.0` |
| **S4 Music Lyrics** | `Inter` `700` Normal | `56px` | `46px` | `-0.025em` | `1.0` |
| **S5 Notebook Paper** | `Poppins` `900` Normal & Italic | `86px` | `84px` | `-0.03em` | `0.90` |
| **S6 YouTube Search** | `Inter` `500` Normal | `24px` | `23px` | `-0.01em` | `1.0` |
| **S6 YouTube Subtitle** | `Inter` `600` Italic | `42px` | `36px` | `-0.015em` | `1.0` |
| **S7 Kinetic Finale** | `Poppins` `900` Normal | `94px` | `112px` | `-0.035em` | `0.88` |

---

## 5. Audio-Visual Sync & Pacing Checklist

Before writing a single scene frame number, verify every lyric and musical cue directly against the actual audio file:

1. **Verify Sung Lyrics Against Audio First**: Never copy unverified online lyrics blindly. Listen to or inspect the exact song cut and omit un-sung ad-libs or backing vocals if they create dead visual holds or desync.
2. **Map Downbeats & Vocal Onsets**:
   - Mark major bar downbeats (`S4 -> S5` flash cut, `S6` Phase A -> Phase B zoom-out, `S7` upside-down Z-whip).
   - Mark exact second/frame onsets for every individual word (`S1`, `S4`, `S7`) and phrase/character span (`S2`, `S3`, `S5`, `S6`).
3. **Preserve Dark-Light-Dark Contrast Rhythm**:
   - `S1` Dark Notes (`#1E1E20`) over sculptural Liquid Glass desktop -> `S2` Bright White Google (`#FFFFFF`) + Smoked System Liquid Glass Notification -> `S3` Pitch Black iMessage (`#000000`) -> `S4` Deep Crimson (`#5C1718 -> #160506`) -> `S5` Bright Ivory Paper (`#F7F5EE`) -> `S6` Dark Crimson Studio (`#3E0F11 -> #0E0304`) -> `S7` Crimson-Black Finale (`#521315 -> #080202`).
4. **Overlap Handling**:
   - Allow `6–14` frames (`0.2s–0.45s`) of intentional transition overlap between adjacent scenes so card flips, whip-pans, and slide-overs never expose an unintended dead frame.
   - Ensure the incoming scene is mounted and opaque behind or beside the exiting scene throughout every transition window.
5. **Tail Release & Audio Fade**:
   - Fade audio smoothly over the final `1.2s–1.6s` (`36–48` frames) using Remotion `<Audio volume={(f) => ...} />`.
   - Fade visuals to `#000000` slightly ahead of or locked with the audio zero-crossing, holding pure black for `4–6` frames to prevent abrupt cutoffs.

---

## 6. Multi-Project Repository Workflow

This repository separates the reusable 7-scene engine (`src/engine/`) from individual song configurations (`projects/<song-slug>/` and `public/projects/<song-slug>/`).

### Mandatory Pre-Build & Pre-Render Platform Gate
1. **Ask Before Building or Rendering**: Before creating project files, modifying compositions, or running any render script, **ALWAYS ask the user** whether they want:
   - **Portrait 9:16 (`1080x1920`, `platform: "ios"`)**
   - **Landscape 16:9 (`1920x1080`, `platform: "macos"`)**
   - **Both**

### Adding a New Song Project
1. **Create Song Assets Directory**:
   - Place the audio file (`.ogg`, `.mp3`, or `.wav`) inside `public/projects/<song-slug>/audio.ogg` (reference via Remotion's `staticFile("projects/<song-slug>/audio.ogg")`).
2. **Create Song Project Directory (`projects/<song-slug>/`)**:
   - `README.md`: Document song title, artist, BPM, exact edited clip duration, audio/visual fade points, confirmed platform/aspect ratio(s) (`platform: "ios"` and/or `platform: "macos"`), and Remotion composition ID(s).
   - `storyboard.md`: Document the full frame-accurate Master Timeline Table (frames + seconds), word-by-word timestamps, camera choreography, transition overlaps, and platform summary.
   - `data.ts`: Export typed `LyricProjectConfig` data (including `platform: "ios" | "macos"`, metadata, audio path, duration in frames, scene timing ranges, per-word/per-phrase timestamps, UI labels, and palette overrides if any) for Portrait (iOS) and/or Landscape (macOS).
3. **Register in `projects/registry.ts`**:
   - Import the song's `LyricProjectConfig` exports and register both Portrait (`1080x1920`, `platform: "ios"`) and Landscape (`1920x1080`, `platform: "macos"`) compositions (or the user-selected target) in `SONG_PROJECTS` so `src/Root.tsx` automatically exposes each `<Composition />`.
4. **Verify & Render on Low-Resource Hardware**:
   - Confirm target platform (`Portrait iOS`, `Landscape macOS/iPadOS`, or `Both`) with the user first.
   - Run static checks first (`npx tsc --noEmit` and `npm run lint`).
   - Always render with `--concurrency=1` to protect CPU/RAM headroom.
   - Never run unasked `npm install`, dev servers, or full builds during planning/authoring phases.

---

## 7. Quality & Anti-Slop Guardrails

1. **Authentic OS & Web UI Palettes Only**: Stick strictly to verified system palettes (`#000000`, `#1C1C1E`, `#0091FF`, `#FFD600`, `#30D158`, `#F7F5EE`, `#BA161B`, `#0F0F0F`, `#121212`, `#FF0033`, `#FF2777`) and neutral Liquid Glass system materials for notifications and floating bars. Never invent generic purple/cyan neon gradients or arbitrary glow halos.
2. **Zero Code Comments**: Keep all `.ts`, `.tsx`, `.js`, and `.mjs` files completely free of `//`, `/* */`, and JSDoc comments. Document architecture and timelines in `README.md` and `storyboard.md`.
3. **General-Audience Content Only**: Keep placeholder UI details (notification sender `???`, timestamps `Today 23.42`, album art labels) neutral and song-appropriate—never personal names or private identifiers.
4. **Typography Precision**: Keep tight editorial tracking, deliberate `scaleX` compression on condensed display headlines (`S5` `0.90`, `S7` `0.88`), and clean contrast between dimmed context words and illuminated active words.

# UI System, Liquid Glass & Design Tokens

This document records all visual and platform-fidelity standards enforced across `D:\Github\lyric-video`, aligned with Claudia's `apple-ui` guidelines, Master's iOS 27 / macOS 27 reference screenshots, and the 2026 YouTube Glass-Pill Video Player.

## 1. Dual-Platform Visual Rules (`platform: "ios" | "macos"`)

| Element | Portrait `9:16` (`platform: "ios"`, `1080x1920`) | Landscape `16:9` (`platform: "macos"`, `1920x1080`) |
|---|---|---|
| **Top Chrome** | iOS 27 status bar (`23:42` left, centered Dynamic Island, 3/4 signal bars + 3-piece Wi-Fi + borderless 2:1 battery right). | Transparent macOS 27 menu bar with soft top scrim, dynamic active app menus (`Notes` -> `Safari`), borderless battery + 3-piece Wi-Fi + Spotlight + Control Center + `Fri Oct 23  23:42`. |
| **Window Controls** | **NEVER render macOS traffic lights.** Use floating circular Liquid Glass `<` back buttons and capsules. | Red/Yellow/Green traffic lights (`#FF5F57`, `#FEBC2E`, `#28C840`) inside smoked Liquid Glass pill. |
| **Wallpaper (`WaterDesktop`)** | Sculptural pearl / champagne / warm taupe satin ribbons (`#282120 -> #5A4E47 -> #9B8C7F -> #D6CBC0 -> #EFEAE4`) with subtle frame-driven breathing curves. | Identical sculptural satin ribbon wallpaper scaled to `16:9`. |
| **Dock & Navigation** | Frosted `Search` glass pill (`bottom: 230`) + 4-icon Liquid Glass dock `[Phone, Safari, Messages, Music]` (`bottom: 56`) + white Home Indicator (`bottom: 20`). | 15-icon Liquid Glass dock (`Finder..Settings` + vertical divider + Downloads folder + Glass Trash, `bottom: 16`). |
| **Notes Chrome** | Floating dark card (`#18181A`, `radius: 54`), circular `<` glass circle, Share/`...` capsule, centered date `23 October at 23:42`, bottom smoked-glass toolbar pill + trailing yellow compose circle. | Floating dark window (`#1E1E20`, `radius: 28`), traffic lights, sidebar/back/compose icons, `Aa` smoked-glass formatting capsule, `...` circle. |
| **Safari / Google Chrome** | Floating white Google card (`radius: 52`), mobile `ALL / IMAGES` header, bottom floating milky Liquid Glass bar (`<` + `google.com` lock pill + `...`). | Dark translucent Safari top bar (`rgba(32,33,38,0.94)`), traffic lights, `google.com` glass URL pill, Google desktop header/footer. |
| **System Notification** | `<DesktopNotificationBanner>` milky Liquid Glass (`490x98`, `radius: 28`), OS 27 Messages icon, `???`, `now`, bold `alright`. **NO solid purple.** | `<DesktopNotificationBanner>` milky Liquid Glass (`560x98`, `radius: 26`), OS 27 Messages icon, `???`, `now`, bold `alright`. **NO solid purple.** |
| **Messages (`S3`)** | Floating smoked-glass `<` / contact capsule / FaceTime header, `#0091FF` (`OS27_COLORS.blueDark`) bubbles with top specular rim, floating `+` circle + `iMessage` pill, Home Indicator. | Clean OLED `#000000` thread, centered timestamp, `#0091FF` bubbles, dark rounded composer pill. |
| **Apple Music (`S4`)** | Crimson radial backdrop, album art + metadata, top-right crimson-smoked `...` glass circle, progress bar (`1:14` / `-2:04`), floating glass transport pill, Home Indicator. | Crimson radial backdrop, locked album header + 5-line lyric stack. |
| **YouTube (`S6`)** | Thin-bezel iPhone 17 Pro frame (`#0F0F0F`), Dynamic Island, mobile YouTube header + Row 2 `#121212` search pill, 2026 Glass-Pill Player, Subscribe/Like/Share/Save/Remix chips, Comments card, Home Indicator. | Angled macOS 27 browser window (`#1C1E22` titlebar with traffic lights), `#0F0F0F` desktop YouTube header (`≡`, logo, centered search + mic, `+ Create`, bell `17+`, avatar), 2026 Glass-Pill Player. |
| **Analog / Finale (`S5`, `S7`)** | Full-bleed unified canvases (no OS chrome). | Full-bleed unified canvases (no OS chrome). |

## 2. Dual Font Hierarchy (`src/engine/fonts.ts`)

1. **`Inter` (`UI_FONT_FAMILY`)**: Used across **all OS chrome and UI scenes** (status bars, menu bar, Notes, Google/Safari, System Notification, iMessage, Apple Music, YouTube) as the closest bundled metric match to SF Pro. Clocks, dates, and playback timestamps enforce `fontVariantNumeric: "tabular-nums"`.
2. **`Poppins` (`POPPINS_FONT_FAMILY`)**: Reserved exclusively for monumental expressive kinetic display typography in **Scene 5 (Notebook Paper, `900` & `900 Italic`, `scaleX(0.88)`)** and **Scene 7 (Kinetic Finale, `900`, `scaleX(0.84)`)**.

## 3. Real SVG Edge-Refraction Liquid Glass (`LiquidGlassSurface.tsx` & `liquidGlass.ts`)

Instead of flat CSS `backdrop-filter: blur(...)` wash, `<LiquidGlassSurface>` implements Chromium Snell's-law edge refraction (`IOR = 1.5`, 256-sample squircle bevel profile, per-channel RGB chromatic dispersion, directional specular rim lighting, cached by geometry/config in `mapCache`):

1. **5 Built-In Optical Variants (`GlassVariant`)**:
   - `regular` — Standard toolbar buttons and capsules (`blur: 14/16`, `refraction: 0.75/0.70`).
   - `milky` — High-legibility light/dark frosted pills like iOS Safari URL bar and System Notification (`tint: rgba(255,255,255,0.72)` light / `rgba(30,30,34,0.68)` dark, `frostPx: 3.5/3.2`).
   - `dense` — Heavier frosted surfaces (`blur: 20`, `frostPx: 4.5`).
   - `clear` — Ultra-translucent optical glass for YouTube player pills and Apple Music controls (`blur: 4`, `frostPx: 0.9`, deeper bevel push).
   - `dock` — Sculpted iOS/macOS Dock & Search pill glass (`blur: 22`, `saturation: 185%`, bright top specular rim `rgba(255,255,255,0.78)`).
2. **Per-Project Override Support**: Pass `glass?: Partial<LiquidGlassConfig>` (`blur`, `tint`, `refraction`, `rimLight`, `saturation`, `luma`, `chroma`) on any `LyricProjectConfig` — never hardcode magic glass overrides inside scenes.
3. **Dark Glass Discipline**: Dark smoked glass (`mode="dark"`) uses low rim light (`0.28`), lowered luma (`0.78`), and deep shadow so it reads as smoky glass rather than white plastic wash. Avoid nesting glass-on-glass.

## 4. Exact OS 27 Status Bar Icons (`src/engine/StatusBarIcons.tsx`)

1. **`OS27BatteryIcon`**: Borderless 2:1 solid two-tone capsule (`viewBox 0 0 33 16`, `rx="4.4"`), translucent uncharged body (`rgba(255,255,255,0.36)`), clipped pure `#FFFFFF` charged left fill, tiny translucent right terminal nub separated by a clean gap. No outer stroke outline and no green fill.
2. **`OS27WifiIcon`**: Exact 3-piece Apple Wi-Fi glyph (2 rounded concentric arcs + 1 rounded bottom pie wedge — never 4 pieces).
3. **`OS27SignalIcon`**: 4 ascending rounded vertical pills (`rx="2.1"`), active bars `#FFFFFF`, inactive bars `rgba(255,255,255,0.34)`.
4. **`MacOSControlCenterIcon`**: Top outlined horizontal capsule with solid right knob (`stroke="#FFFFFF"`), bottom solid white capsule with dark cutout left knob.

## 5. Dual Icon System (`src/engine/AppIconTile.tsx`)

Controlled by `project.iconStyle?: "os27" | "neutral"` (defaults to `"os27"`):
1. **`"os27"`**: Loads 15 local official Apple OS 27 PNG icons from `public/assets/icons/os27/` (`finder`, `apps`, `safari`, `mail`, `maps`, `photos`, `facetime`, `calendar`, `reminders`, `notes`, `music`, `messages`, `phone`, `app-store`, `settings`) via Remotion's `<Img src={staticFile(...)} />`. Sourced from `zagnut531/macOS-27-Icons` (Beta 5 — note: `music.png` must be the colored Beta 5 icon, NOT the monochrome 27.2 template). These are Apple proprietary assets, committed only because the repo is **private**.
2. **`"neutral"`**: Built-in original clean vector squircle icons in `AppIconTile.tsx` for copyright-safe public distribution or side-by-side comparison.

## 6. 2026 YouTube Glass-Pill Video Player (`YouTubeScene.tsx`)

1. **Chrome**: `#0F0F0F` matte header, `#FF0033` rounded play badge + `YouTube`, `#121212` search capsule (`1px solid #303030`) with `×` clear button, `#222222` right search cap, and separate circular `#222222` mic button.
2. **Player Canvas**: 16:9 sunset-sky gradient (`#1B67B9 -> #6A9ACE -> #E6B587`) + warm radial horizon glow + bottom legibility scrim (`rgba(0,0,0,0) -> rgba(0,0,0,0.58)`).
3. **Scrub Bar**: `5px` full-width track (`rgba(255,255,255,0.28)` unplayed, `rgba(255,255,255,0.46)` buffered at `82%`, `#FF0033 -> #FF2777` gradient active fill, `14px` `#FF2777` thumb with subtle magenta glow).
4. **Floating Glass-Pill Controls**: `<LiquidGlassSurface variant="clear" mode="dark">` pills (`height: 40px` iOS / `44px` macOS): `[Pause] [Volume] [Timestamp]` on the left, `[Autoplay toggle | CC | Gear + red HD badge | Theater (macOS only) | Fullscreen]` on the right.

## 7. Credits & Local Reference Repos (`D:\Github\_refs\`)

Four read-only reference repos were cloned outside this repo at `D:\Github\_refs\` (no `npm install` run):
1. `subh05sus/apple-glass-skill` (MIT) — Source of Snell's-law SVG edge-refraction math adapted in `LiquidGlassSurface.tsx`.
2. `roshanjm/apple-hig-skill` (MIT) — Apple HIG sizing, dark glass palette, and menu bar reference.
3. `konsta` (`konstaui/konsta`, MIT) — iOS layout spacing and component reference.
4. `macos-clone-react` — No license; **study only**, never copy code.

# Engine Architecture (`motion-lyrics`)

## 1. Tech Stack & Tooling

| Layer | Version / Config | Purpose |
|---|---|---|
| **Remotion** | `remotion@4.0.551`, `@remotion/cli@4.0.551` | Deterministic frame-by-frame React video rendering (`30 fps`) |
| **Fonts** | `@remotion/google-fonts@4.0.551` | Local-bundled `Inter` (UI chrome) and `Poppins` (kinetic display) |
| **UI Runtime** | `react@^18.3.1`, `react-dom@^18.3.1` | Pure functional scene components with inline CSS 3D |
| **Type Safety** | `typescript@^5.7.2` | Strict typecheck (`npm run typecheck` -> `tsc --noEmit`) |
| **Linting** | `eslint@^9.17.0`, `typescript-eslint`, `eslint-plugin-react-hooks` | Flat ESLint 9 config (`eslint.config.mjs`) |
| **Render Defaults** | `remotion.config.ts` | `codec: "h264"`, `imageFormat: "jpeg"`, `concurrency: 1`, `overwriteOutput: true` |

## 2. File-by-File Map

### Entry & Registry
1. `src/index.ts` — Remotion root registration (`registerRoot(RemotionRoot)`).
2. `src/Root.tsx` — Iterates `SONG_PROJECTS` from `projects/registry.ts` and registers one `<Composition />` per `LyricProjectConfig`.
3. `projects/registry.ts` — Exports `SONG_PROJECTS: LyricProjectConfig[]`, collected from every `projects/<song-slug>/data.ts` when Remotion bundles (`import.meta.webpackContext`). No song is imported by hand, and `data.ts` may export only configs.

### Core Engine (`src/engine/`)
1. `types.ts` — All TypeScript interfaces: `PlatformStyle` (`"ios" | "macos"`), `IconStyle` (`"os27" | "neutral"`), `LiquidGlassConfig`, `TimedWord`, per-scene config types, and `LyricProjectConfig`.
2. `easing.ts` — Verified Remotion curves (`EASE_EXPO_OUT`, `EASE_WHIP`, `EASE_LIFT`, `EASE_HINGE`, `EASE_DOLLY`) and springs (`SPRING_BUBBLE`, `SPRING_NOTIFICATION`).
3. `timing.ts` — Deterministic math helpers: `secToFrame`, `clamp01`, `progressBetween`, `typedTextState`, `caretOpacity`, `whipBlurAmount`, `beatPulseScale`.
4. `fonts.ts` — Loads `Inter` (`400, 500, 600, 700, 600 Italic`) as `UI_FONT_FAMILY` and `Poppins` (`700, 900, 900 Italic`) as `POPPINS_FONT_FAMILY`.
5. `liquidGlass.ts` — `OS27_COLORS`, `resolveGlassTokens(variant, mode, overrides)` for 5 optical presets (`regular | milky | dense | clear | dock`), static fallback CSS styles, and `OS27_ICON_PATHS` (`15` icon keys).
6. `LiquidGlassSurface.tsx` — Chromium SVG Snell's-law edge-refraction surface (`IOR = 1.5`, cached canvas displacement & specular maps per geometry/config).
7. `AppIconTile.tsx` — Dual-mode icon renderer switching cleanly between official local OS 27 PNGs (`iconStyle: "os27"`) and built-in neutral vector squircles (`iconStyle: "neutral"`).
8. `StatusBarIcons.tsx` — Authentic OS 27 vector primitives: `OS27BatteryIcon`, `OS27WifiIcon`, `OS27SignalIcon`, and `MacOSControlCenterIcon`.
9. `CameraRig.tsx` — Shared 3D perspective camera wrapper with SVG directional Gaussian blur (`<feGaussianBlur stdDeviation="bx by" />`).
10. `TransitionOverlay.tsx` — `FadeToBlackOverlay` (active on Scene 7 outro) and `FlashCutOverlay` (retained as reusable helper, intentionally unused in `S4->S5` which uses a hard match-rotation cut).
11. `LyricComposition.tsx` — Master timeline orchestrator: audio fade envelope, unified World A `<CameraRig>` + DOF blur layer + crisp `<DesktopNotificationBanner>`, and z-ordered mounting of Worlds B, C, and D.

### Scene Components (`src/engine/scenes/`)
1. `WaterDesktop.tsx` — Unified sculptural satin ribbon desktop wallpaper + iOS 27 status bar / Dynamic Island / Search pill / 4-icon Liquid Glass dock / Home Indicator OR macOS 27 dynamic menu bar (`Finder | Notes | Safari`) / 15-icon Liquid Glass dock + Downloads & Trash.
2. `NotesScene.tsx` — Dark Notes window with ghost-to-white word reveal and local 360-degree `rotateY` flip + left-side desktop parking.
3. `GoogleSearchScene.tsx` — Exports both `GoogleSearchScene` (Safari/Google window with edge-on `rotateY` open + smooth character activation) and `DesktopNotificationBanner` (System Liquid Glass notification banner).
4. `IMessageScene.tsx` — OLED black iMessage thread with macro camera, pre-sized single-line blue bubbles, per-letter illumination, and horizontal whip-out.
5. `MusicPlayerScene.tsx` — Single locked static Apple Music canvas with macro zoom, multi-line horizontal word chase, dropped/blurred-to-white baseline lift, and clockwise spin exit.
6. `NotebookPaperScene.tsx` — Oversized ruled ivory paper with clockwise spin continuation, continuous zoom-out, zero-collision stacked 3D `rotateX` hinged seam folds, and dim-out exit.
7. `YouTubeScene.tsx` — 2026 YouTube Glass-Pill Video Player with slide-in over dimming paper, macro search bar (ghost text + per-char vertical pop), 3D projective zoom-out, sunset-sky italic subtitles, and upward whip-pan.
8. `KineticFinaleScene.tsx` — Shared dark-crimson stage with monumental `Poppins` 900 typography, ghost-to-white word sweeps, horizontal tracking, and true 180-degree 3D camera Z-roll.

## 3. Critical `CameraRig` Math

In `src/engine/CameraRig.tsx`, the inner transform is applied in exact CSS order around `transformOrigin: "50% 50%"`:

```text
transform: translate3d(x, y, z) rotateX(rx) rotateY(ry) rotateZ(rz) scale(s)
```

Because `translate3d` sits to the **left** of `scale(s)`, scaling happens around screen center `(width / 2, height / 2)` BEFORE translation is added:

```text
screenX = (width / 2) + offsetX * s + x
screenY = (height / 2) + offsetY * s + y
```

To place any world point at offset `(offsetX, offsetY)` from canvas center at a desired screen offset `(targetOffsetX, targetOffsetY)` under zoom `s`:

```text
x = targetOffsetX - offsetX * s
y = targetOffsetY - offsetY * s
```

Additionally, when `rotateZ` is non-zero (for example `-3deg` during the iOS Notification focus at `offsetY = -621` and `s = 1.88`), rotation shifts elevated points laterally by approximately `offsetY * sin(rotateZ) * s`. Compensate `x` directly (e.g. `camX = +58px` on iOS Notification) to keep banners visually centered.

## 4. World A Composition & Prop Contracts

`LyricComposition.tsx` wraps the entire World A desktop stage (`frame <= googleEndFrame`) in **one shared `<CameraRig>`** so wallpaper, status/menu bars, dock, Notes, Safari, and Notification zoom, roll, and whip-pan as a single physical 3D world:

```text
<CameraRig x={camX} y={camY + whipY} scale={camScale} rotateZ={camRotateZ} blurY={camBlurY}>
  <AbsoluteFill style={{ filter: dofBlurAndBrightness }}>
    <WaterDesktop externalCamera={true} ... />
    <NotesScene externalCamera={true} keepPlantedLeft={true} ... />       // mounted frame 0..googleEndFrame
    <GoogleSearchScene externalCamera={true} renderNotification={false} ... />
  </AbsoluteFill>
  <DesktopNotificationBanner ... />                                       // crisp unblurred layer in same 3D space
</CameraRig>
```

Key contract details:
1. `WaterDesktop`: `externalCamera?: boolean` (default `false`). Omits internal `<CameraRig>` when `true`.
2. `NotesScene`: `externalCamera?: boolean` + `keepPlantedLeft?: boolean`. When `true`, stays mounted at `opacity: 1` parked on the left side of the desktop throughout Scene 2.
3. `GoogleSearchScene`: `externalCamera?: boolean` + `renderNotification?: boolean`. When `renderNotification={false}`, renders only the Safari/Google window so `LyricComposition.tsx` can place `<DesktopNotificationBanner>` outside the DOF-blurred desktop wrapper.

## 5. Scene Layering (Z-Order in `LyricComposition.tsx`)

Scenes are mounted bottom-to-top so physical transitions overlap naturally without gaps:
1. `IMessageScene` (`googleExitStartFrame .. imessageEndFrame`)
2. `MusicPlayerScene` (`imessageExitStartFrame .. notebookStartFrame - 1`) — shares horizontal whip with iMessage, unmounts cleanly on the hard match-rotation cut frame (`notebookStartFrame`).
3. `NotebookPaperScene` (`notebookStartFrame .. notebookEndFrame`) — stays mounted behind YouTube while dimming out.
4. `YouTubeScene` (`notebookExitStartFrame .. youtubeEndFrame`) — slides physically over the dimming notebook paper.
5. `KineticFinaleScene` (`youtubeExitStartFrame .. end`) — drops into view on the exact same dark-crimson studio stage during the `S6->S7` upward whip-pan.
6. World A `<CameraRig>` (`frame <= googleEndFrame`) — sits on top while active and whips upward off-screen to reveal `IMessageScene`.
7. `FadeToBlackOverlay` — global tail fade to `#000000`.

## 6. Remotion Determinism Rules

1. Drive 100% of animation values from `useCurrentFrame()` and `useVideoConfig()` (`fps`, `width`, `height`).
2. Never use CSS `transition`, CSS `@keyframes` / `animation`, `Math.random()`, `Date.now()`, `requestAnimationFrame`, `setTimeout`, or `setInterval`.
3. Clamp all interpolations (`extrapolateLeft: "clamp"`, `extrapolateRight: "clamp"`) and clamp motion blur cleanly to `0` once settled (never leave residual sub-pixel blur on static text).

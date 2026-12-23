# Workflow, Low-Resource Rendering & Resolved Gotchas

## 1. Hardware & Resource Protocol

This section is about Master's PC only. On any other computer follow Rendering in [`../AGENTS.md`](../AGENTS.md). For new songs, [`../.agents/skills/lyric-video/SKILL.md`](../.agents/skills/lyric-video/SKILL.md) replaces section 2.

Master's PC: Intel `i3-10105F`, `GTX 1050 2GB`, `16 GB RAM`, Windows 11.

1. **Concurrency**: `remotion.config.ts` defaults to `Config.setConcurrency(1)`, `codec: "h264"`, `imageFormat: "jpeg"`. Use `--concurrency=3` when Master is not gaming; see Rendering in [`../AGENTS.md`](../AGENTS.md).
2. **Note on `remotion still`**: Do NOT pass `--concurrency=1` to `npx remotion still` (Remotion v4 warns it is an unknown flag on `still` and will error in v5). Use `--scale=0.5 --log=error` for fast sequential visual audits.
3. **Audit Stills Before Full Render**: Render targeted diagnostic frames (`--scale=0.5`) covering macro framing, transitions, Notification focus, Notebook folds, YouTube search/player, and Finale flip before running a ~3-minute full `1050`-frame render.
4. **Check Free RAM & Orphan Processes**: Never leave background dev servers (`remotion studio`) running unasked. After every render batch, verify zero lingering `chrome-headless-shell` or `remotion` processes:

```powershell
Get-Process | Where-Object { $_.ProcessName -match "chrome-headless|remotion" }
```

5. **Static Verification First**: Run both checks before rendering (must exit `0`):

```powershell
npm run typecheck
npm run lint
```

## 2. Adding a New Song Project

1. **Confirm Platform First**: Ask Master whether to build/render Portrait `9:16` (`platform: "ios"`), Landscape `16:9` (`platform: "macos"`), or Both.
2. **Verify Sung Lyrics Against Actual Audio**: Inspect the exact audio clip first. Do not blindly copy online lyrics — omit un-sung ad-libs (for example, `(I'm losing my mind)` was absent in `Love_Me_Not-full-audio.ogg` and omitted by Master).
3. **Place Audio Asset**: Copy audio into `public/projects/<song-slug>/audio.ogg` (or `.mp3`/`.wav`), referenced via `staticFile("projects/<song-slug>/audio.ogg")`.
4. **Create `projects/<song-slug>/`**:
   - `data.ts`: Export typed `LyricProjectConfig` objects for Portrait (`1080x1920`, `platform: "ios"`) and/or Landscape (`1920x1080`, `platform: "macos"`). Set `audioFadeOutStartSec` / `audioFadeOutEndSec` aligned with `scenes.finale.visualFadeOutStartSec` / `visualFadeOutEndSec` (leave `4–6` pure `#000000` frames at the end).
   - `storyboard.md`: Document the exact frame-by-frame (`30 fps`) timeline, word timestamps, camera phases, and transitions.
   - `README.md`: Document track metadata, BPM, clip duration, composition IDs, and render commands.
5. **Register in `projects/registry.ts`**: Append the new `LyricProjectConfig` exports to `SONG_PROJECTS` so `src/Root.tsx` automatically exposes each `<Composition />`.
6. **Add Optional NPM Scripts**: Mirror `render:<slug>:portrait`, `render:<slug>:landscape`, and `:draft` scripts in `package.json` with `--concurrency=1`.

## 3. Resolved Visual & Motion Gotchas (Do Not Re-Introduce)

1. **`CameraRig` CSS Transform Order (`translate3d` Before `scale`)**:
   - `scale` runs before `translate3d` around `50% 50%`. Always compute camera targets via `x = targetOffsetX - offsetX * scale`, NOT `x = -offsetX`.
2. **Camera Roll Lateral Drift Compensation**:
   - At `rotateZ = -3deg` and large vertical offset (`oy = -621` on iOS Notification), rotation pulls top elements left by `~60px`. Add explicit `camX` compensation (`+58px` iOS, `-72px` macOS) so zoomed notifications sit dead-center.
3. **Never Double-Ease Whip-Pans**:
   - Pass linear `0..1` progress into helpers that already apply `EASE_WHIP` internally, or apply `EASE_WHIP` once at the unified World A camera level.
4. **No White Flash on `S4 -> S5`**:
   - Forensic 30 FPS audit proved `lirik.mp4` uses a **hard clockwise match-rotation cut** (`+82deg` -> `-142deg`/`218deg` -> `0deg`), NOT a white flash. Keep `<FlashCutOverlay>` out of `LyricComposition.tsx`.
5. **Notebook Paper `rotateX` Overlap Collision**:
   - Never stack phrases at the exact same `top: 50%` coordinate — they collide during fold transitions (the v1 `16.9s` 3-frame overlap bug). Keep phrases in a vertical 3D seam column (`transformStyle: "preserve-3d"`) with separated `foldSec` and `startSec` cues.
6. **iMessage Pre-Sized Bubble Wrapping Overflow**:
   - Never layer a `position: absolute` text span over a `visibility: hidden` span inside a flex pill — subtle glyph/padding mismatch causes multi-line wrapping overflow outside the bubble. Render all characters inline in ONE single `whiteSpace: "nowrap"` span with per-character `opacity`.
7. **Apple Music Unreached Word Blur**:
   - Never blur future unreached words continuously (`frame < wordStart`). Keep unreached words crisp muted rose-grey (`0.34`), and apply `blur(4px -> 0px)` + `+14px -> 0px` ONLY during the 6-frame active lift (`frame >= wordStart && liftProgress < 1`).
8. **YouTube Search Final-Character Pop Stuck Mid-Air**:
   - Sweep `exactPos` to `query.length + 2.0` and force `alpha = 1`, `popY = 0` when `frame >= typingEndFrame`; otherwise the final character remains slightly dropped during Phase B zoom-out.
9. **macOS Icon Pack `Music.png` Trap**:
   - `27.2/Music.png` is a monochrome template icon. Always keep the colored `Beta 5/Music.png` in `public/assets/icons/os27/music.png`.
10. **iOS `Search` Pill & Apple Music Bottom Spacing**:
    - Keep iOS `Search` pill at `bottom: 230` (clear gap above the `bottom: 56` dock) and Apple Music transport pill padded clear of the Home Indicator during opening `1.05x` framing.

## 4. Current Repository Status

See Status in [`../AGENTS.md`](../AGENTS.md).

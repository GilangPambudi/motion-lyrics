# Current Engine (`src/engine/portrait/`)

Every project, portrait and landscape, renders through `PortraitComposition`. The folder is named after the format it was first built for. The older `LyricComposition` and `src/engine/scenes/` are no longer registered.

The motion comes from a new frame-by-frame measurement of the reference video. Where the other documents disagree with this file, this file wins.

## Portrait and landscape

| Scene | `platform: "ios"` | `platform: "macos"` |
|---|---|---|
| Notes, Google, notification | `PhoneWorld`: swipe between apps, banner from the top | `DesktopWorld`: the Notes window spins once while Safari swings open, banner from the right |
| YouTube | `YouTubeWorld`: phone app | `BrowserWorld`: browser window |
| iMessage, music, paper, finale | shared | shared, with wider framing when the frame is wider than it is tall |

In landscape the spin is timed from `google.typingStartSec`, so `notes.transitionOutSec` is not used.

## Rules

1. **Moves overlap.** Position, scale, yaw and pitch are separate tracks with their own start frames. A new move starts before the old one ends.
2. **No springs and no expo-out starts.** Curves have a real ease-in and a long tail. They live in `motion.ts`.
3. **Tilt is perspective.** Use `rotateY` and `rotateX` with a strong lens (760 to 1300 px), not `rotateZ`. The yaw changes side between moves.
4. **Words are invisible until sung.** They fade in linearly. Only music words rise. Letters in the YouTube search field appear at once, one by one, like real typing.
5. **Blur is a half-frame shutter.** `ShutterBlur` averages sub-frame copies of the whole picture, so fast objects smear and still ones stay sharp. It is on only in the ranges listed in `PortraitComposition`; depth 3 is 8 copies, 4 is 16, 5 is 32. More copies mean slower renders.
6. **Everything must accept fractional frames.** `ShutterBlur` asks for times between frames, so never round `useCurrentFrame()`.

## Files

| File | Content |
|---|---|
| `motion.ts` | Curves, `path()` (overlapping moves to absolute targets), `ramp()`, text width estimates for camera aims |
| `theme.ts` | Default colours and the theme context |
| `Stage.tsx` | Camera: puts a world point at a screen point, with scale, depth and rotation |
| `ShutterBlur.tsx` | Motion blur |
| `Phone.tsx` | iPhone body, status bar, Dynamic Island, home indicator |
| `PhoneWorld.tsx` | Notes, swipe to Safari, search, notification banner, vertical whip |
| `DesktopWorld.tsx` | macOS desktop, Notes and Safari windows, notification banner |
| `BrowserWorld.tsx` | YouTube in a browser window, for landscape, in the current desktop layout |
| `YouTubeIcon.tsx` | Icons of the desktop YouTube page |
| `TrafficLights.tsx` | macOS window buttons |
| `MessagesWorld.tsx` | iMessage bubbles rising from behind the input bar |
| `MusicWorld.tsx` | Lyric lines at different depths, dolly, pan, spin out |
| `PaperWorld.tsx` | Spin in, ruled paper, phrase pairs rolling as one prism |
| `YouTubeWorld.tsx` | Search, player, handwritten lyrics. The progress bar and clock run in real time from `timestampDisplay` |
| `FinaleWorld.tsx` | Large type, 180 degree roll, closing pan, fade |

## Theme per song

`portraitTheme` in `data.ts` overrides any value in `theme.ts`: backdrops, lyric colours, phone wallpaper, video background and avatar colour. Sample the colours from the album cover. `wallpaperGradient` replaces the waves with one smooth diagonal gradient through the four wallpaper colours, so list them from light to dark; it is off by default. `phoneWallpaperSrc` puts a picture inside the phone screen, visible between the two apps during the swipe; without it the screen repeats the backdrop. The iOS 27 wallpapers (`public/assets/wallpapers/ios27/default.png` and `pink.png`, 1320x2868) are in the repo. They come from https://9to5mac.com/2026/06/10/download-the-new-ios-27-and-ipados-27-wallpapers-here/ (`iOS27_Default_Light.png` and `iOS27_Pink.png`).

`sway` (0 to 1) adds a slow continuous drift to the phone, message, music and YouTube cameras and a slow pull-out to the finale. Use it for slow songs, where long notes would leave the camera still. The default is 0. *Love Me Not* uses 0.35, enough to keep the camera from stopping between moves.

When music continues long after the last word, set `closingPulse` (first beat and seconds per beat) and `closingPans` (camera moves to a closing word, by index) in `scenes.finale`. The last line then pulses on the beat and the camera travels over it until the fade. Both are off by default. See *Astaga Bercanda*.

## Fonts

Inter for UI, Bebas Neue for paper and finale, Nothing You Could Do for the YouTube lyrics.

## Known limits

- Camera aims use estimated text widths. Check a still of each scene when adding a song.
- `PaperWorld` expects at least three phrases: two that share the first prism, and the rest, whose first two lines form the second.
- Word times for *Love Me Not* were kept from the first version and have not been checked against the vocal.

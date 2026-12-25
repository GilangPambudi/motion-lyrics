# Motion Lyrics Realtime

A Chrome and Edge extension that plays the seven Motion Lyrics scenes live, in time with the song on Spotify Web. It finds the lyrics, puts the lines into the scenes and takes its colours from the cover. The look is Windows 11, 16:9.

## Install

1. From the repository root, run `npm install`, then `npm run build:realtime`.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on Developer mode.
3. Choose "Load unpacked" and pick `realtime/dist`.
4. Play a song on open.spotify.com, then click the extension icon.

After a new build, press the reload button of the extension, close the lyrics window and click the icon again.

The icon offers two choices: a separate window, or on top of Spotify Web.

| Key | Action |
|---|---|
| `F` or double-click | Full screen |
| `[` and `]` | Lyrics later or earlier by 0.1 seconds, 3 seconds at most, kept for that song only |
| `0`, or the middle button | Back to no shift |
| `Esc` | Close the lyrics on top of Spotify |

The popup, the control bar, their colours and font are those of Poptify. Copy changes from there; do not design new controls. The logo is `icons/logo.png`, flat red.

## How it works

| File in `src/` | Content |
|---|---|
| `spotify.ts` | Runs in the Spotify page. Reads the song, cover, position and play state. The method comes from [Poptify](https://github.com/GilangPambudi/poptify) |
| `popup.*` | The choices behind the extension icon |
| `clock.ts` | Runs between the readings, smooths small drift and jumps on a seek |
| `lyrics.ts` | Finds the lyrics |
| `timeline.ts` | Turns the lyrics formats into lines of words with times |
| `show.ts` | Puts the lines into the seven scenes and fills their settings |
| `pace.ts` | Lets the moves between scenes run faster, so they end before the first word |
| `sequence.tsx` | Draws the scenes and the moves between them, without `ShutterBlur` |
| `card.tsx` | Title card for the intro, gaps and messages |
| `palette.ts` | Theme from the main colour of the cover |
| `remotion.tsx` | Stands in for `remotion` in the build, so the scenes of the video engine run on the time of the song |
| `stage.*` | The lyrics window |

1. **Position**: Spotify Web keeps the position in milliseconds in `data-test-position`. If that is gone, the clock on the page is used, which has whole seconds only.
2. **Lyrics**: word times from [LRCMux](https://lrcmux.dev) when the length of its recording matches, then word or line times from [LRCLIB](https://lrclib.net), then line times from LRCMux. For a song with several artists, an LRCLIB record that credits all of them comes first, because other versions have other times. Word times are never guessed: a line without them comes in whole, at its own time. The title, artist and length of the song are sent to these two services and nothing else.
3. **Scenes**: always Notes, Google, Chat, Music, Paper, YouTube, Finale. One scene takes one lyric line, or more when a line is shorter than 2.4 seconds or has too few words for the scene. After the finale it starts again. Gaps of twelve seconds or more show the title card. Paper needs word times, so it is left out for songs that only have line times.
4. **On the word**: letters and fades start early enough to be readable when the word is sung. The video engine starts them on the word, which looks late when live.
5. **Time only**: every frame follows from the song time, so pausing and seeking always land on the right picture.
6. **Fonts** other than Segoe UI are loaded from Google Fonts, once.

## Checks

`npm run test:realtime` tests the clock, the parsers, the choice of lyrics and that every word lands in a scene, in order. `npm run typecheck` and `npm run lint` include this folder.

## Known limits

- Tested in Chromium against an imitation of the Spotify page with real lyrics. The real page cannot be opened from the cloud server.
- It depends on the markup of Spotify Web. If that changes, `spotify.ts` needs an update.
- The YouTube scene has no real view or subscriber counts, so it shows none.
- Lyrics are filled in by volunteers. A song can be missing or have wrong times.

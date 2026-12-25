# Motion Lyrics Realtime

A Chrome and Edge extension that follows the song playing in YouTube Music or Spotify Web and shows its lyrics in a separate window. Stage 1 shows plain lyrics, to prove the timing. The seven scenes come next.

## Install

1. From the repository root, run `npm install`, then `npm run build:realtime`.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on Developer mode.
3. Choose "Load unpacked" and pick `realtime/dist`.
4. Reload any YouTube Music or Spotify tab that was already open.
5. Play a song, then click the extension icon.

After a new build, press the reload button of the extension and reload the music tab.

| Control | Action |
|---|---|
| `F` | Full screen |
| Left and right arrow, or `−` and `+` | Lyrics 50 ms later or sooner, for Bluetooth delay. Kept for the next time |
| `R` | Try again after a failed lyrics request |

## How it works

| File in `src/` | Content |
|---|---|
| `youtube-music.ts` | Runs in the page. Reads the song and position from the player |
| `spotify.ts` | Runs in the page. Reads the position from the media element, or from the clock on the page when no element matches it |
| `tick-clock.ts` | Turns that clock, which has whole seconds only, into a running position |
| `relay.ts` | Passes the position from the page to the extension, four times a second |
| `clock.ts` | Runs between those messages, smooths small drift and jumps on a seek |
| `lyrics.ts` | Searches LRCLIB and picks the record |
| `timeline.ts` | Reads LRC and LRCLIB lyrics files into lines and words with times |
| `stage.*` | The lyrics window |
| `background.ts` | Opens the window |

1. **Lyrics** come from [LRCLIB](https://lrclib.net), free and without a key. Only the title and artist are sent.
2. **Choice of record**: title and artist must match and the length may differ by 3 seconds at most, so a music video with a longer intro does not get the times of the song. Records with word times win.
3. **Word times**: used when LRCLIB has them. Otherwise they are estimated from the syllables in each line, and the window says so.
4. The extension asks for no permissions apart from running on the two music sites.

## Checks

`npm run test:realtime` tests the clock, the parsers and the choice of record. `npm run typecheck` and `npm run lint` include this folder.

## Known limits

- Tested against imitation pages of both sites, not yet against the real ones, which cannot be opened from the cloud server.
- When the extension has to use the Spotify page clock, a pause shows up to a second late.
- LRCLIB is filled by volunteers. A song can be missing or have wrong times.

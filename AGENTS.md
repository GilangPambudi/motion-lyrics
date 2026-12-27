# Working in this repo

This repo was called `lyric-video` until 2026-12-24; it is now `motion-lyrics`. The skill and its command are still `lyric-video`.

For every agent, in any harness: Claudia, Vio, Angel or another. "Master" is the owner of the repo. These are Master's decisions, so do not ask about them again. Newest decision wins; update this file in the same commit when one changes.

If you work for someone else, you are a guest. Your user takes Master's place for questions, language and taste in their own songs. The rest of this file still applies.

## Where to read

1. This file: decisions and workflow.
2. `.agents/skills/lyric-video/SKILL.md`: the steps for making a new song. Follow it even if your harness does not load skills. `.claude/skills/` only points to it.
3. `docs/PORTRAIT-ENGINE.md`: how the current engine works, for portrait and landscape.
4. `projects/<slug>/README.md`: lyrics, timing, sources and invented details of one song.

The other files in `docs/` and `skills/os-kinetic-lyric/` describe the first engine, which Master rejected as stiff. Do not copy its motion.

## Working together

Several agents may work here at the same time, sometimes in the same folder.

1. Run `git fetch` and `git status -sb` before you start and again before you commit. Pull with `--ff-only`, and only when the working tree holds no one else's changes.
2. One song, one folder. When another agent already has the song, use `<slug>-<your name>` for the folder, the media folder and the render, and put your name in the composition ID, such as `astaga-bercanda-vio` and `AstagaBercandaVioPortrait`. Never edit another agent's song unless asked. `projects/registry.ts` finds songs by itself, so never add imports there.
3. Files or lines you did not write belong to someone else. Never stage, change, stash or discard them. In shared files such as `README.md`, stage only your own lines (`git add -p`).
4. New options in `src/engine/` must be off by default and described in `docs/PORTRAIT-ENGINE.md`, so nobody's song changes.
5. Commits: Conventional Commits, no AI attribution, READMEs updated in the same commit.
6. Master's agents push to `main` without confirming the message. Guests push a branch named `<your name>/<topic>` and open a pull request.
7. *Love Me Not* is the only song in git, as the example. Every other `projects/<slug>/` is gitignored and exists only on the computer that made it. Never force-add one, and never run `git clean` with `-x` or `-X`: it would delete the songs, the media and the renders. Only engine, script and doc changes are committed.

## Working rules

1. Reply to Master in Indonesian, briefly, with numbered lists.
2. No code comments.
3. Ask before rendering a video. Stills and short test ranges at reduced size are fine.
4. Audio, covers, channel photos, `referensi.mp4`, `out/` and `.env` stay out of git. Never print the Groq key. Icons and wallpapers (`public/assets/`) are in git so a clone works at once. The repo is public: Master decided this on 2026-12-25, knowing what it holds, so do not ask again. The *Love Me Not* example videos are in the GitHub release `example-love-me-not`, never in git; when a newer render is approved, replace them there and update the pictures in `docs/examples/`.
5. Never delete or overwrite an earlier render: give the new file the next `-v<n>`. Once it is checked, move the older version to `out/archive/`, so `out/` holds only the latest of each song and format.
6. **Scratch files go in `tmp/<slug>/` and nowhere else.** Scratch is everything the user did not ask for: lyrics as text, transcripts, spectrograms, downloaded pages, check pictures, logs, helper scripts. Create the folder first and write its path in every command. Never put scratch in `out/`, the repository root, the desktop, the home folder, a system folder or any other place outside this repository. `out/` holds only finished videos, `archive/` and `stills/`. When the song is done, delete your own `tmp/<slug>/`, and only that folder.
7. After an engine fix, leave finished videos as they are and do not offer to render them again. Master asks when one is wanted.

## Rendering

On any computer, from the repository root:

```bash
npx remotion render src/index.ts <CompositionId> out/<slug>-ios-1080p-v<n>.mp4 --concurrency=1
```

Raise `--concurrency` when the computer has room for it. iPhone files use `-ios-` in the name (older ones say `-portrait-`), landscape macOS files use `-landscape-`, Windows 11 uses `-windows-`, and Android One UI uses `-oneui-` in the name. The first still or render on a new computer downloads a browser of about 130 MB, once.

Let the user follow the progress, with the first of these that works:

1. A visible terminal tab, if your harness can open one.
2. A background command of your own. Read its output now and then and tell the user how far it is.
3. The user runs the command in their own terminal and tells you when it is done.

Then check the file:

1. Length, size and audio with `ffprobe`.
2. One frame per second: `ffmpeg -i <video> -vf "fps=1,scale=150:-1,tile=13x4" -frames:v 1 tmp/<slug>/check.png`.
3. Still moments: `ffmpeg -i <video> -vf "scale=540:-1,freezedetect=n=0.0003:d=0.2" -an -f null -`. Only the final black may be still.

### When something is missing

Never assume Master's PC. Paths such as `D:\Github`, Orca, Windows and PowerShell exist only there. Check what the computer has, use the fallback, and tell the user which one you used.

| Missing | Do this instead |
|---|---|
| Orca | Nothing is lost. Follow the progress list above |
| `ffmpeg` | Ask to install it: `winget install Gyan.FFmpeg` (Windows), `brew install ffmpeg` (macOS), or the package manager on Linux |
| Groq key, or Groq is down | Ask for the start second of each line and spread the words between them |
| Access to iTunes or YouTube | Ask the user for the cover, the channel photo and the video details |
| A way to view images | Ask the user to look at the contact sheet |
| A question tool | Ask in plain text, with numbered options |
| Room to render (weak computer, cloud limits) | `--concurrency=1`, or add `--scale=0.5` for a draft. Otherwise let another computer render, with `projects/<slug>/` and `public/projects/<slug>/` copied by hand |
| Push access | Leave the work on a local branch and give the user a patch from `git format-patch origin/main` |

### On Master's PC

Only on the computer where this repo is `D:\Github\motion-lyrics` and `orca` is on the PATH. Show the progress live in a new Orca tab, not in a separate terminal window. From Git Bash:

```bash
orca terminal create --worktree active --title "Render lyric video" --json \
  --command 'cd D:\Github\motion-lyrics; (Get-Process -Id $PID).PriorityClass = "BelowNormal"; npx remotion render src/index.ts <CompositionId> out/<slug>-ios-1080p-v<n>.mp4 --concurrency=3'
```

1. Several songs: render one after another in the same tab, joined with `;`. Report after each one.
2. `--concurrency=3` takes 3 to 4 minutes a song on this PC. When Master is gaming, use `--concurrency=1`, priority `Idle` and two CPU threads (`ProcessorAffinity = 0xC0`).
3. `orca terminal read --terminal <handle> --screen` shows the progress. Do not close the tab.

## Look

1. **Motion** follows `referensi.mp4` (only on Master's PC; the measured rules are in `docs/PORTRAIT-ENGINE.md`): moves overlap and the camera never fully stops between lyrics. Use `sway` (1 for slow songs or long notes, 0.35 for *Love Me Not*).
2. **Behind the phone**: one smooth gradient, light to dark, in the colours of the cover, with no wave edges (`wallpaperGradient: true`). *Love Me Not* is red; *Risalah Hati* and *Negoro Angin* are cream to olive.
3. **Inside the phone**: a wallpaper that follows the colours of the album cover or the mood of the song, on iOS (`phoneWallpaperSrc`) and One UI (`oneUIWallpaperSrc`) alike, so the screen stands apart from the backdrop. Look for a matching one first, also outside the repo: another official colour of the same phone, or a real wallpaper Master can approve. Only when none fits, fall back to the stock one in a neutral colour: `ios27/default.png` on iOS; `silver`, `white` or `graphite` in `public/assets/wallpapers/s26/` on One UI. Always use the middle of the original. Never a generated picture. *Love Me Not* uses `pink.png` and `coral.jpg`. Sources are in `docs/PORTRAIT-ENGINE.md`. This holds for new songs; finished ones stay as they are.
4. **Notes to Google** is a swipe between two full-screen apps. The wallpaper shows only in the gap. Master looked at a home screen in between and chose not to use it.
5. **Fonts**: Inter for UI, Bebas Neue for paper and finale, Nothing You Could Do for the YouTube lyrics.
6. **Notes date**: the day of the render. *Love Me Not* keeps Oct 23.
7. **YouTube scene**: real title, length, view count, channel name and channel photo from the artist's official channel. No initials in a circle.
8. **YouTube search field**: types the sung lyric when a line falls there (*Love Me Not*), otherwise the song title. Letters pop in like real typing; Master found the fade and rise from the reference odd there.
9. **YouTube in landscape** copies the layout and icons of Master's screenshot of the current desktop site: theatre mode, "Create" pill, round player buttons, one pill for the right-hand controls, icon-only actions, related videos on the right. It stays dark like the other windows. Icons are in `YouTubeIcon.tsx`; subscriber and like counts come from `subscribersLabel` and `likesLabel`.
10. **macOS notification** (landscape): top-right corner of the screen, right under the menu bar, with the menu bar clock and the screen corner in view so the position is clear. Translucent, icon on the left, no time label.
11. **YouTube on One UI** follows Master's screenshot of the app on a Samsung phone (1080x2340, 2026-12-25): one-line condensed title, a meta line with handle, views, likes and age, Subscribe next to the photo, icon-only actions, a comments card with page dots, and only the thin progress bar on the video. It stays dark, and the search bar above the video is kept because it carries a lyric.
12. **Four platform modes**: always ask before building which mode(s) to export — `iOS` (`1080x1920`), `macOS` (`1920x1080`), `Windows 11` (`1920x1080`), or `Android One UI 9` (`1080x1920`). Keep `backdrop-filter: blur` and `feGaussianBlur` at zero in Windows, One UI, and WhatsApp scenes for `ShutterBlur` speed.
13. **WhatsApp on One UI** follows Master's screenshots (2026-12-27): the composer fills the screen width with the mic button inside it, and no bubble is ever wider than the composer. Write one short phrase per bubble, each starting with a capital letter, so no bubble stands half empty while its words appear.

## Lyrics and timing

1. Master gives a link and a time range and need not paste the lyrics: find them with `scripts/lyrics.mjs`, using the length of the linked recording, and check them against the audio. Lyrics that Master does give win. Groq is for timing and for that check, never the source of the text.
2. Whisper misheard Javanese completely until it got the lyrics as `prompt` and `language=id`. Do the same for any regional language, then move word starts to the vocal onsets in a spectrogram.
3. In the music player every lyric line starts with a capital letter. The scene does not need exactly two lines.
4. Agents cannot hear the clip. List the seconds Master should check by ear.

## Status on 2026-12-24

| Song | State |
|---|---|
| Love Me Not, portrait | Approved. v5 has the red gradient, wallpaper, channel photo, moving camera and plain typing |
| Love Me Not, landscape | Approved. v1 has the notification in the screen corner and the current YouTube layout |

The state of every other song is in its own `projects/<slug>/README.md`, on the computer that holds it.

The first engine (`src/engine/LyricComposition.tsx`, `src/engine/scenes/`) is no longer registered. Ask Master before deleting it.

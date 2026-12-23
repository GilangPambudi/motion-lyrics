# Working in this repo

For every agent (Claudia, Vio or any other). These are Master's decisions, so do not ask about them again. Newest decision wins; update this file in the same commit when one changes.

## Where to read

1. This file: decisions and workflow.
2. `.claude/skills/lyric-video/SKILL.md`: the steps for making a new song. Follow it even if your harness does not load skills.
3. `docs/PORTRAIT-ENGINE.md`: how the current engine works, for portrait and landscape.
4. `projects/<slug>/README.md`: lyrics, timing, sources and invented details of one song.

The other files in `docs/` and `skills/os-kinetic-lyric/` describe the first engine, which Master rejected as stiff. Do not copy its motion.

## Working rules

1. Reply in Indonesian, briefly, with numbered lists.
2. No code comments.
3. Commit and push to `main` without confirming the message. Conventional Commits, no AI attribution. Update the READMEs in the same commit.
4. Ask before rendering a video. Stills and short test ranges at reduced size are fine.
5. Audio, covers, channel photos, `referensi.mp4`, `out/` and `.env` stay out of git. Never print the Groq key. Icons and wallpapers (`public/assets/`) are in git so a clone works at once, which is why the repo must stay private. The *Love Me Not* example videos are in the GitHub release `example-love-me-not`, never in git; when a newer render is approved, replace them there and update the pictures in `docs/examples/`.
6. Never delete or overwrite an earlier render: give the new file the next `-v<n>`. Once it is checked, move the older version to `out/archive/`, so `out/` holds only the latest of each song and format.

## Rendering

Show the progress live in a new Orca tab, not in a separate terminal window. From Git Bash:

```bash
orca terminal create --worktree active --title "Render lyric video" --json \
  --command 'cd D:\Github\lyric-video; (Get-Process -Id $PID).PriorityClass = "BelowNormal"; npx remotion render src/index.ts <CompositionId> out/<slug>-portrait-1080p-v<n>.mp4 --concurrency=3'
```

1. Several songs: render one after another in the same tab, joined with `;`. Report after each one.
2. `--concurrency=3` takes 3 to 4 minutes a song on this PC. When Master is gaming, use `--concurrency=1`, priority `Idle` and two CPU threads (`ProcessorAffinity = 0xC0`).
3. `orca terminal read --terminal <handle> --screen` shows the progress. Do not close the tab.
4. Without Orca, run the same render command in any terminal.
5. Then check: length, size and audio with `ffprobe`; one frame per second as a contact sheet; still moments with `ffmpeg -vf "scale=540:-1,freezedetect=n=0.0003:d=0.2"`. Only the final black may be still.

## Look

1. **Motion** follows `referensi.mp4`: moves overlap and the camera never fully stops between lyrics. Use `sway` (1 for slow songs or long notes, 0.35 for *Love Me Not*).
2. **Behind the phone**: one smooth gradient, light to dark, in the colours of the cover, with no wave edges (`wallpaperGradient: true`). *Love Me Not* is red; *Risalah Hati* and *Negoro Angin* are cream to olive.
3. **Inside the phone**: the iOS 27 wallpaper (`phoneWallpaperSrc`), so the screen stands apart from the backdrop. Pick the official colour closest to the song: `pink.png` for *Love Me Not*, `default.png` (brown and cream) for the other two. Download link in `docs/PORTRAIT-ENGINE.md`.
4. **Notes to Google** is a swipe between two full-screen apps. The wallpaper shows only in the gap. Master looked at a home screen in between and chose not to use it.
5. **Fonts**: Inter for UI, Bebas Neue for paper and finale, Nothing You Could Do for the YouTube lyrics.
6. **Notes date**: the day of the render. *Love Me Not* keeps Oct 23.
7. **YouTube scene**: real title, length, view count, channel name and channel photo from the artist's official channel. No initials in a circle.
8. **YouTube search field**: types the sung lyric when a line falls there (*Love Me Not*), otherwise the song title. Letters pop in like real typing; Master found the fade and rise from the reference odd there.
9. **YouTube in landscape** copies the layout and icons of Master's screenshot of the current desktop site: theatre mode, "Create" pill, round player buttons, one pill for the right-hand controls, icon-only actions, related videos on the right. It stays dark like the other windows. Icons are in `YouTubeIcon.tsx`; subscriber and like counts come from `subscribersLabel` and `likesLabel`.
10. **macOS notification** (landscape): top-right corner of the screen, right under the menu bar, with the menu bar clock and the screen corner in view so the position is clear. Translucent, icon on the left, no time label.

## Lyrics and timing

1. The text always comes from Master's lyrics. Groq is only for timing.
2. Whisper misheard Javanese completely until it got the lyrics as `prompt` and `language=id`. Do the same for any regional language, then move word starts to the vocal onsets in a spectrogram.
3. Agents cannot hear the clip. List the seconds Master should check by ear.

## Status on 2026-12-24

| Song | State |
|---|---|
| Love Me Not, portrait | Approved. v5 has the red gradient, wallpaper, channel photo, moving camera and plain typing |
| Love Me Not, landscape | Approved. v1 has the notification in the screen corner and the current YouTube layout |
| Risalah Hati, portrait | v4 with gradient and wallpaper. Plain typing in the YouTube search comes with the next render |
| Negoro Angin, portrait | v3 with gradient and wallpaper. Plain typing comes with the next render. Master confirmed "Mabur dhuwur" (16.6 to 18.5 s) by ear |
| Astaga Bercanda, portrait | Claudia's v1 in 1080p, pink to purple, last line pulses on the beat to 38 s. Waits for Master's opinion and a timing check by ear |

The first engine (`src/engine/LyricComposition.tsx`, `src/engine/scenes/`) is no longer registered. Ask Master before deleting it.

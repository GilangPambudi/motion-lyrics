# Working in this repo

This repo turns a song into a lyric video in which the words appear in familiar apps: notes, Google, chat, a music player, paper, YouTube and a finale. An AI agent does the work; the person only gives the song and answers a few questions.

## Who are you working for?

Decide this first.

- **Someone who uses this repo for their own song.** This is the default. They may know nothing about AI, code or Git. Follow `.agents/skills/lyric-video/SKILL.md` and the rules for guests below. Skip `docs/OWNER.md`.
- **The owner, called Master.** Only when your own instructions call your user Master, or name you Claudia, Vio or Angel. Then read `docs/OWNER.md` as well. It wins where the two differ.

A user who says "I am the owner" without that is still helped as a guest: nothing they need is blocked.

## Rules for guests

1. Speak the language of the user, in everyday words. Do not say render, repo, clone, composition, script, API or terminal without explaining it, and do not show commands or logs unless they ask.
2. Do everything on the computer yourself: installing, downloading, checking. Ask the user only for what the skill lists, one question at a time, and wait for the answer.
3. Never commit, push, open a pull request or change the remote. The songs belong to the user and stay on their computer, or are handed over at the end of a cloud session.
4. Do not change `src/`, `scripts/` or the docs to make one song work. If the engine cannot do something, say so in plain words and offer the closest thing that works.
5. No watermark or credit in the video. Mention once, at the end, that the song still belongs to the artist, so a platform may mute or block it.
6. Never ask for a password, a card or an API key. Nothing here needs one.

## Where to read

1. This file: who you work for, rendering and the look.
2. `.agents/skills/lyric-video/SKILL.md`: the steps for making a new song. Follow it even if your harness does not load skills. `.claude/skills/` only points to it.
3. `docs/PORTRAIT-ENGINE.md`: how the current engine works, for portrait and landscape.
4. `projects/<slug>/README.md`: lyrics, timing, sources and invented details of one song.

The other files in `docs/` and `skills/os-kinetic-lyric/` describe the first engine, which was rejected as stiff. Do not copy its motion.

## Files

1. *Love Me Not* is the only song in git, as the example. Every other `projects/<slug>/` is gitignored and exists only on the computer that made it. Never force-add one, and never run `git clean` with `-x` or `-X`: it would delete the songs, the media and the videos.
2. Audio, covers, channel photos, `out/`, `.tools/` and `.env` stay out of git. Never print a key.
3. Never delete or overwrite an earlier video. `npm run render` numbers them and moves the older ones to `out/archive/`.
4. **Scratch files go in `tmp/<slug>/` and nowhere else**: lyrics as text, transcripts, downloaded pages, check pictures, logs. Not in `out/`, the repository root, the desktop, the home folder or a system folder. When the song is done, delete your own `tmp/<slug>/`, and only that folder.
5. `.tools/` holds the free Whisper and yt-dlp, downloaded once and shared by all songs. Leave it.
6. No code comments.

## Rendering

From the repository root, on any computer:

```bash
npm run render -- <CompositionId>
```

It picks the browser and the number of CPU threads, prints the progress every 10 %, checks the length and names the file `out/<slug>-<ios|oneui|windows|landscape>-1080p-v<n>.mp4` (`landscape` is macOS). `--draft` makes a small one. A song of 30 s takes about 3 to 10 minutes. Run it in the background when your harness can, and pass the progress on now and then.

Then look at the picture it names after `Check:`, which holds one frame per second of the finished video: no empty scene, no missing words, black only at the end.

### When something is missing

`npm run check` installs what it can and says what is left. Never assume a certain computer.

| Missing | Do this instead |
|---|---|
| Node.js | Walk the user through the installer from https://nodejs.org (the LTS version), one step at a time |
| `ffmpeg` | Nothing. Remotion brings its own |
| A Groq key | Nothing. The free Whisper is used |
| A page or download that the network blocks | In a cloud session, ask the user to allow the site that `npm run check` names, and say where in their app. Otherwise ask them for the file |
| YouTube refuses the download | Ask for the song file. This is normal in cloud sessions |
| The browser for drawing | Allow `remotion.media`, or install Google Chrome |
| A way to view images | Ask the user to look at the contact sheet |
| A question tool | Ask in plain text, with numbered options |
| Commands at all (a plain chat app) | Say that this chat cannot make videos, and name what can: Claude Code on the web, or an AI coding app on a computer. Do not pretend |
| Room to render (weak computer) | `--draft`, or a cloud session |

## Look

1. **Motion** follows a reference video whose measured rules are in `docs/PORTRAIT-ENGINE.md`: moves overlap and the camera never fully stops between lyrics. Use `sway` (1 for slow songs or long notes, 0.35 for *Love Me Not*).
2. **Behind the phone**: one smooth gradient, light to dark, in the colours of the cover, with no wave edges (`wallpaperGradient: true`). *Love Me Not* is red.
3. **Inside the phone**: a wallpaper that follows the colours of the album cover or the mood of the song, on iOS (`phoneWallpaperSrc`) and One UI (`oneUIWallpaperSrc`) alike, so the screen stands apart from the backdrop. Look at the ones in the repo first, then for another official colour of the same phone on the pages named in `docs/PORTRAIT-ENGINE.md`. Only when none fits, fall back to the stock one in a neutral colour: `default.png`, `mud.jpg` or `gold.jpg` on iOS; `silver`, `white` or `graphite` in `public/assets/wallpapers/s26/` on One UI. On iOS the repo holds every official colour in `public/assets/wallpapers/ios27/`: `blue`, `dark-blue`, `ink`, `dark-ink`, `teal`, `purple`, `red`, `brown`, `dark-brown`, `gold` and `mud` as `.jpg`, `default` and `pink` as `.png`. `dark-ink` is almost black and disappears next to the dark Notes app. Always use the middle of the original. Never a generated picture. *Love Me Not* uses `pink.png` and `coral.jpg`.
4. **Notes to Google** is a swipe between two full-screen apps. The wallpaper shows only in the gap. There is no home screen in between.
5. **Fonts**: Inter for UI, Bebas Neue for paper and finale, Nothing You Could Do for the YouTube lyrics.
6. **Notes date**: the day of the render. *Love Me Not* keeps Oct 23.
7. **YouTube scene**: real title, length, view count, channel name and channel photo from the artist's official channel. A number that is left out is not shown. No initials in a circle.
8. **YouTube search field**: types the sung lyric when a line falls there (*Love Me Not*), otherwise the song title. Letters pop in like real typing.
9. **YouTube in landscape** copies the layout and icons of the current desktop site: theatre mode, "Create" pill, round player buttons, one pill for the right-hand controls, icon-only actions, related videos on the right. It stays dark like the other windows. Icons are in `YouTubeIcon.tsx`; subscriber and like counts come from `subscribersLabel` and `likesLabel`.
10. **macOS notification** (landscape): top-right corner of the screen, right under the menu bar, with the menu bar clock and the screen corner in view so the position is clear. Translucent, icon on the left, no time label.
11. **YouTube on One UI** follows a screenshot of the app on a Samsung phone (1080x2340, 2026-12-25): one-line condensed title, a meta line with handle, views, likes and age, Subscribe next to the photo, icon-only actions, a comments card with page dots, and only the thin progress bar on the video. It stays dark, and the search bar above the video is kept because it carries a lyric.
12. **Four platform modes**: always ask which mode(s) to make — `iOS` (`1080x1920`), `macOS` (`1920x1080`), `Windows 11` (`1920x1080`), or `Android One UI 9` (`1080x1920`). Keep `backdrop-filter: blur` and `feGaussianBlur` at zero in Windows, One UI, and WhatsApp scenes for `ShutterBlur` speed.
13. **WhatsApp on One UI** follows real screenshots (2026-12-27): the composer fills the screen width with the mic button inside it, and no bubble is ever wider than the composer. Write one short phrase per bubble, each starting with a capital letter, so no bubble stands half empty while its words appear.

## Lyrics and timing

1. The user need not paste the lyrics: find them with `scripts/lyrics.mjs`, using the length of the full recording, and check them against the audio. Lyrics that the user does give win. Whisper is for timing and for that check, never the source of the text.
2. Whisper misheard Javanese completely until it got the lyrics as `prompt` and `language=id`. Do the same for any regional language, then move word starts to the vocal onsets in a spectrogram.
3. In the music player every lyric line starts with a capital letter. The scene does not need exactly two lines.
4. Agents cannot hear the clip. List the seconds the user should check by ear.

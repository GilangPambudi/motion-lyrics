---
name: lyric-video
description: Make a lyric video for a new song in this repo from a short audio clip and its lyrics. Use for /lyric-video, "buatkan lyric video", or when the user attaches a song clip with lyrics.
---

# Lyric video from a clip and its lyrics

These steps are for any agent on any system. The user gives an audio clip (about 30 to 45 s) and the lyrics sung in it. Work out the rest and ask only what is listed here. Reply in the user's language, briefly.

Read `AGENTS.md` first. It says how several agents share this repo and which look has been approved.

You need Node.js 20 or newer, `ffmpeg` and `ffprobe` on the PATH, and `npm install` done once. Run every command from the repository root. Check these before you start. If one is missing, or any later step cannot run on this computer, use the table under When something is missing in `AGENTS.md`.

## 1. Ask first

Ask these together, before creating files. Use your question tool if you have one, otherwise a short numbered list:

1. **Platform mode, always** (one or more):
   - `iOS` — Portrait 9:16 (`1080x1920`, `platform: "ios"`)
   - `macOS` — Landscape 16:9 (`1920x1080`, `platform: "macos"`)
   - `Windows 11` — Landscape 16:9 (`1920x1080`, `platform: "windows"`)
   - `Android One UI 9` — Portrait 9:16 (`1080x1920`, `platform: "oneui"`)
2. **Song, artist and version**, as a guess from the lyrics to confirm. Studio, live and remake versions have different covers and titles.
3. **Look.** Same fonts and layout with colours from the cover (recommended), or something else.
4. **Ending**, only when the music runs on for more than about 3 s after the last word: cut it there, or keep the whole clip.

If Master gives a YouTube link but no clip, get the song with the `clip` tool of Studia, a few seconds longer on both sides, and cut the part Master names. Titles, view counts, channel names and channel photos come from its `lookup` and `search` tools. Do not use vidIQ: Master has Studia and vidIQ costs credits. If that tool is missing or fails, ask for the clip.

If the lyrics are missing, do not ask for them first. A link and a time range are enough:

1. Take the artist, the title and the exact length of the linked recording, not of the clip.
2. Run `node scripts/lyrics.mjs "<artist; other artist>" "<title>" <length> <from> <to>`, for example `node scripts/lyrics.mjs "Ravyn Lenae" "Love Me Not" 3:34 1:57 2:32`. It prints the lines sung in that range, with word times when they exist. It rejects records of another length and records with lines after the end of the song.
3. Always check the answer against the audio: transcribe the clip without lyrics (`-`) and compare words and times. A record of the right length can still belong to another recording.
4. If nothing fits or the words differ, show what was heard and ask Master. Never fill in lyrics from memory.

Lyrics that Master gives win over what the script finds.

## 2. Find the pictures

Cover, from the iTunes Search API (use the artist's country, for example `ID`). Open this address or fetch it with any tool:

```text
https://itunes.apple.com/search?media=music&entity=song&limit=5&country=ID&term=<artist+title>
```

Match title, artist and `releaseDate` to the confirmed version, then download `artworkUrl100` with `100x100` replaced by `1000x1000`.

Channel and video: when the user gives a YouTube link, use that video and its channel. Otherwise open the YouTube results page for artist and title, and pick the video whose owner is the artist's official channel. Take its exact title, length, view count and channel name. The channel photo is the `og:image` of the channel page.

Look at the pictures yourself, and show the user the cover and the channel photo or say where they are. If the network blocks these sites or no match is certain, ask the user to attach the pictures. Never use a lookalike or a generated picture.

Put the files in `public/projects/<slug>/` as `audio.*`, `cover.*` and `channel.*`. They are gitignored and must stay out of git.

## 3. Time every word

Create `tmp/<slug>/` (gitignored). Every scratch file of this song goes there and nowhere else: not in `out/`, not in the repository root, not outside the repository. Save the lyrics there as `lyrics.txt` and send the clip to Groq. Tell the user the audio goes to Groq. The script reads `GROQ_API_KEY` from the environment or from `.env`. Never print the key or ask for it in chat.

```bash
node scripts/transcribe.mjs <clip> <language> tmp/<slug>/lyrics.txt
node scripts/transcribe.mjs <clip> <language> - 12 8
node scripts/beats.mjs <clip>
```

The first command prints start, end and word for the whole clip. The second does the same for 8 s from second 12, without lyrics. The third prints the tempo, the first beat, and where the bass and the voice band jump.

Set `language` to the language sung; use `id` for Javanese and other regional languages. The lyrics are a hint for Whisper, so the result is good for timing but does not prove that a word is sung. Words in the answer that are not in the lyrics mean Whisper lost the vocal there.

In a cloud session the key can be a network secret for `api.groq.com`, which never shows up as a variable. The script then sends the request without a key through the proxy of the session, which adds it. A 401 there usually means that the request skipped the proxy (`NODE_USE_ENV_PROXY=1` makes Node use it), not that the key is wrong. Check with `curl https://api.groq.com/openai/v1/models` before asking for the key again.

If Groq is not available, ask for the start second of each line and spread the words between them.

Whisper is often wrong in these places, so check them:

- A word after a long held note, a pause or a riser is often marked too early or too late. Transcribe a short cut around it, and look at the vocal in an ffmpeg `showspectrumpic` image if you can view images.
- When a phrase is sung twice, the gaps between its words should match. In *Astaga Bercanda* this settled "astaga" at 15.28 s; 15.75 s was heard as late.
- Words at 0 s and at the 30 s window edges are imprecise.
- When the lyrics contain a word Whisper never hears, do not invent a time for it. Ask the user whether it is sung.
- Text such as "Terima kasih telah menonton" over instrumental parts is not lyrics.

You cannot hear the audio. Say so, and list the seconds the user should check by ear.

## 4. Build it

Read `docs/PORTRAIT-ENGINE.md`, which covers all four platforms, and copy the structure of `projects/love-me-not/data.ts`, which exports all four: `platform: "ios"` (`1080x1920`), `platform: "macos"` (`1920x1080`), `platform: "windows"` (`1920x1080`), and `platform: "oneui"` (`1080x1920`). Export only the mode(s) the user picked.

1. Spread the lyrics over the seven scenes in order: Notes, Google with a notification, iMessage, music player, paper, YouTube, finale. Put scene changes where the music changes.
2. Put a line where it fits the app: a question or a punchline as the notification, back-and-forth lines in iMessage.
3. In the music player every line starts with a capital letter, `pastLine` included, as in a published lyric. The scene takes any number of lines. In landscape keep a line of the given lyrics whole; in portrait break one that is too wide for the phone with `lineBreakBefore`.
4. Fill gaps by holding the last sung word. Never show a word before it is sung. A notification appears whole, so keep it short.
5. Keep the last Notes line short, because the camera moves past its first word.
6. Paper needs three phrases. Give YouTube at least two seconds. When a held note leaves time before its lyric, the search field may type the song title.
7. When the music runs on after the last word, set `closingPulse` and `closingPans` in the finale so the picture does not stand still.
8. Sample the theme colours from the cover into `portraitTheme`. Set `sway: 1` for slow songs or long notes, `wallpaperGradient: true` with four `wallpaper` colours from light to dark, and `phoneWallpaperSrc` to the iOS 27 wallpaper closest to the cover. See Look in `AGENTS.md`. For One UI set `oneUIWallpaperSrc` to a file in `assets/wallpapers/s26/`: a coloured one only when that colour is in the theme of the song, otherwise leave it out for the neutral `silver.jpg`.
9. Use the day of the render for the Notes date: `new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replace(",", "")`.
10. Tell the user which on-screen details are made up, such as the comment or the player clock.
11. Write `projects/<slug>/README.md`: which lyric goes in which scene, the sources, the made-up details and a Status line. There is nothing to register: `projects/registry.ts` finds `data.ts` by itself and makes a composition of every export, so export only configs. The song stays on this computer, because git ignores its folder.

New options in shared scenes must be off by default, so existing songs keep looking the same. Compare a few stills before and after. Do not add code comments.

## 5. Check, then render

1. Run `npm run typecheck` and `npm run lint`.
2. Run `node scripts/stills.mjs <CompositionId>`. It saves one picture per second and a contact sheet in `out/stills/<CompositionId>/`; add frame numbers to get only those. Look for cropped lyrics, empty frames and words that leave the frame. If you cannot view images, ask the user to look at `sheet.png`.
3. Ask before rendering any video. Then run the render command under Rendering in `AGENTS.md`.
4. Do the checks listed there on the finished file.
5. In a cloud session, if Remotion cannot download its browser, add `--browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing` to the render command.
6. If rendering is not possible in this environment, say so and give the user `projects/<slug>/` and `public/projects/<slug>/` as files to copy to the computer that renders. A cloud session must always hand over `projects/<slug>/` before it ends, because git does not keep it.
7. Delete your own `tmp/<slug>/`, then list `out/`. It must hold only finished videos, `archive/` and `stills/`.

The song itself is never committed. If you also changed the engine, scripts or docs, commit those as described under Working together in `AGENTS.md`, after checking that `git status` shows no audio, pictures or `.env`.

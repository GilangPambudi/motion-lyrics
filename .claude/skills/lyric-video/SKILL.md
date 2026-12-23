---
name: lyric-video
description: Make a lyric video for a new song in this repo from a short audio clip and its lyrics. Use for /lyric-video, "buatkan lyric video", or when the user attaches a song clip with lyrics.
---

# Lyric video from a clip and its lyrics

The user gives an audio clip (about 30 to 45 s) and the lyrics sung in it. Work out the rest and ask only what is listed here. Reply in the user's language, briefly.

## 1. Ask first

Use one question dialog before creating files:

1. **Orientation, always.** Portrait 9:16 (iPhone), landscape 16:9 (macOS desktop), or both.
2. **Song, artist and version**, as a guess from the lyrics to confirm. Studio, live and remake versions have different covers and titles.
3. **Look.** Same fonts and layout with colours from the cover (recommended), or something else.

If the audio or the lyrics are missing, ask for them. Never fill in lyrics from memory.

## 2. Find the pictures

Cover, from the iTunes Search API (use the artist's country, for example `ID`):

```bash
curl -sS "https://itunes.apple.com/search?media=music&entity=song&limit=5&country=ID&term=<artist+title>"
```

Match title, artist and `releaseDate` to the confirmed version, then download `artworkUrl100` with `100x100` replaced by `1000x1000`.

Channel and video: open the YouTube results page for artist and title, and pick the video whose owner is the artist's official channel. Take its exact title, length, view count and channel name, and the channel photo from `videoOwnerRenderer`.

Show the user the cover and the channel photo before using them. If the network blocks these sites or no match is certain, ask the user to attach the pictures. Never use a lookalike or a generated picture.

Put the files in `public/projects/<slug>/` as `audio.*`, `cover.*` and `channel.*`. They are gitignored and must stay out of git.

## 3. Time every word

If `GROQ_API_KEY` is set in the environment or in `.env`, send the clip to Groq. Tell the user the audio goes to Groq. Never print the key or ask for it in chat.

```bash
printf 'header = "Authorization: Bearer %s"\n' "$GROQ_API_KEY" | curl -sS -K - \
  https://api.groq.com/openai/v1/audio/transcriptions \
  -F "file=@<clip>" -F model=whisper-large-v3 -F response_format=verbose_json \
  -F temperature=0 -F "timestamp_granularities[]=word" \
  -F language=id --form-string "prompt=<lyrics>"
```

Set `language` to the language sung; use `id` for Javanese and other regional languages. The prompt holds the user's lyrics, so the result is good for timing but does not prove that a word is sung. Words in the answer that are not in the lyrics mean Whisper lost the vocal there.

In a cloud session the key can be a network secret for `api.groq.com`, which never shows up as a variable. So when `GROQ_API_KEY` is empty there, try the same request once without the `Authorization` header.

If that fails too, ask for the start second of each line and spread the words between them.

Whisper is often wrong in these places, so check them:

- A word after a long held note is often marked too early. Cut a short clip around it, transcribe again, and look at the vocal in an ffmpeg `showspectrumpic` image.
- Words at 0 s and at the 30 s window edges are imprecise.
- When the lyrics contain a word Whisper never hears, do not invent a time for it. Ask the user whether it is sung.
- Text such as "Terima kasih telah menonton" over instrumental parts is not lyrics.

You cannot hear the audio. Say so, and list the seconds the user should check by ear.

## 4. Build it

Read `docs/PORTRAIT-ENGINE.md`, which covers both formats, and copy the structure of `projects/risalah-hati/`. For landscape set `platform: "macos"`, `width: 1920` and `height: 1080`, as `projects/love-me-not/` does.

1. Spread the lyrics over the seven scenes in order: Notes, Google with a notification, iMessage, music player, paper, YouTube, finale. Put scene changes where the music changes.
2. Fill gaps by holding the last sung word. Never show a word before it is sung.
3. Paper needs three phrases. Give YouTube at least two seconds. When a held note leaves time before its lyric, the search field may type the song title.
4. Sample the theme colours from the cover into `portraitTheme`. Set `sway: 1` for slow songs or long notes, `wallpaperGradient: true` with four `wallpaper` colours from light to dark, and `phoneWallpaperSrc` to the iOS 27 wallpaper closest to the cover. See Look in `AGENTS.md`.
5. Use the day of the render for the Notes date, as `risalah-hati` does.
6. Tell the user which on-screen details are made up, such as the comment or the player clock.
7. Register the song in `projects/registry.ts`, write `projects/<slug>/README.md`, and add the song to the table in the root `README.md`.

Changes to shared scenes must leave existing songs looking the same. Compare a few stills before and after. Do not add code comments.

## 5. Check, then render

1. Run `npm run typecheck` and `npm run lint`.
2. Take stills of every scene and look at them: `npx remotion still src/index.ts <CompositionId> out/f120.png --frame=120 --scale=0.35`. Look for cropped lyrics, empty frames and words that leave the frame.
3. Ask before rendering any video. Then render in an Orca tab as described under Rendering in `AGENTS.md`. Without Orca, run `npx remotion render src/index.ts <CompositionId> out/<slug>-portrait-1080p.mp4 --concurrency=1`.
4. After the render, view one frame per second and look for frozen stretches.
5. In a cloud session, if Remotion cannot download its browser, add `--browser-executable=/usr/bin/google-chrome --chrome-mode=chrome-for-testing`.
6. If rendering is not possible in this environment, say so and push the code. The media files have to be copied by hand to the machine that renders.

Commit in Conventional Commits style with no AI attribution, after checking that `git status` shows no audio, pictures or `.env`.

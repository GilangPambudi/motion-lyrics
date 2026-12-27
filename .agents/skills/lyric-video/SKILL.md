---
name: lyric-video
description: Make a lyric video from a song. Use for /lyric-video, "buatkan lyric video", "make a lyric video", or when the user sends a song file or a song link to this repo. Works for people who know nothing about AI or code.
---

# Lyric video from a song

The only thing the user must give is a song. Work out the rest and ask only what is listed here.

Read `AGENTS.md` first. It says who you are working for, how to talk to them and which look has been approved. For the owner, `docs/OWNER.md` changes some of these steps.

Run every command from the repository root.

## 0. Prepare

Run `npm run check` (without Node.js, see When something is missing in `AGENTS.md`). It installs the parts of the project and says what is not reachable. Fix the lines that say `stop` before you ask about the song. Tell the user in one sentence that the first time takes a few minutes.

## 1. Ask, one question at a time

Wait for each answer. Skip a question the user has already answered. Use your question tool if you have one, otherwise short numbered options. The texts are examples; use the language of the user.

1. **The song.** "Send me the song: the file, or a link." The file may be the whole song or a part. Where the user cannot attach a file, say where to put it, such as the folder of this project, and look for it there.
   ```bash
   node scripts/song.mjs "<file or link>" <slug>
   ```
   It prints the length, and title and artist for a link. For a file, read title and artist from the file name, and confirm them together with the next question. If a link fails, ask for the song file.
2. **The part.** Only when the song is longer than about 70 s. Find the lyrics of the whole song first (see 2), then offer two or three parts with their times and first words, the first chorus as the recommended one, and "I will give the times myself". A chorus is a block of lines that comes back. Good parts are 20 to 45 s, start just before a line and stop before the next one. A shorter file is used whole; do not ask.
   ```bash
   node scripts/song.mjs "<file or link>" <slug> <from> <to>
   ```
   This makes `public/projects/<slug>/audio.mp3`. For a file that is used whole, give `0` as the only time.
3. **The lyrics.** Show the lines of that part and ask whether they are right. The user may correct them or paste their own, which always win.
4. **The look.** One or more of the four, with the pictures from `docs/examples/` when you can show them:

   | Name for the user | `platform` | Shape | Picture |
   |---|---|---|---|
   | iPhone | `ios` | Upright, for TikTok, Reels and Shorts | `love-me-not-ios.jpg` |
   | Samsung | `oneui` | Upright, for TikTok, Reels and Shorts | `love-me-not-oneui.jpg` |
   | Windows 11 | `windows` | Wide, for YouTube | `love-me-not-windows.jpg` |
   | Mac | `macos` | Wide, for YouTube | `love-me-not-macos.jpg` |

5. **The sender.** "In the video a chat message pops up with one of the lyrics. Whose name should it show?" Offer "???" as the mysterious default.

Then make the video without more questions. Do not ask whether you may start.

## 2. Find the lyrics

```bash
node scripts/lyrics.mjs "<artist; other artist>" "<title>" <length of the full song> [from] [to]
```

It prints the lines, with word times when they exist, for example `node scripts/lyrics.mjs "Ravyn Lenae" "Love Me Not" 3:34 1:57 2:32`. It needs no key. It rejects records of another length and records with lines after the end of the song.

- For a part whose place in the song is unknown, transcribe it first, then find the same words in the full lyrics. The first word gives the start.
- Always check the answer against the audio: transcribe the clip without lyrics (`-`) and compare words and times. A record of the right length can still belong to another recording.
- If nothing fits, or the words differ, show the user what was heard and ask for the lyrics. Never fill in lyrics from memory.
- For Javanese, Sundanese and other regional languages, ask for the lyrics when the script finds none, because Whisper mishears them.

## 3. Find the pictures

```bash
node scripts/pictures.mjs <slug> "<artist>" "<title>" <length of the full song> [YouTube video id]
```

Do this while the user looks at the lyrics or right after. It saves `cover.jpg` and `channel.jpg` in `public/projects/<slug>/` and prints what the YouTube scene needs. The sites sometimes refuse for a moment: when it says that something did not answer, wait a minute and run it again, up to three times. When it prints `candidates`, pick the official one and run it again with that id. Look at the pictures yourself. If one is still missing, ask the user for it in plain words. Never use a lookalike or a generated picture. Leave out a number that you do not have, and it is not shown; never make one up.

## 4. Time every word

Create `tmp/<slug>/`. Every scratch file of this song goes there. Save the lyrics of the part as `lyrics.txt`.

Word times come from these, best first:

1. The word times that `scripts/lyrics.mjs` prints. They are usually within 0.05 s.
2. Whisper:
   ```bash
   node scripts/transcribe.mjs public/projects/<slug>/audio.mp3 <language> tmp/<slug>/lyrics.txt
   node scripts/transcribe.mjs public/projects/<slug>/audio.mp3 <language> - 12 8
   node scripts/beats.mjs public/projects/<slug>/audio.mp3
   ```
   The first prints start, end and word for the whole clip. The second does the same for 8 s from second 12, without lyrics. The third prints the tempo, the first beat, and where the bass and the voice band jump. The free Whisper runs on the computer of the user. The first time it downloads a speech model of about 730 MB. It takes about as long as the clip lasts and can be 0.3 s off, so compare it with the line times of the lyrics. `--local` forces it where a Groq key exists.

Set `language` to the language sung, such as `en`, `id`, `ko` or `ja`; use `id` for Javanese and other regional languages. Words in the answer that are not in the lyrics mean Whisper lost the vocal there.

Whisper is often wrong in these places, so check them:

- A word after a long held note, a pause or a riser is often marked too early or too late. Transcribe a short cut around it.
- When a phrase is sung twice, the gaps between its words should match.
- Words at 0 s and at the 30 s window edges are imprecise.
- When the lyrics contain a word Whisper never hears, do not invent a time for it. Ask the user whether it is sung.
- Text such as "Terima kasih telah menonton" over instrumental parts is not lyrics.

You cannot hear the audio. Say so at the end, and list the seconds the user should check by ear.

## 5. Build it

Read `docs/PORTRAIT-ENGINE.md`, which covers all four platforms, and copy the structure of `projects/love-me-not/data.ts`, which exports all four: `platform: "ios"` (`1080x1920`), `platform: "macos"` (`1920x1080`), `platform: "windows"` (`1920x1080`), and `platform: "oneui"` (`1080x1920`). Export only the mode(s) the user picked.

1. Spread the lyrics over the seven scenes in order: Notes, Google with a notification, iMessage, music player, paper, YouTube, finale. Put scene changes where the music changes. About 20 words are enough. With few words, let one line run over two scenes and give paper single words, as in `KEPT YOU / IN THE / DARK`; do not repeat words that are not sung.
2. Put a line where it fits the app: a question or a punchline as the notification, back-and-forth lines in iMessage.
3. In the music player every line starts with a capital letter, `pastLine` included, as in a published lyric. The scene takes any number of lines. In landscape keep a line of the given lyrics whole; in portrait break one that is too wide for the phone with `lineBreakBefore`.
4. Fill gaps by holding the last sung word. Never show a word before it is sung. A notification appears whole, so keep it short.
5. Keep the last Notes line short, because the camera moves past its first word.
6. Paper needs three phrases. Give YouTube at least two seconds. When a held note leaves time before its lyric, the search field may type the song title.
7. When the music runs on for more than 2 s after the last word, set `closingPulse` in the finale so the picture does not stand still. With three or more closing words, `closingPans` moves the camera between them; with fewer it pushes a word out of the frame.
8. Sample the theme colours from the cover into `portraitTheme`. Set `sway: 1` for slow songs or long notes, `wallpaperGradient: true` with four `wallpaper` colours from light to dark, and `phoneWallpaperSrc` (iOS) or `oneUIWallpaperSrc` (One UI) to a wallpaper in the colours of the cover or the mood of the song. Look for one before you fall back to the neutral stock wallpaper. See Look in `AGENTS.md`.
9. Use the day of the render for the Notes date: `new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }).replace(",", "")`.
10. Keep a list of the on-screen details you make up, such as the clock, the battery, the comment and the player time, for the end.
11. Write `projects/<slug>/README.md`: which lyric goes in which scene, the sources, the made-up details and a Status line. There is nothing to register: `projects/registry.ts` finds `data.ts` by itself and makes a composition of every export, so export only configs. The song stays on this computer, because git ignores its folder.
12. Fields that the example does not use, all in `src/engine/types.ts`:
    - `imessage.bubbles[].wordStartsSec`: one time per word of the bubble. Always set it when you have the times.
    - `google` and `youtube` type at an even speed from `typingStartSec` to `typingEndSec`. Put the start at the first word and the end just after the last word begins.
    - `finale.closingPulse`: `{ startSec, intervalSec }`, with one beat as the interval (60 divided by the tempo).
    - `finale.closingPans` and `flipLinePans`: `{ startSec, durationSec, word }`, where `word` counts from 0.
    - `youtube.timestampDisplay`: where the player starts, such as `1:05 / 3:48`; it runs on by itself. `publishedLabel`, `commentsLabel`, `likesLabel`, `subscribersLabel` and `channelHandle` come from `scripts/pictures.mjs`. `comment` is made up; write one that fits the song.
    - `bpm`: when `scripts/beats.mjs` says it could be half or double, take the one between 70 and 130.
13. In chat, one short phrase per bubble, each starting with a capital letter.
14. Korean and Japanese work. Keep phrases short, and put spaces where the words should appear one by one. On paper and in the finale they use the font of the computer, which is thinner than the Latin one.
15. Finale: the words that flip and the words after them need about 0.3 s between them. Fade the sound out before the next line starts.

## 6. Check, then make the video

1. Run `npm run typecheck`.
2. Run `node scripts/stills.mjs <CompositionId>`. It saves one picture per second and a contact sheet in `out/stills/<CompositionId>/`; add frame numbers to get only those, with their own sheet `chosen.png`. Look for cropped lyrics, empty frames, half-empty chat bubbles and words that leave the frame, and fix them. A guest does not have to approve the pictures.
3. Run `npm run render -- <CompositionId>` for every look, as described under Rendering in `AGENTS.md`. Tell the user how long it takes.
4. Give the user the video itself: attach it if your app can, otherwise open its folder or give the full path.

## 7. Hand it over

Say, in plain words and briefly:

1. Where the video is.
2. Three to five seconds to check by ear, with the word that belongs there.
3. Which details are made up, and that each can be changed.
4. How to fix something, both ways:
   - Say it: "at second 12 the word comes too late", "change the name to Rina".
   - Do it: the preview page. `npm run editor -- <slug>` opens it in the browser, on the computer that runs the command only. The user clicks a word to hear it, moves it with the buttons, or taps along with the song, and presses "Make the video". Start it yourself in the background when the user wants it. It cannot be opened from a phone or from a cloud session; use the first way there.
5. That the song belongs to the artist, so a platform may mute or block the video.

The page saves moved words in `projects/<slug>/timing.json`, which wins over the times in `data.ts`. When you change a time in `data.ts` later, remove that word from `timing.json`, or the change has no effect.

In a cloud session the files disappear with the session. Before it ends, also give the user a zip of `projects/<slug>/` and `public/projects/<slug>/`, and say that it is needed to change the video later.

When the song is done, delete your own `tmp/<slug>/`. The song itself is never committed.

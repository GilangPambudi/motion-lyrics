# Astaga Bercanda (Thailand Edit) — Akbar Chalay & Mingse (Vio)

Portrait lyric video (`AstagaBercandaVioPortrait`, 1080x1920, 30 fps, 38 s) of the Thailand Edit produced by 0landrys, placed in its own folder (`projects/astaga-bercanda-vio/`) for side-by-side comparison.

## Assets

All in `public/projects/astaga-bercanda-vio/`, gitignored. Supply your own:

| File | Content |
|---|---|
| `audio.ogg` | 38.02 s clip of the Thailand Edit (`45iuHFVsVLA`) |
| `cover.jpg` | Official single cover of *Astaga Bercanda (Thailand Edit)* (2026-09-10) from iTunes Search API (`1000x1000`). Theme colours were sampled from this artwork, paired with `assets/wallpapers/ios27/pink.png` |
| `channel.jpg` | Photo of the `0landrys` channel (https://www.youtube.com/@0landrys, uploader of https://www.youtube.com/watch?v=45iuHFVsVLA) |

## Lyrics and scenes

| Scene | Start | Lyric |
|---|---|---|
| Notes | 0.00 | Semua-mua / yang aku / mau |
| Google and notification | 3.75 | Ada padamu, / kok bisa gitu? |
| iMessage | 7.05 | A-aduh, / pusing kepala, / ci-cinta / segitiga |
| Music | 10.75 | Ku mau-mau aja / jadi yang kedua |
| Paper | 15.15 | Eh, astaga, / bercanda / Aku tunggu aja / jadi yang pertama |
| YouTube | 22.25 | Search types sung lyric "Astaga, bercanda", then player reveals "Kalau kau serius," from 24.75 |
| Finale | 27.20 | Coba sekarang putus, / Eh! (180° flip on "Eh!", held with continuous `sway: 0.75` pull-out through the instrumental outro to 38.0 s) |

Word times come from Groq `whisper-large-v3` (full pass + 5 segmented passes + 3 targeted micro-clips) cross-checked against vocal-filtered spectrograms (`highpass=240,lowpass=4200`) and bass beat peaks (~135 BPM).

Points to double-check by ear:
1. `0.35 s` — opening onset of `"Semua-mua"` (Whisper initially marked `0.00 s`; shifted to vocal energy jump at `0.35 s`).
2. `7.05 s` — onset of stuttered `"A-aduh,"` at the iMessage landing.
3. `15.20 s` and `15.75 s` — `"Eh,"` and `"astaga,"` landing right after the `14.0–15.1 s` riser drop (Whisper merged the gap into `14.00–16.64 s`; moved to spectrogram vocal harmonic onsets).
4. `22.35 s` and `23.68 s` — second `"Astaga,"` and `"bercanda"` typed in the YouTube search bar.
5. `29.10 s` to `38.00 s` — final `"eh!"` and whether the `29.8–38.0 s` instrumental outro holds cleanly with no sung words.

## Placeholders

The date in Notes is the day of the render (`23:42` clock, `64%` battery).

The player start clock (`1:18`), the comment (`"Thailand edit-nya bikin geleng-geleng terus."`), and estimated tempo (`135 BPM`) are made up or estimated. The video title, total length (`2:38`), view count (`18M views`), subscriber count (`205K subscribers`), and like count (`56K`) come from https://www.youtube.com/watch?v=45iuHFVsVLA as seen on 2026-12-24.

# motion-lyrics

Ubah lagu jadi video lirik yang gerak. Liriknya muncul di aplikasi yang sudah akrab: catatan, Google, chat, pemutar musik, kertas, YouTube, lalu penutup dengan huruf besar.

Kamu nggak perlu bisa desain, edit video, atau coding. AI yang mengerjakan. Kamu cukup kasih lagunya.

[English below](#english)

## Contohnya

*Love Me Not* dari Ravyn Lenae, dalam empat tampilan yang bisa kamu pilih:

| iPhone | Samsung | Windows 11 | Mac |
|---|---|---|---|
| <img src="docs/examples/love-me-not-ios.jpg" alt="Tampilan iPhone" width="160"> | <img src="docs/examples/love-me-not-oneui.jpg" alt="Tampilan Samsung" width="160"> | <img src="docs/examples/love-me-not-windows.jpg" alt="Tampilan Windows 11" width="280"> | <img src="docs/examples/love-me-not-macos.jpg" alt="Tampilan Mac" width="280"> |
| Tegak, buat TikTok, Reels, Shorts | Tegak, buat TikTok, Reels, Shorts | Lebar, buat YouTube | Lebar, buat YouTube |

Tonton: [versi iPhone](https://github.com/GilangPambudi/motion-lyrics/releases/download/example-love-me-not/love-me-not-ios-portrait.mp4) · [versi Mac](https://github.com/GilangPambudi/motion-lyrics/releases/download/example-love-me-not/love-me-not-macos-landscape.mp4)

## Cara pakai

**1. Buka AI yang bisa menjalankan perintah.** Chat biasa seperti ChatGPT atau Claude di aplikasi chat nggak bisa membuat videonya.

| Punyamu | Pakai ini |
|---|---|
| Cuma HP | [Claude Code di web](https://claude.ai/code), semuanya dikerjakan di komputer cloud |
| Laptop atau PC | Claude Code, Codex, Cursor, Gemini CLI, atau AI coding lain yang kamu punya |

**2. Tempel kalimat ini:**

```text
Buatkan lyric video pakai https://github.com/GilangPambudi/motion-lyrics
Ambil isinya, baca AGENTS.md, lalu tanya aku satu per satu. Aku awam, jadi pakai bahasa sehari-hari.
```

**3. Jawab pertanyaannya.** Cuma lima, satu per satu:

1. **Lagunya?** Kirim file lagu full, file yang sudah dipotong, atau link. File paling jarang gagal.
2. **Bagian mana?** AI menawarkan reff-nya, atau kamu tulis menitnya sendiri, misalnya 1:57 sampai 2:32. Yang pas 20 sampai 45 detik.
3. **Liriknya sudah benar?** AI yang mencari. Kamu tinggal cek, atau tempel lirikmu sendiri.
4. **Mau tampilan apa?** iPhone, Samsung, Windows, atau Mac. Boleh lebih dari satu.
5. **Nama pengirim chat-nya siapa?** Di video ada notifikasi chat berisi lirik. Boleh nama siapa saja, atau biarkan "???".

**4. Tunggu videonya.** Persiapan pertama kali beberapa menit (bisa mengunduh sampai 1 GB), lalu sekitar 3 sampai 10 menit per video.

## Kalau ada yang kurang pas

AI nggak bisa mendengar lagunya, jadi cek dulu pakai telingamu. Ada dua cara benerin:

- **Bilang saja**, misalnya "detik 12 katanya telat" atau "ganti nama pengirimnya jadi Rina".
- **Geser sendiri.** Kalau kamu pakai laptop atau PC, minta AI "buka halaman pratinjau". Klik kata untuk mendengar, geser waktunya, atau ketuk mengikuti lagu, lalu tekan **Buat video**.

## Pertanyaan yang sering muncul

**Bayar nggak?** Isi repo ini gratis dan nggak butuh API key. Yang mungkin berbayar adalah AI yang kamu pakai.

**Harus pasang apa?** Di laptop atau PC cuma [Node.js](https://nodejs.org) (pilih yang LTS). Sisanya dipasang AI. Lewat web nggak perlu pasang apa-apa.

**Kok link YouTube-nya gagal?** YouTube sering menolak unduhan dari komputer cloud. Kirim file lagunya saja.

**AI-nya bilang ada situs yang diblokir?** Ini biasa di Claude Code web. Buka pengaturan jaringan sesi atau environment-nya, lalu izinkan situs yang disebut AI.

**Bisa lagu bahasa apa?** Indonesia dan Inggris paling lancar. Bahasa daerah bisa, tapi siapkan liriknya. Korea dan Jepang bisa, dengan huruf besar yang lebih tipis.

**Lagu atau videoku ikut tersebar?** Nggak. Semuanya tetap di komputer atau sesi kamu, dan AI dilarang mengirimnya ke repo ini.

**Boleh diposting?** Videonya tanpa tanda apa pun. Tapi lagunya tetap milik artisnya, jadi TikTok, Instagram, atau YouTube bisa membisukan atau memblokirnya.

---

## English

Turn a song into a lyric video in which the words appear in familiar apps. An AI agent does the work, so you need no design or coding skills, and no API key.

1. Open an AI that can run commands: [Claude Code on the web](https://claude.ai/code) (also from a phone), or Claude Code, Codex, Cursor, Gemini CLI or another coding agent on a computer. A plain chat app cannot make the video.
2. Paste this:

   ```text
   Make a lyric video with https://github.com/GilangPambudi/motion-lyrics
   Get the project, read AGENTS.md, then ask me one question at a time. I am new to this, so use plain words.
   ```
3. Send the song (the whole song, a part, or a link) and answer the questions: which part, whether the lyrics are right, which look, and the name on the chat message.
4. Check the timing by ear and say what is off, or ask for the preview page to move the words yourself.

On a computer you only install [Node.js](https://nodejs.org) (LTS). The song still belongs to the artist, so a platform may mute or block the video.

---

## For developers

A [Remotion](https://www.remotion.dev) project: seven scenes at 30 fps, four platforms (`ios`, `oneui`, `windows`, `macos`), one `data.ts` per song.

| Command | What it does |
|---|---|
| `npm run check` | Installs the project, checks the computer and the sites it needs |
| `node scripts/song.mjs` | Fetches a song from a file or a link and cuts the part |
| `node scripts/lyrics.mjs` | Finds synced lyrics (lrcmux, LRCLIB) for a recording of that exact length |
| `node scripts/pictures.mjs` | Saves the cover and the channel photo, prints the video details |
| `node scripts/transcribe.mjs` | Word times from Whisper: Groq with a key, otherwise free on the computer |
| `node scripts/beats.mjs` | Tempo and first beat |
| `npm run stills -- <CompositionId>` | One picture per second and a contact sheet |
| `npm run editor -- <slug>` | Preview page to move words by hand |
| `npm run render -- <CompositionId>` | Makes the video in `out/` |
| `npm run studio` | Remotion Studio |

```text
AGENTS.md                     Start here, for every agent
.agents/skills/lyric-video/   Steps for a new song
docs/PORTRAIT-ENGINE.md       How the engine works
docs/OWNER.md                 Only for the agents of the owner
projects/<slug>/              One song: data.ts, README.md, timing.json (moved words)
public/projects/<slug>/       Its audio, cover and channel photo
public/assets/                Icons, fonts and wallpapers
src/engine/portrait/          The scenes, for all four platforms
src/editor/                   The preview page
scripts/                      The commands above
out/                          Finished videos
```

Songs, media and videos are gitignored. The only song in git is the example, [`projects/love-me-not/`](projects/love-me-not/), without its audio and pictures. The other files in [`docs/`](docs/README.md) describe the first engine.

## Credits

- Optical Liquid Glass Snell's-law SVG edge-refraction approach (`src/engine/LiquidGlassSurface.tsx` and `src/engine/liquidGlass.ts`) adapted from [`subh05sus/apple-glass-skill`](https://github.com/subh05sus/apple-glass-skill) (MIT License).
- Apple UI sizing, menu bar hierarchy, and dark-glass audit checklist informed by [`roshanjm/apple-hig-skill`](https://github.com/roshanjm/apple-hig-skill) (MIT License).
- OS 27 system icon PNGs (`public/assets/icons/os27/`, property of Apple) can be toggled against built-in neutral vector icons via `iconStyle: "os27" | "neutral"`.
- Preview page colours from the owner's own Studia; synced lyrics from [LRCLIB](https://lrclib.net) and lrcmux; free speech recognition by [Whisper](https://github.com/openai/whisper) through [Transformers.js](https://github.com/huggingface/transformers.js); downloads by [yt-dlp](https://github.com/yt-dlp/yt-dlp).

The icons, fonts and wallpapers in `public/assets/` belong to their owners, and so does the song in the example release. Remotion is free for individuals and small companies; see its [license](https://www.remotion.dev/license).
